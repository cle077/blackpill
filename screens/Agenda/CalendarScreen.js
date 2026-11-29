import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ActivityIndicator,
  FlatList,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Calendar, LocaleConfig } from 'react-native-calendars';
import { SafeAreaView } from 'react-native-safe-area-context';

import colors from '../../theme/colors';
import radius from '../../theme/radius';
import spacing from '../../theme/spacing';
import typography from '../../theme/typography';
import {
  buscarAgenda,
  buscarResumoCalendario,
  listarTratamentos,
  dosesPrevistasDoDia,
  mesclarAgenda,
} from '../../services/tratamentoService';

LocaleConfig.locales['pt-br'] = {
  monthNames: [
    'Janeiro', 'Fevereiro', 'Março', 'Abril', 'Maio', 'Junho',
    'Julho', 'Agosto', 'Setembro', 'Outubro', 'Novembro', 'Dezembro',
  ],
  monthNamesShort: [
    'Jan.', 'Fev.', 'Mar.', 'Abr.', 'Mai.', 'Jun.',
    'Jul.', 'Ago.', 'Set.', 'Out.', 'Nov.', 'Dez.',
  ],
  dayNames: [
    'Domingo', 'Segunda-feira', 'Terça-feira', 'Quarta-feira',
    'Quinta-feira', 'Sexta-feira', 'Sábado',
  ],
  dayNamesShort: ['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb'],
  today: 'Hoje',
};
LocaleConfig.defaultLocale = 'pt-br';

const dataLocalISO = (date) => {
  const ano = date.getFullYear();
  const mes = String(date.getMonth() + 1).padStart(2, '0');
  const dia = String(date.getDate()).padStart(2, '0');
  return `${ano}-${mes}-${dia}`;
};

const obterHoje = () => dataLocalISO(new Date());

const primeiroDiaMes = (dateString) => `${dateString.slice(0, 7)}-01`;

const ultimoDiaMes = (dateString) => {
  const [ano, mes] = dateString.split('-').map(Number);
  return dataLocalISO(new Date(ano, mes, 0));
};

const formatarData = (dateString) => {
  const [ano, mes, dia] = dateString.split('-').map(Number);
  const date = new Date(ano, mes - 1, dia);
  return {
    dia: date.getDate(),
    mes: date.toLocaleDateString('pt-BR', { month: 'long' }),
    semana: date.toLocaleDateString('pt-BR', { weekday: 'long' }),
  };
};

const normalizarLista = (resposta) => {
  if (Array.isArray(resposta)) return resposta;
  if (Array.isArray(resposta?.dados)) return resposta.dados;
  if (Array.isArray(resposta?.data)) return resposta.data;
  return [];
};

const textoStatus = (status) => {
  switch (status) {
    case 'tomado': return 'Tomado';
    case 'pulado': return 'Não tomado';
    case 'atrasado': return 'Atrasado';
    default: return 'Pendente';
  }
};

const corStatus = (status) => {
  if (status === 'tomado') return colors.primary;
  if (status === 'atrasado') return '#F29B38';
  if (status === 'pulado') return colors.danger;
  return colors.textSecondary;
};

export default function CalendarScreen({ onVoltar }) {
  const hoje = obterHoje();
  const [dataSelecionada, setDataSelecionada] = useState(hoje);
  const [mesVisivel, setMesVisivel] = useState(hoje);
  const [resumo, setResumo] = useState({});
  const [tratamentos, setTratamentos] = useState([]);
  const [carregandoTratamentos, setCarregandoTratamentos] = useState(true);
  const [agenda, setAgenda] = useState([]);
  const [carregandoResumo, setCarregandoResumo] = useState(true);
  const [carregandoAgenda, setCarregandoAgenda] = useState(true);
  const [erroResumo, setErroResumo] = useState('');
  const [erroAgenda, setErroAgenda] = useState('');

  const dataFormatada = useMemo(
    () => formatarData(dataSelecionada),
    [dataSelecionada]
  );

  const carregarTratamentos = useCallback(async () => {
    try {
      setCarregandoTratamentos(true);
      const resposta = await listarTratamentos();
      const lista = Array.isArray(resposta)
        ? resposta
        : Array.isArray(resposta?.dados)
          ? resposta.dados
          : Array.isArray(resposta?.data)
            ? resposta.data
            : [];
      setTratamentos(lista);
    } catch (error) {
      console.log('Erro ao carregar tratamentos para o calendário:', error?.response?.data || error.message);
      setTratamentos([]);
    } finally {
      setCarregandoTratamentos(false);
    }
  }, []);

  const carregarResumo = useCallback(async (referencia = mesVisivel) => {
    try {
      setCarregandoResumo(true);
      setErroResumo('');
      const inicio = primeiroDiaMes(referencia);
      const fim = ultimoDiaMes(referencia);
      const resposta = await buscarResumoCalendario(inicio, fim);
      setResumo(resposta && typeof resposta === 'object' ? resposta : {});
    } catch (error) {
      console.log('Erro ao carregar resumo do calendário:', error?.response?.data || error.message);
      setErroResumo('Não foi possível carregar as marcações do calendário.');
      setResumo({});
    } finally {
      setCarregandoResumo(false);
    }
  }, [mesVisivel]);

  const carregarAgenda = useCallback(async (data = dataSelecionada) => {
    try {
      setCarregandoAgenda(true);
      setErroAgenda('');
      const resposta = await buscarAgenda(data);
      setAgenda(normalizarLista(resposta));
    } catch (error) {
      console.log('Erro ao carregar tratamentos do dia:', error?.response?.data || error.message);
      setErroAgenda('Não foi possível carregar os tratamentos deste dia.');
      setAgenda([]);
    } finally {
      setCarregandoAgenda(false);
    }
  }, [dataSelecionada]);

  useEffect(() => {
    carregarTratamentos();
  }, [carregarTratamentos]);

  useEffect(() => {
    carregarResumo(mesVisivel);
  }, [carregarResumo, mesVisivel]);

  useEffect(() => {
    carregarAgenda(dataSelecionada);
  }, [carregarAgenda, dataSelecionada]);

  const agendaExibida = useMemo(
    () => mesclarAgenda(agenda, dosesPrevistasDoDia(tratamentos, dataSelecionada)),
    [agenda, tratamentos, dataSelecionada]
  );

  const marcacoes = useMemo(() => {
    const resultado = {};

    // Primeiro aproveita o resumo de doses vindo do backend.
    const resumoNormalizado = resumo?.dados || resumo?.data || resumo || {};
    Object.entries(resumoNormalizado).forEach(([dia, informacoes]) => {
      if (!/^\d{4}-\d{2}-\d{2}$/.test(dia)) return;
      const temMedicamento = Boolean(informacoes?.com_medicamento);
      const temAtraso = Boolean(informacoes?.atrasado);
      if (temMedicamento) {
        resultado[dia] = {
          marked: true,
          dotColor: temAtraso ? '#F29B38' : colors.primary,
        };
      }
    });

    // Complementa as marcações usando os tratamentos cadastrados.
    // Isso cobre datas que ainda não possuem doses materializadas no banco.
    const [ano, mes] = mesVisivel.split('-').map(Number);
    const quantidadeDias = new Date(ano, mes, 0).getDate();
    const indiceDia = ['dom', 'seg', 'ter', 'qua', 'qui', 'sex', 'sab'];

    tratamentos.forEach((tratamento) => {
      if (tratamento.status !== 'ativo') return;

      const inicio = String(tratamento.data_inicio || '').slice(0, 10);
      const fim = tratamento.data_fim ? String(tratamento.data_fim).slice(0, 10) : null;
      if (!inicio) return;

      (tratamento.medicamentos || []).forEach((medicamento) => {
        const dias = Array.isArray(medicamento.diasSemana) && medicamento.diasSemana.length
          ? medicamento.diasSemana.map((dia) => String(dia).toLowerCase().slice(0, 3))
          : indiceDia.slice(1).concat('dom');
        const horarios = Array.isArray(medicamento.horarios) ? medicamento.horarios : [];
        if (horarios.length === 0) return;

        for (let dia = 1; dia <= quantidadeDias; dia += 1) {
          const data = `${ano}-${String(mes).padStart(2, '0')}-${String(dia).padStart(2, '0')}`;
          if (data < inicio || (fim && data > fim)) continue;

          const dataObj = new Date(ano, mes - 1, dia);
          const diaSemana = indiceDia[dataObj.getDay()];
          if (!dias.includes(diaSemana)) continue;

          if (!resultado[data]) {
            resultado[data] = { marked: true, dotColor: colors.primary };
          }
        }
      });
    });

    resultado[dataSelecionada] = {
      ...(resultado[dataSelecionada] || {}),
      selected: true,
      selectedColor: colors.primary,
      selectedTextColor: '#FFFFFF',
    };

    return resultado;
  }, [resumo, tratamentos, mesVisivel, dataSelecionada]);


  const renderTratamento = ({ item }) => (
    <View style={styles.tratamentoItem}>
      <View style={styles.tratamentoIcone}>
        <Ionicons name="medical" size={19} color={colors.primary} />
      </View>
      <View style={styles.tratamentoInfo}>
        <Text style={styles.tratamentoNome}>
          {item.nome_remedio || item.nome_tratamento || 'Medicamento'}
        </Text>
        {!!item.nome_tratamento && item.nome_remedio && (
          <Text style={styles.nomeTratamento}>{item.nome_tratamento}</Text>
        )}
        <Text style={styles.tratamentoDetalhe}>
          {item.horario || '--:--'}
          {item.dose ? `  •  ${item.dose}` : ''}
          {item.quantidade ? `  •  Quantidade: ${item.quantidade}` : ''}
        </Text>
      </View>
      <View style={styles.statusContainer}>
        <View style={[styles.statusPonto, { backgroundColor: corStatus(item.status) }]} />
        <Text style={[styles.statusTexto, { color: corStatus(item.status) }]}>
          {textoStatus(item.status)}
        </Text>
      </View>
    </View>
  );

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <View style={styles.header}>
        <TouchableOpacity
          style={styles.backButton}
          activeOpacity={0.7}
          onPress={onVoltar}
          accessibilityRole="button"
          accessibilityLabel="Voltar"
        >
          <Ionicons name="chevron-back" size={28} color={colors.text} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Calendário de tratamento</Text>
      </View>

      <View style={styles.content}>
        <View style={styles.calendarContainer}>
          <Calendar
            current={hoje}
            markedDates={marcacoes}
            onDayPress={(day) => setDataSelecionada(day.dateString)}
            onMonthChange={(month) => {
              const referencia = `${month.year}-${String(month.month).padStart(2, '0')}-01`;
              setMesVisivel(referencia);
            }}
            firstDay={0}
            hideExtraDays={false}
            enableSwipeMonths
            renderArrow={(direction) => (
              <Text style={styles.arrow}>{direction === 'left' ? '‹' : '›'}</Text>
            )}
            theme={{
              backgroundColor: colors.card,
              calendarBackground: colors.card,
              textSectionTitleColor: colors.textSecondary,
              dayTextColor: colors.text,
              textDisabledColor: colors.border,
              monthTextColor: colors.text,
              selectedDayBackgroundColor: colors.primary,
              selectedDayTextColor: '#FFFFFF',
              todayTextColor: colors.primary,
              arrowColor: colors.primary,
              textDayFontSize: typography.size.sm,
              textDayFontWeight: '400',
              textMonthFontSize: typography.size.md,
              textMonthFontWeight: '700',
              textDayHeaderFontSize: typography.size.xs,
              textDayHeaderFontWeight: '400',
            }}
          />
        </View>

        <View style={styles.legend}>
          <View style={styles.legendItem}>
            <View style={[styles.dot, { backgroundColor: colors.primary }]} />
            <Text style={styles.legendText}>Com medicamentos</Text>
          </View>
          <View style={styles.legendItem}>
            <View style={[styles.dot, { backgroundColor: '#F29B38' }]} />
            <Text style={styles.legendText}>Atrasado</Text>
          </View>
        </View>

        <View style={styles.selectedDayCard}>
          <View style={styles.dayTitleRow}>
            <Text style={styles.selectedDayTitle}>
              {dataFormatada.semana.charAt(0).toUpperCase() + dataFormatada.semana.slice(1)}, {dataFormatada.dia} de {dataFormatada.mes}
            </Text>
            {carregandoResumo && <ActivityIndicator size="small" color={colors.primary} />}
          </View>

          {erroResumo ? (
            <Text style={styles.errorText}>{erroResumo}</Text>
          ) : null}

          {carregandoAgenda ? (
            <ActivityIndicator style={styles.loading} color={colors.primary} />
          ) : erroAgenda && agendaExibida.length === 0 ? (
            <Text style={styles.errorText}>{erroAgenda}</Text>
          ) : agendaExibida.length === 0 ? (
            <View style={styles.emptyContainer}>
              <Ionicons name="calendar-outline" size={27} color={colors.textSecondary} />
              <Text style={styles.emptyText}>Nenhum tratamento programado para este dia.</Text>
            </View>
          ) : (
            <FlatList
              data={agendaExibida}
              keyExtractor={(item, index) => String(item.id_dose ?? `${item.id_tratamento}-${item.horario}-${index}`)}
              renderItem={renderTratamento}
              scrollEnabled={false}
              style={styles.listaTratamentos}
            />
          )}

          <TouchableOpacity
            style={styles.refreshButton}
            onPress={() => {
              carregarResumo(mesVisivel);
              carregarAgenda(dataSelecionada);
              carregarTratamentos();
            }}
            activeOpacity={0.7}
          >
            <Ionicons name="refresh" size={16} color={colors.primary} />
            <Text style={styles.refreshText}>Atualizar calendário</Text>
          </TouchableOpacity>
        </View>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.authBackground,
  },
  header: {
    minHeight: 75,
    backgroundColor: colors.authBackground,
    justifyContent: 'center',
    alignItems: 'center',
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
    paddingHorizontal: spacing.lg,
    position: 'relative',
  },
  backButton: {
    position: 'absolute',
    left: spacing.lg,
    width: 48,
    height: 48,
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 1,
  },
  headerTitle: {
    color: colors.text,
    fontSize: typography.size.xl,
    lineHeight: typography.size.xl + 8,
    fontWeight: '800',
    textAlign: 'center',
  },
  content: {
    flex: 1,
    paddingHorizontal: spacing.xl,
    paddingTop: spacing.xl,
    paddingBottom: spacing.lg,
    alignItems: 'center',
  },
  calendarContainer: {
    width: '100%',
    backgroundColor: colors.card,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
    overflow: 'hidden',
  },
  arrow: {
    color: colors.primary,
    fontSize: 28,
    fontWeight: '300',
    lineHeight: 30,
  },
  legend: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: spacing.md,
    gap: spacing.lg,
  },
  legendItem: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  dot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    marginRight: spacing.xs,
  },
  legendText: {
    color: colors.textSecondary,
    fontSize: typography.size.sm,
  },
  selectedDayCard: {
    width: '100%',
    flex: 1,
    backgroundColor: colors.card,
    borderWidth: 1,
    borderColor: colors.border,
    marginTop: spacing.lg,
    padding: spacing.md,
    borderRadius: radius.md,
  },
  dayTitleRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  selectedDayTitle: {
    flex: 1,
    color: colors.text,
    fontSize: typography.size.sm,
    fontWeight: '700',
    marginBottom: spacing.xs,
  },
  loading: {
    marginTop: spacing.lg,
  },
  emptyContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: spacing.xl,
    gap: spacing.sm,
  },
  emptyText: {
    color: colors.textSecondary,
    fontSize: typography.size.sm,
    textAlign: 'center',
  },
  errorText: {
    color: colors.danger,
    fontSize: typography.size.sm,
    marginTop: spacing.md,
    textAlign: 'center',
  },
  listaTratamentos: {
    marginTop: spacing.sm,
  },
  tratamentoItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: spacing.sm,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
    gap: spacing.sm,
  },
  tratamentoIcone: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: colors.primaryLight,
    justifyContent: 'center',
    alignItems: 'center',
  },
  tratamentoInfo: {
    flex: 1,
  },
  tratamentoNome: {
    fontSize: typography.size.sm,
    fontWeight: '700',
    color: colors.text,
  },
  nomeTratamento: {
    fontSize: typography.size.xs,
    color: colors.textSecondary,
    marginTop: 2,
  },
  tratamentoDetalhe: {
    fontSize: typography.size.xs,
    color: colors.textSecondary,
    marginTop: 3,
  },
  statusContainer: {
    alignItems: 'flex-end',
    maxWidth: 82,
  },
  statusPonto: {
    width: 7,
    height: 7,
    borderRadius: 4,
    marginBottom: 3,
  },
  statusTexto: {
    fontSize: 10,
    fontWeight: '600',
    textAlign: 'right',
  },
  refreshButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.xs,
    paddingTop: spacing.md,
  },
  refreshText: {
    color: colors.primary,
    fontSize: typography.size.xs,
    fontWeight: '700',
  },
});
