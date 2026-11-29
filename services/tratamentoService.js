import api from './api';

const BASE = '/api/tratamentos';

export async function listarTratamentos() {
  console.log('[DEBUG] listarTratamentos chamado de:', new Error().stack);
  const { data } = await api.get(BASE);
  return data;
}

export async function criarTratamento(dados) {
  const { data } = await api.post(BASE, dados);
  return data;
}

export async function atualizarTratamento(id, dados) {
  const { data } = await api.put(`${BASE}/${id}`, dados);
  return data;
}

export async function deletarTratamento(id) {
  const { data } = await api.delete(`${BASE}/${id}`);
  return data;
}

// Agenda e doses (para quando você ligar a aba Agenda)
export async function buscarAgenda(dataISO) {
  const { data } = await api.get(`${BASE}/agenda`, { params: { data: dataISO } });
  return data;
}

export async function buscarResumoCalendario(inicio, fim) {
  const { data } = await api.get(`${BASE}/calendario`, { params: { inicio, fim } });
  return data;
}

export async function atualizarStatusDose(idDose, status) {
  const { data } = await api.patch(`${BASE}/doses/${idDose}`, { status });
  return data;
}

// Monta as doses previstas de um dia a partir dos tratamentos cadastrados.
// Serve de reforço para a agenda do backend: nada programado deixa de aparecer.
export function dosesPrevistasDoDia(tratamentos, dataISO) {
  console.log('[DEBUG] listarTratamentos chamado de:', new Error().stack);
  const indice = ['dom', 'seg', 'ter', 'qua', 'qui', 'sex', 'sab'];
  const [ano, mes, dia] = dataISO.split('-').map(Number);
  const diaSemana = indice[new Date(ano, mes - 1, dia).getDay()];

  const agora = new Date();
  const hoje = `${agora.getFullYear()}-${String(agora.getMonth() + 1).padStart(2, '0')}-${String(agora.getDate()).padStart(2, '0')}`;
  const hhmm = `${String(agora.getHours()).padStart(2, '0')}:${String(agora.getMinutes()).padStart(2, '0')}`;

  const itens = [];

  (tratamentos || []).forEach((t) => {
    if (t.status && t.status !== 'ativo') return;
    const inicio = String(t.data_inicio || '').slice(0, 10);
    const fim = t.data_fim ? String(t.data_fim).slice(0, 10) : null;
    if (!inicio || dataISO < inicio || (fim && dataISO > fim)) return;

    (t.medicamentos || []).forEach((m) => {
      const dias = Array.isArray(m.diasSemana) && m.diasSemana.length
        ? m.diasSemana.map((d) => String(d).toLowerCase().slice(0, 3))
        : indice;
      if (!dias.includes(diaSemana)) return;

      (m.horarios || []).forEach((h) => {
        const horario = String(h).slice(0, 5);
        itens.push({
          id_dose: null,
          id_tratamento: t.id_tratamento,
          nome_tratamento: t.nome_tratamento,
          nome_remedio: m.nome,
          dose: m.dosagem,
          quantidade: m.quantidade,
          notificar: m.notificar,
          horario,
          status: dataISO < hoje || (dataISO === hoje && horario < hhmm) ? 'atrasado' : 'pendente',
        });
      });
    });
  });

  return itens;
}

// Junta a agenda do backend com as doses previstas, sem repetir (mesmo remédio e horário).
export function mesclarAgenda(agenda, previstas) {
  const lista = Array.isArray(agenda) ? [...agenda] : [];
  const chaves = new Set(lista.map((i) => `${i.id_tratamento}|${i.nome_remedio}|${i.horario}`));

  (previstas || []).forEach((i) => {
    const chave = `${i.id_tratamento}|${i.nome_remedio}|${i.horario}`;
    if (!chaves.has(chave)) {
      chaves.add(chave);
      lista.push(i);
    }
  });

  return lista.sort((a, b) => String(a.horario).localeCompare(String(b.horario)));
}
