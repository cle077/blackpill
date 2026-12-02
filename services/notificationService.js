
import { AppState, Platform } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as Notifications from 'expo-notifications';

const ORIGEM_NOTIFICACAO = 'alertamed-tratamento';

const DIAS_SEMANA = {
  dom: 0,
  seg: 1,
  ter: 2,
  qua: 3,
  qui: 4,
  sex: 5,
  sab: 6,
};

// Permite exibir notificações mesmo quando o ALERTAMED está aberto.
Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowBanner: true,
    shouldShowList: true,
    shouldPlaySound: true,
    shouldSetBadge: false,
  }),
});

function converterDataLocal(valor, padrao) {
  if (!valor) return padrao;

  if (valor instanceof Date) {
    return new Date(
      valor.getFullYear(),
      valor.getMonth(),
      valor.getDate()
    );
  }

  const texto = String(valor).slice(0, 10);
  const partes = texto.split('-').map(Number);

  if (
    partes.length !== 3 ||
    partes.some(Number.isNaN)
  ) {
    return padrao;
  }

  return new Date(
    partes[0],
    partes[1] - 1,
    partes[2]
  );
}

function chaveDia(data) {
  return [
    'dom',
    'seg',
    'ter',
    'qua',
    'qui',
    'sex',
    'sab',
  ][data.getDay()];
}

function normalizarDias(dias) {
  if (
    !Array.isArray(dias) ||
    dias.length === 0 ||
    dias.includes('Todos os dias')
  ) {
    return Object.keys(DIAS_SEMANA);
  }

  return dias.map((dia) =>
    String(dia).trim().toLowerCase().slice(0, 3)
  );
}

function montarDataHora(data, horario) {
  const [hora, minuto] = String(horario || '')
    .slice(0, 5)
    .split(':')
    .map(Number);

  if (
    !Number.isInteger(hora) ||
    !Number.isInteger(minuto) ||
    hora < 0 ||
    hora > 23 ||
    minuto < 0 ||
    minuto > 59
  ) {
    return null;
  }

  return new Date(
    data.getFullYear(),
    data.getMonth(),
    data.getDate(),
    hora,
    minuto,
    0,
    0
  );
}

async function obterPermissao() {
  let permissao = await Notifications.getPermissionsAsync();

  if (!permissao.granted) {
    permissao = await Notifications.requestPermissionsAsync();
  }

  if (!permissao.granted) {
    return false;
  }

  // Verifica a autorização para alarmes exatos,
  // quando essa funcionalidade estiver disponível.
  if (
    Platform.OS === 'android' &&
    typeof Notifications.getExactAlarmPermissionsAsync === 'function' &&
    typeof Notifications.requestExactAlarmPermissionsAsync === 'function'
  ) {
    try {
      const exato =
        await Notifications.getExactAlarmPermissionsAsync();

      const jaSolicitado = await AsyncStorage.getItem(
        '@alertamed/exact_alarm_prompted'
      );

      if (!exato.granted && jaSolicitado !== '1') {
        await AsyncStorage.setItem(
          '@alertamed/exact_alarm_prompted',
          '1'
        );

        await Notifications.requestExactAlarmPermissionsAsync();
      }
    } catch (erro) {
      console.warn(
        '[ALERTAMED] Não foi possível verificar o acesso a alarmes exatos:',
        erro
      );
    }
  }

  return true;
}

export async function cancelarAgendamentosDoAlertaMed() {
  const agendadas =
    await Notifications.getAllScheduledNotificationsAsync();

  const nossas = agendadas.filter(
    (item) =>
      item.content?.data?.origem === ORIGEM_NOTIFICACAO
  );

  await Promise.all(
    nossas.map((item) =>
      Notifications.cancelScheduledNotificationAsync(
        item.identifier
      )
    )
  );
}

function gerarOcorrencias(tratamentos, agora) {
  const ocorrencias = [];

  const inicioJanela = new Date(
    agora.getFullYear(),
    agora.getMonth(),
    agora.getDate()
  );

  const limiteDias = 14;

  for (const tratamento of tratamentos || []) {
    if (
      tratamento?.status &&
      tratamento.status !== 'ativo'
    ) {
      continue;
    }

    const inicio = converterDataLocal(
      tratamento.data_inicio,
      inicioJanela
    );

    const fim = tratamento.data_fim
      ? converterDataLocal(
          tratamento.data_fim,
          inicioJanela
        )
      : null;

    for (const medicamento of tratamento.medicamentos || []) {
      if (
        medicamento.notificar === false ||
        medicamento.notificar === 0
      ) {
        continue;
      }

      const horarios = Array.isArray(medicamento.horarios)
        ? medicamento.horarios
        : [];

      const dias = normalizarDias(
        medicamento.diasSemana
      );

      for (
        let deslocamento = 0;
        deslocamento < limiteDias;
        deslocamento += 1
      ) {
        const dia = new Date(inicioJanela);

        dia.setDate(
          inicioJanela.getDate() + deslocamento
        );

        if (dia < inicio || (fim && dia > fim)) {
          continue;
        }

        if (!dias.includes(chaveDia(dia))) {
          continue;
        }

        for (const horario of horarios) {
          const dataHora = montarDataHora(
            dia,
            horario
          );

          if (!dataHora || dataHora <= agora) {
            continue;
          }

          ocorrencias.push({
            dataHora,
            tratamento,
            medicamento,
            horario: String(horario).slice(0, 5),
          });
        }
      }
    }
  }

  return ocorrencias.sort(
    (a, b) => a.dataHora - b.dataHora
  );
}

/**
 * Sincroniza as notificações locais com os tratamentos ativos.
 * Agenda os próximos 14 dias.
 */
export async function sincronizarNotificacoesTratamentos(
  tratamentos = []
) {
  try {
    // Primeiro verifica a permissão.
    const permitido = await obterPermissao();

    if (!permitido) {
      console.warn(
        '[ALERTAMED] Permissão de notificações não concedida.'
      );

      return {
        agendadas: 0,
        permissaoNegada: true,
      };
    }

    // Cancela somente as notificações criadas pelo ALERTAMED.
    await cancelarAgendamentosDoAlertaMed();

    // Gera os horários futuros dos tratamentos.
    const ocorrencias = gerarOcorrencias(
      tratamentos,
      new Date()
    );

    if (ocorrencias.length === 0) {
      console.log(
        '[ALERTAMED] Nenhuma notificação futura encontrada.'
      );

      return {
        agendadas: 0,
        permissaoNegada: false,
      };
    }

    // Limite de notificações pendentes.
    const limite = Platform.OS === 'ios' ? 60 : 450;

    const selecionadas = ocorrencias.slice(0, limite);

    let agendadas = 0;

    for (const item of selecionadas) {
      const nome =
        item.medicamento.nome || 'seu medicamento';

      const dosagem = item.medicamento.dosagem
        ? ` (${item.medicamento.dosagem})`
        : '';

      await Notifications.scheduleNotificationAsync({
        content: {
          title: 'Hora do medicamento!',
          body: `Está na hora de tomar ${nome}${dosagem}.`,
          sound: 'default',
          priority:
            Notifications.AndroidNotificationPriority.MAX,
          data: {
            origem: ORIGEM_NOTIFICACAO,

            id_tratamento:
              item.tratamento.id_tratamento,

            id_tratamento_remedio:
              item.medicamento.id_tratamento_remedio ||
              item.medicamento.id,

            data: item.dataHora.toISOString(),

            horario: item.horario,
          },
        },

        trigger: {
          type:
            Notifications.SchedulableTriggerInputTypes.DATE,

          date: item.dataHora,
        },
      });

      agendadas += 1;
    }

    if (ocorrencias.length > limite) {
      console.warn(
        `[ALERTAMED] ${
          ocorrencias.length - limite
        } avisos ficaram fora do limite de agendamento do aparelho.`
      );
    }

    console.log(
      `[ALERTAMED] ${agendadas} notificações locais agendadas.`
    );

    return {
      agendadas,
      permissaoNegada: false,
    };
  } catch (erro) {
    console.error(
      '[ALERTAMED] Erro ao sincronizar notificações:',
      erro
    );

    return {
      agendadas: 0,
      permissaoNegada: false,
      erro,
    };
  }
}

/**
 * Reconstrói os avisos de medicamentos que já tocaram nos últimos dias.
 * Usa a mesma regra do agendamento (datas do tratamento, dias da semana e
 * horários), olhando para trás em vez de para a frente. Tratamentos
 * cancelados ficam de fora. Retorna do mais recente para o mais antigo.
 */
export function gerarHistoricoNotificacoes(
  tratamentos = [],
  agora = new Date(),
  dias = 14
) {
  const historico = [];

  const hoje = new Date(
    agora.getFullYear(),
    agora.getMonth(),
    agora.getDate()
  );

  const origemDosTempos = new Date(1970, 0, 1);

  for (const tratamento of tratamentos || []) {
    if (tratamento?.status === 'cancelado') {
      continue;
    }

    const inicio = converterDataLocal(
      tratamento.data_inicio,
      origemDosTempos
    );

    const fim = tratamento.data_fim
      ? converterDataLocal(tratamento.data_fim, null)
      : null;

    for (const medicamento of tratamento.medicamentos || []) {
      if (
        medicamento.notificar === false ||
        medicamento.notificar === 0
      ) {
        continue;
      }

      const horarios = Array.isArray(medicamento.horarios)
        ? medicamento.horarios
        : [];

      const diasDaSemana = normalizarDias(
        medicamento.diasSemana
      );

      for (
        let deslocamento = 0;
        deslocamento < dias;
        deslocamento += 1
      ) {
        const dia = new Date(hoje);

        dia.setDate(hoje.getDate() - deslocamento);

        if (dia < inicio || (fim && dia > fim)) {
          continue;
        }

        if (!diasDaSemana.includes(chaveDia(dia))) {
          continue;
        }

        for (const horario of horarios) {
          const dataHora = montarDataHora(dia, horario);

          // Só entram avisos que já passaram do horário.
          if (!dataHora || dataHora > agora) {
            continue;
          }

          historico.push({
            id: [
              tratamento.id_tratamento,
              medicamento.id_tratamento_remedio ||
                medicamento.id,
              dataHora.getTime(),
            ].join('-'),
            dataHora,
            horario: String(horario).slice(0, 5),
            nome: medicamento.nome || 'Medicamento',
            dosagem: medicamento.dosagem || '',
          });
        }
      }
    }
  }

  return historico.sort((a, b) => b.dataHora - a.dataHora);
}

/**
 * Observa quando o aplicativo volta ao primeiro plano.
 */
export function observarRetornoAoApp(callback) {
  const assinatura = AppState.addEventListener(
    'change',
    (estado) => {
      if (estado === 'active') {
        callback();
      }
    }
  );

  return () => assinatura.remove();
}
