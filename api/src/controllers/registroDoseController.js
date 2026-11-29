import db from '../config/database.js';
import { agoraLocal, extenderDosesAtivas } from './tratamentoController.js';

const STATUS_DOSE = ['pendente', 'tomada', 'pulada'];
const REGEX_DATA = /^\d{4}-\d{2}-\d{2}$/;

// PATCH /tratamentos/doses/:idDose   { status: 'tomada' | 'pulada' | 'pendente' }
export const atualizarStatusDose = async (req, res) => {
  const id_user = req.user.id;
  const { idDose } = req.params;
  const { status } = req.body;

  if (!STATUS_DOSE.includes(status)) {
    return res.status(400).json({ message: "status deve ser 'pendente', 'tomada' ou 'pulada'." });
  }

  try {
    const [dono] = await db.query(
      `SELECT d.id_dose
         FROM dose d
         JOIN tratamento_remedio tr ON tr.id_tratamento_remedio = d.fk_tratamento_remedio
         JOIN tratamento t ON t.id_tratamento = tr.fk_tratamento_id
        WHERE d.id_dose = ? AND t.fk_usuario_id_user = ?`,
      [idDose, id_user]
    );
    if (dono.length === 0) {
      return res.status(404).json({ message: 'Dose não encontrada.' });
    }

    const { hoje, hhmm } = agoraLocal();
    await db.query(`UPDATE dose SET status = ?, tomada_em = ? WHERE id_dose = ?`, [
      status,
      status === 'tomada' ? `${hoje} ${hhmm}:00` : null,
      idDose,
    ]);

    res.json({ message: 'Dose atualizada com sucesso.', status });
  } catch (err) {
    console.error('ERRO AO ATUALIZAR DOSE:', err);
    res.status(500).json({ message: 'Erro interno ao atualizar dose.' });
  }
};

// GET /tratamentos/agenda?data=YYYY-MM-DD
export const buscarAgendaDoDia = async (req, res) => {
  const id_user = req.user.id;
  const { data } = req.query;

  if (!data || !REGEX_DATA.test(data)) {
    return res.status(400).json({ message: 'Informe a data (YYYY-MM-DD) na query string.' });
  }

  try {
    await extenderDosesAtivas(id_user);

    const [linhas] = await db.query(
      `SELECT d.id_dose, t.id_tratamento, t.nome_tratamento,
              COALESCE(r.nome, tr.nome_personalizado) AS nome_remedio,
              tr.dosagem, tr.quantidade, tr.notificar,
              TIME_FORMAT(d.horario_previsto, '%H:%i') AS horario,
              d.status
         FROM dose d
         JOIN tratamento_remedio tr ON tr.id_tratamento_remedio = d.fk_tratamento_remedio
         JOIN tratamento t ON t.id_tratamento = tr.fk_tratamento_id
         LEFT JOIN remedio r ON r.cd_remedio = tr.fk_remedio_cd_remedio
        WHERE t.fk_usuario_id_user = ? AND t.status <> 'cancelado' AND d.data_prevista = ?
        ORDER BY d.horario_previsto`,
      [id_user, data]
    );

    const { hoje, hhmm } = agoraLocal();

    const itens = linhas.map((l) => {
      let status;
      if (l.status === 'tomada') status = 'tomado';
      else if (l.status === 'pulada') status = 'pulado';
      else if (data < hoje || (data === hoje && l.horario < hhmm)) status = 'atrasado';
      else status = 'pendente';

      return {
        id_dose: l.id_dose,
        id_tratamento: l.id_tratamento,
        nome_tratamento: l.nome_tratamento,
        nome_remedio: l.nome_remedio,
        dose: l.dosagem,
        quantidade: Number(l.quantidade),
        notificar: !!l.notificar,
        horario: l.horario,
        status,
      };
    });

    res.json(itens);
  } catch (err) {
    console.error('ERRO AO BUSCAR AGENDA DO DIA:', err);
    res.status(500).json({ message: 'Erro interno ao buscar agenda do dia.' });
  }
};

// GET /tratamentos/calendario?inicio=YYYY-MM-DD&fim=YYYY-MM-DD
export const buscarResumoCalendario = async (req, res) => {
  const id_user = req.user.id;
  const { inicio, fim } = req.query;

  if (!REGEX_DATA.test(inicio || '') || !REGEX_DATA.test(fim || '')) {
    return res.status(400).json({ message: 'Informe inicio e fim (YYYY-MM-DD) na query string.' });
  }

  try {
    await extenderDosesAtivas(id_user);

    const { hoje, hhmm } = agoraLocal();

    const [linhas] = await db.query(
      `SELECT DATE_FORMAT(d.data_prevista, '%Y-%m-%d') AS dia,
              SUM(d.status = 'pendente'
                  AND (d.data_prevista < ? OR (d.data_prevista = ? AND d.horario_previsto < ?))) AS atrasadas
         FROM dose d
         JOIN tratamento_remedio tr ON tr.id_tratamento_remedio = d.fk_tratamento_remedio
         JOIN tratamento t ON t.id_tratamento = tr.fk_tratamento_id
        WHERE t.fk_usuario_id_user = ? AND t.status <> 'cancelado'
          AND d.data_prevista BETWEEN ? AND ?
        GROUP BY d.data_prevista`,
      [hoje, hoje, hhmm, id_user, inicio, fim]
    );

    const resumo = {};
    for (const l of linhas) {
      resumo[l.dia] = { com_medicamento: true, atrasado: Number(l.atrasadas) > 0 };
    }

    res.json(resumo);
  } catch (err) {
    console.error('ERRO AO BUSCAR RESUMO DO CALENDÁRIO:', err);
    res.status(500).json({ message: 'Erro interno ao buscar resumo do calendário.' });
  }
};