import db from '../config/database.js';
import { v4 as uuidv4 } from 'uuid';

const DIAS_VALIDOS = ['seg', 'ter', 'qua', 'qui', 'sex', 'sab', 'dom'];
const DIA_POR_INDICE = ['dom', 'seg', 'ter', 'qua', 'qui', 'sex', 'sab']; // Date.getDay()
const JANELA_DIAS = 14;
const REGEX_HORARIO = /^([01]\d|2[0-3]):[0-5]\d$/;
const STATUS_VALIDOS = ['ativo', 'concluido', 'cancelado'];

// ---------- utilitários de data (sempre no fuso do servidor) ----------

const paraISO = (d) =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;

const deISO = (s) => {
  const [a, m, d] = s.split('-').map(Number);
  return new Date(a, m - 1, d);
};

export function agoraLocal() {
  const n = new Date();
  return {
    hoje: paraISO(n),
    hhmm: `${String(n.getHours()).padStart(2, '0')}:${String(n.getMinutes()).padStart(2, '0')}`,
  };
}

// ---------- validação ----------

function validarMedicamentos(lista) {
  if (!Array.isArray(lista) || lista.length === 0) {
    return { erro: 'Adicione pelo menos um medicamento.' };
  }

  const itens = [];
  const vistos = new Set();

  for (const m of lista) {
    const cd = m.cd_remedio || null;
    const personalizado = m.nome_personalizado ? String(m.nome_personalizado).trim() : null;

    if (!cd && !personalizado) {
      return { erro: 'Medicamento inválido (falta cd_remedio).' };
    }
    if (cd) {
      if (vistos.has(cd)) return { erro: 'Medicamento repetido no tratamento.' };
      vistos.add(cd);
    }

    const horarios = [
      ...new Set(Array.isArray(m.horarios) ? m.horarios.map((h) => String(h).slice(0, 5)) : []),
    ];
    if (horarios.some((h) => !REGEX_HORARIO.test(h))) {
      return { erro: 'Horário inválido (use HH:MM).' };
    }

    let dias = Array.isArray(m.diasSemana)
      ? m.diasSemana.map((d) => String(d).toLowerCase())
      : DIAS_VALIDOS;
    if (dias.includes('todos os dias')) dias = DIAS_VALIDOS;
    dias = DIAS_VALIDOS.filter((d) => dias.includes(d));
    if (dias.length === 0) dias = DIAS_VALIDOS;

    const quantidade = Number(m.quantidade) > 0 ? Number(m.quantidade) : 1;

    itens.push({
      id: m.id_tratamento_remedio || null,
      cd_remedio: cd,
      nome_personalizado: personalizado,
      dosagem: String(m.dosagem || 'Não informada').slice(0, 50),
      quantidade,
      notificar: m.notificar === false ? 0 : 1,
      dias: dias.join(','),
      horarios,
      instrucoes: m.instrucoes ? String(m.instrucoes).slice(0, 150) : null,
    });
  }

  return { itens };
}

// ---------- persistência dos medicamentos + horários ----------

async function salvarItens(conexao, id_tratamento, itens) {
  const [existentes] = await conexao.query(
    `SELECT id_tratamento_remedio FROM tratamento_remedio WHERE fk_tratamento_id = ?`,
    [id_tratamento]
  );
  const idsExistentes = new Set(existentes.map((e) => e.id_tratamento_remedio));
  const idsMantidos = new Set(
    itens.filter((i) => i.id && idsExistentes.has(i.id)).map((i) => i.id)
  );

  // Itens que o usuário removeu (o CASCADE apaga horários e doses deles)
  for (const id of idsExistentes) {
    if (!idsMantidos.has(id)) {
      await conexao.query(`DELETE FROM tratamento_remedio WHERE id_tratamento_remedio = ?`, [id]);
    }
  }

  for (const it of itens) {
    let id = it.id && idsExistentes.has(it.id) ? it.id : null;

    if (id) {
      await conexao.query(
        `UPDATE tratamento_remedio
            SET dosagem = ?, quantidade = ?, dias_semana = ?, instrucoes = ?, notificar = ?
          WHERE id_tratamento_remedio = ? AND fk_tratamento_id = ?`,
        [it.dosagem, it.quantidade, it.dias, it.instrucoes, it.notificar, id, id_tratamento]
      );
      await conexao.query(`DELETE FROM horario_remedio WHERE fk_tratamento_remedio = ?`, [id]);
    } else {
      id = uuidv4();
      await conexao.query(
        `INSERT INTO tratamento_remedio
           (id_tratamento_remedio, fk_tratamento_id, fk_remedio_cd_remedio, nome_personalizado,
            dosagem, quantidade, dias_semana, instrucoes, notificar)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [id, id_tratamento, it.cd_remedio, it.nome_personalizado,
         it.dosagem, it.quantidade, it.dias, it.instrucoes, it.notificar]
      );    }

    for (const h of it.horarios) {
      await conexao.query(
        `INSERT INTO horario_remedio (id_horario, fk_tratamento_remedio, horario) VALUES (?, ?, ?)`,
        [uuidv4(), id, h]
      );
    }
  }
}

// ---------- geração da agenda (tabela dose) ----------

async function gerarDoses(conexao, id_tratamento) {
  const { hoje, hhmm } = agoraLocal();

  const [[t]] = await conexao.query(
    `SELECT DATE_FORMAT(data_inicio, '%Y-%m-%d') AS data_inicio,
            DATE_FORMAT(data_fim, '%Y-%m-%d') AS data_fim
       FROM tratamento WHERE id_tratamento = ?`,
    [id_tratamento]
  );
  const [itens] = await conexao.query(
    `SELECT id_tratamento_remedio, dias_semana FROM tratamento_remedio WHERE fk_tratamento_id = ?`,
    [id_tratamento]
  );
  const [horarios] = await conexao.query(
    `SELECT h.fk_tratamento_remedio, TIME_FORMAT(h.horario, '%H:%i') AS horario
       FROM horario_remedio h
       JOIN tratamento_remedio tr ON tr.id_tratamento_remedio = h.fk_tratamento_remedio
      WHERE tr.fk_tratamento_id = ?`,
    [id_tratamento]
  );

  const limiteJanela = paraISO(new Date(Date.now() + JANELA_DIAS * 86400000));
  const limite = t.data_fim && t.data_fim < limiteJanela ? t.data_fim : limiteJanela;
  const inicio = t.data_inicio > hoje ? t.data_inicio : hoje;

  const linhas = [];
  for (let d = deISO(inicio); paraISO(d) <= limite; d.setDate(d.getDate() + 1)) {
    const iso = paraISO(d);
    const dia = DIA_POR_INDICE[d.getDay()];

    for (const it of itens) {
      if (!it.dias_semana.split(',').includes(dia)) continue;

      for (const h of horarios) {
        if (h.fk_tratamento_remedio !== it.id_tratamento_remedio) continue;
        linhas.push([uuidv4(), it.id_tratamento_remedio, iso, h.horario]);
      }
    }
  }

  if (linhas.length) {
    await conexao.query(
      `INSERT IGNORE INTO dose (id_dose, fk_tratamento_remedio, data_prevista, horario_previsto)
       VALUES ?`,
      [linhas]
    );
  }

  await conexao.query(`UPDATE tratamento SET doses_geradas_ate = ? WHERE id_tratamento = ?`, [
    limite,
    id_tratamento,
  ]);
}

// Apaga só as doses pendentes que ainda vão acontecer (preserva o histórico)
async function apagarDosesPendentesFuturas(conexao, id_tratamento) {
  const { hoje, hhmm } = agoraLocal();
  await conexao.query(
    `DELETE d FROM dose d
       JOIN tratamento_remedio tr ON tr.id_tratamento_remedio = d.fk_tratamento_remedio
      WHERE tr.fk_tratamento_id = ?
        AND d.status = 'pendente'
        AND (d.data_prevista > ? OR (d.data_prevista = ? AND d.horario_previsto > ?))`,
    [id_tratamento, hoje, hoje, hhmm]
  );
}

// ---------- POST /tratamentos ----------

export const criarTratamento = async (req, res) => {
  const id_user = req.user.id;
  const { nome_tratamento, data_inicio, data_fim, observacao, medicamentos } = req.body;

  if (!data_inicio) {
    return res.status(400).json({ message: 'Informe a data de início.' });
  }
  if (data_fim && data_fim < data_inicio) {
    return res.status(400).json({ message: 'A data final não pode ser anterior à data de início.' });
  }
  const { erro, itens } = validarMedicamentos(medicamentos);
  if (erro) return res.status(400).json({ message: erro });

  const conexao = await db.getConnection();

  try {
    await conexao.beginTransaction();

    const id_tratamento = uuidv4();
    await conexao.query(
      `INSERT INTO tratamento
         (id_tratamento, fk_usuario_id_user, nome_tratamento, data_inicio, data_fim,
          uso_continuo, status, observacao)
       VALUES (?, ?, ?, ?, ?, ?, 'ativo', ?)`,
      [
        id_tratamento,
        id_user,
        (nome_tratamento || '').trim() || 'Meu Tratamento',
        data_inicio,
        data_fim || null,
        data_fim ? 0 : 1,
        observacao ? String(observacao).trim().slice(0, 255) : null,
      ]
    );

    await salvarItens(conexao, id_tratamento, itens);
    await gerarDoses(conexao, id_tratamento);

    await conexao.commit();
    res.status(201).json({ message: 'Tratamento cadastrado com sucesso!', id_tratamento });
  } catch (err) {
    await conexao.rollback();
    console.error('ERRO AO CRIAR TRATAMENTO:', err);
    res.status(500).json({ message: 'Erro interno ao salvar tratamento. Alterações desfeitas.' });
  } finally {
    conexao.release();
  }
};

// ---------- GET /tratamentos ----------

export const listarTratamentos = async (req, res) => {
  const id_user = req.user.id;

  try {
    const { hoje, hhmm } = agoraLocal();

    // Tratamentos com data final já passada viram "concluído"
    await db.query(
      `UPDATE tratamento SET status = 'concluido'
        WHERE fk_usuario_id_user = ? AND status = 'ativo'
          AND data_fim IS NOT NULL AND data_fim < ?`,
      [id_user, hoje]
    );

    const [tratamentos] = await db.query(
      `SELECT id_tratamento, nome_tratamento,
              DATE_FORMAT(data_inicio, '%Y-%m-%d') AS data_inicio,
              DATE_FORMAT(data_fim, '%Y-%m-%d') AS data_fim,
              uso_continuo, status, observacao
         FROM tratamento
        WHERE fk_usuario_id_user = ?
        ORDER BY (status = 'ativo') DESC, criado_em DESC`,
      [id_user]
    );

    if (tratamentos.length === 0) return res.json([]);

    const ids = tratamentos.map((t) => t.id_tratamento);

    const [itens] = await db.query(
      `SELECT tr.id_tratamento_remedio, tr.fk_tratamento_id,
              tr.fk_remedio_cd_remedio AS cd_remedio,
              COALESCE(r.nome, tr.nome_personalizado) AS nome,
              tr.dosagem, tr.quantidade, tr.dias_semana, tr.instrucoes, tr.notificar
         FROM tratamento_remedio tr
         LEFT JOIN remedio r ON r.cd_remedio = tr.fk_remedio_cd_remedio
        WHERE tr.fk_tratamento_id IN (?)`,
      [ids]
    );

    let horarios = [];
    if (itens.length) {
      [horarios] = await db.query(
        `SELECT fk_tratamento_remedio, TIME_FORMAT(horario, '%H:%i') AS horario
           FROM horario_remedio
          WHERE fk_tratamento_remedio IN (?)
          ORDER BY horario`,
        [itens.map((i) => i.id_tratamento_remedio)]
      );
    }

    const [resumos] = await db.query(
      `SELECT tr.fk_tratamento_id AS id_tratamento,
              COUNT(*) AS total,
              SUM(d.status = 'tomada') AS tomadas,
              SUM(d.status = 'pulada') AS puladas,
              SUM(d.status = 'pendente'
                  AND (d.data_prevista < ? OR (d.data_prevista = ? AND d.horario_previsto < ?))) AS atrasadas
         FROM dose d
         JOIN tratamento_remedio tr ON tr.id_tratamento_remedio = d.fk_tratamento_remedio
        WHERE tr.fk_tratamento_id IN (?)
        GROUP BY tr.fk_tratamento_id`,
      [hoje, hoje, hhmm, ids]
    );

    const resultado = tratamentos.map((t) => {
      const r = resumos.find((x) => x.id_tratamento === t.id_tratamento);

      return {
        ...t,
        uso_continuo: !!t.uso_continuo,
        resumo_doses: {
          total: r ? Number(r.total) : 0,
          tomadas: r ? Number(r.tomadas) : 0,
          puladas: r ? Number(r.puladas) : 0,
          atrasadas: r ? Number(r.atrasadas) : 0,
        },
        medicamentos: itens
          .filter((i) => i.fk_tratamento_id === t.id_tratamento)
          .map((i) => ({
            id: i.id_tratamento_remedio,
            id_tratamento_remedio: i.id_tratamento_remedio,
            cd_remedio: i.cd_remedio,
            nome: i.nome,
            dosagem: i.dosagem,
            quantidade: Number(i.quantidade),
            instrucoes: i.instrucoes,
            notificar: !!i.notificar,
            diasSemana: i.dias_semana ? i.dias_semana.split(',') : [],
            horarios: horarios
              .filter((h) => h.fk_tratamento_remedio === i.id_tratamento_remedio)
              .map((h) => h.horario),
          })),
      };
    });

    res.json(resultado);
  } catch (err) {
    console.error('ERRO AO LISTAR TRATAMENTOS:', err);
    res.status(500).json({ message: 'Erro interno ao buscar tratamentos.' });
  }
};
// ---------- PUT /tratamentos/:id ----------

export const atualizarTratamento = async (req, res) => {
  const id_user = req.user.id;
  const { id } = req.params;
  const { nome_tratamento, data_inicio, data_fim, observacao, medicamentos } = req.body;

  if (!data_inicio) {
    return res.status(400).json({ message: 'Informe a data de início.' });
  }
  if (data_fim && data_fim < data_inicio) {
    return res.status(400).json({ message: 'A data final não pode ser anterior à data de início.' });
  }
  const { erro, itens } = validarMedicamentos(medicamentos);
  if (erro) return res.status(400).json({ message: erro });

  const conexao = await db.getConnection();

  try {
    await conexao.beginTransaction();

    const [dono] = await conexao.query(
      `SELECT id_tratamento FROM tratamento WHERE id_tratamento = ? AND fk_usuario_id_user = ?`,
      [id, id_user]
    );
    if (dono.length === 0) {
      await conexao.rollback();
      return res.status(404).json({ message: 'Tratamento não encontrado.' });
    }

    await conexao.query(
      `UPDATE tratamento
          SET nome_tratamento = ?, data_inicio = ?, data_fim = ?, uso_continuo = ?, observacao = ?
        WHERE id_tratamento = ?`,
      [
        (nome_tratamento || '').trim() || 'Meu Tratamento',
        data_inicio,
        data_fim || null,
        data_fim ? 0 : 1,
        observacao ? String(observacao).trim().slice(0, 255) : null,
        id,
      ]
    );

    await salvarItens(conexao, id, itens);
    await apagarDosesPendentesFuturas(conexao, id);
    await gerarDoses(conexao, id);

    await conexao.commit();
    res.json({ message: 'Tratamento atualizado com sucesso.' });
  } catch (err) {
    await conexao.rollback();
    console.error('ERRO AO ATUALIZAR TRATAMENTO:', err);
    res.status(500).json({ message: 'Erro interno ao atualizar tratamento. Alterações desfeitas.' });
  } finally {
    conexao.release();
  }
};

// ---------- DELETE /tratamentos/:id ----------

export const deletarTratamento = async (req, res) => {
  const id_user = req.user.id;
  const { id } = req.params;

  try {
    const [result] = await db.query(
      `DELETE FROM tratamento WHERE id_tratamento = ? AND fk_usuario_id_user = ?`,
      [id, id_user]
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({ message: 'Tratamento não encontrado.' });
    }

    res.json({ message: 'Tratamento removido com sucesso.' });
  } catch (err) {
    console.error('ERRO AO DELETAR TRATAMENTO:', err);
    res.status(500).json({ message: 'Erro interno ao remover tratamento.' });
  }
};

// ---------- PATCH /tratamentos/:id/status  { status: 'ativo' | 'concluido' | 'cancelado' } ----------

export const atualizarStatusTratamento = async (req, res) => {
  const id_user = req.user.id;
  const { id } = req.params;
  const { status } = req.body;

  if (!STATUS_VALIDOS.includes(status)) {
    return res.status(400).json({ message: "status deve ser 'ativo', 'concluido' ou 'cancelado'." });
  }

  const conexao = await db.getConnection();

  try {
    await conexao.beginTransaction();

    const [dono] = await conexao.query(
      `SELECT id_tratamento FROM tratamento WHERE id_tratamento = ? AND fk_usuario_id_user = ?`,
      [id, id_user]
    );
    if (dono.length === 0) {
      await conexao.rollback();
      return res.status(404).json({ message: 'Tratamento não encontrado.' });
    }

    await conexao.query(`UPDATE tratamento SET status = ? WHERE id_tratamento = ?`, [status, id]);

    await apagarDosesPendentesFuturas(conexao, id);
    if (status === 'ativo') await gerarDoses(conexao, id);

    await conexao.commit();
    res.json({ message: 'Status do tratamento atualizado com sucesso.', status });
  } catch (err) {
    await conexao.rollback();
    console.error('ERRO AO ATUALIZAR STATUS DO TRATAMENTO:', err);
    res.status(500).json({ message: 'Erro interno ao atualizar status.' });
  } finally {
    conexao.release();
  }
};

export async function extenderDosesAtivas(id_user) {
  const { hoje } = agoraLocal();

  const [ativos] = await db.query(
    `SELECT id_tratamento FROM tratamento
      WHERE fk_usuario_id_user = ? AND status = 'ativo'
        AND (data_fim IS NULL OR data_fim >= ?)`,
    [id_user, hoje]
  );
  // gerarDoses usa INSERT IGNORE (chave única em dose), então rodar de novo só completa o que faltar.

  for (const t of ativos) {
    await gerarDoses(db, t.id_tratamento);
  }
}