import api from './api';

const BASE = '/api/tratamentos';

export async function listarTratamentos() {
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