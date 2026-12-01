import React, { useEffect, useMemo, useState } from 'react';

import {
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  View,
} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import {
  buscarAgenda,
  listarTratamentos,
  atualizarStatusDose,
  dosesPrevistasDoDia,
  mesclarAgenda,
} from '../../services/tratamentoService';

import {
  Feather,
  MaterialCommunityIcons,
} from '@expo/vector-icons';

import colors from '../../theme/colors';
import radius from '../../theme/radius';
import spacing from '../../theme/spacing';
import typography from '../../theme/typography';

import AppHeader from '../../components/AppHeader';
import SectionTitle from '../../components/SectionTitle';
import EmptyCard from '../../components/EmptyCard';
import PrimaryButton from '../../components/PrimaryButton';
import QuickActionsGrid from '../../components/QuickActionsGrid';

const ACOES_RAPIDAS = [
  {
    key: 'add',
    label: 'Novo Tratamento',
    variant: 'add',
    icon: (
      <Feather
        name="plus"
        size={26}
        color={colors.card}
      />
    ),
  },
  {
    key: 'bulas',
    label: 'Ver bulas',
    variant: 'light',
    icon: (
      <Feather
        name="book-open"
        size={26}
        color={colors.primary}
      />
    ),
  },
  {
    key: 'historico',
    label: 'Histórico',
    variant: 'light',
    icon: (
      <Feather
        name="calendar"
        size={26}
        color={colors.primary}
      />
    ),
  },
  {
    key: 'alertas',
    label: 'Meus tratamentos',
    variant: 'light',
    icon: (
      <Feather
        name="clipboard"
        size={26}
        color={colors.primary}
      />
    ),
  },
];

function dataLocalISO(data) {
  const ano = data.getFullYear();
  const mes = String(data.getMonth() + 1).padStart(2, '0');
  const dia = String(data.getDate()).padStart(2, '0');
  return `${ano}-${mes}-${dia}`;
}

function horarioAtualFormatado() {
  const agora = new Date();
  const horas = String(agora.getHours()).padStart(2, '0');
  const minutos = String(agora.getMinutes()).padStart(2, '0');
  return `${horas}:${minutos}`;
}

export default function HomeScreen({
  onAddAlarme,
  onPressQuickAction,
  onPressBell,
  onPressSettings,
  onVerAgenda,
}) {
  const [nome, setNome] = useState('');
  const [dosesHoje, setDosesHoje] = useState([]);
  const [horarioAtual, setHorarioAtual] = useState(horarioAtualFormatado());

  useEffect(() => {
    let ativo = true;
    async function carregar() {
      try {
        const usuarioSalvo = JSON.parse((await AsyncStorage.getItem('@blackpill:user')) || '{}');
        if (ativo) setNome(usuarioSalvo.nome || '');
        const hoje = dataLocalISO(new Date());
        const [respAgenda, respTratamentos] = await Promise.allSettled([
          buscarAgenda(hoje),
          listarTratamentos(),
        ]);
        const agenda = respAgenda.status === 'fulfilled' ? respAgenda.value : [];
        const tratamentos =
          respTratamentos.status === 'fulfilled' && Array.isArray(respTratamentos.value)
            ? respTratamentos.value
            : [];
        if (ativo) {
          setDosesHoje(mesclarAgenda(agenda, dosesPrevistasDoDia(tratamentos, hoje)));
        }
      } catch (error) {
        console.log('Não foi possível carregar a Home:', error?.message);
      }
    }
    carregar();
    return () => { ativo = false; };
  }, []);

  // Mantém "o próximo remédio" em dia mesmo se a tela ficar aberta passando de um horário.
  useEffect(() => {
    const intervalo = setInterval(() => {
      setHorarioAtual(horarioAtualFormatado());
    }, 30000);
    return () => clearInterval(intervalo);
  }, []);

  // A agenda do dia (tratamentos) já vem ordenada por horário, então a primeira
  // dose pendente que ainda não passou é a próxima a tocar.
  const proximaDose = useMemo(() => {
    return (
      dosesHoje.find(
        (item) => item.status === 'pendente' && item.horario >= horarioAtual
      ) || null
    );
  }, [dosesHoje, horarioAtual]);

  async function handleConfirmarProximo() {
    if (!proximaDose) return;

    try {
      if (proximaDose.id_dose) {
        await atualizarStatusDose(proximaDose.id_dose, 'tomada');
      }
      setDosesHoje((lista) =>
        lista.map((item) =>
          item === proximaDose ? { ...item, status: 'tomado' } : item
        )
      );
    } catch (error) {
      console.log('Não foi possível confirmar a dose:', error?.message);
    }
  }

  return (
    <View style={styles.screen}>
    <AppHeader
      onPressBell={onPressBell}
      onPressSettings={onPressSettings}
    />

    <ScrollView
      style={styles.scroll}
      contentContainerStyle={styles.content}
      showsVerticalScrollIndicator={false}
    >

      <Text style={styles.greetingTitle}>
        Olá{nome ? `, ${nome.split(' ')[0]}` : ''}
      </Text>

      <Text style={styles.greetingSubtitle}>
        Estamos aqui para lhe auxiliar
      </Text>

      {proximaDose && (
        <View style={styles.proximoCard}>
          <View style={styles.proximoHeaderRow}>
            <Feather name="clock" size={22} color={colors.reminderDark} />
            <Text style={styles.proximoLabel}>Próximo remédio:</Text>
          </View>

          <Text style={styles.proximoHorario}>{proximaDose.horario}</Text>
          <Text style={styles.proximoMedicamento}>{String(proximaDose.nome_remedio || '').toUpperCase()}</Text>

          <View style={styles.proximoActions}>
            <TouchableOpacity
              style={[styles.pillButton, styles.pillButtonPrimary]}
              onPress={handleConfirmarProximo}
              activeOpacity={0.85}
            >
              <Feather name="check" size={22} color={colors.card} />
              <Text style={styles.pillButtonPrimaryLabel}>Já tomei</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[styles.pillButton, styles.pillButtonSecondary]}
              onPress={onVerAgenda}
              activeOpacity={0.85}
            >
              <Feather name="calendar" size={22} color={colors.primary} />
              <Text style={styles.pillButtonSecondaryLabel}>Ver Agenda</Text>
            </TouchableOpacity>
          </View>
        </View>
      )}

      <SectionTitle
        icon={
          <MaterialCommunityIcons
            name="pill"
            size={26}
            color={colors.text}
          />
        }
        title="Medicamentos de hoje"
      />

      {dosesHoje.length === 0 ? (
        <EmptyCard message="Nenhum medicamento programado para hoje">
          <PrimaryButton label="Criar tratamento" icon="plus" variant="pill" onPress={onAddAlarme} />
        </EmptyCard>
      ) : (
        <ScrollView
          style={styles.todayScroll}
          contentContainerStyle={styles.todayList}
          showsVerticalScrollIndicator={false}
          nestedScrollEnabled
        >
          {dosesHoje.map((item) => (
            <View key={`${item.id_tratamento}-${item.nome_remedio}-${item.horario}`} style={styles.todayCard}>
              <View style={styles.todayTime}><Feather name="clock" size={22} color={colors.primary} /><Text style={styles.todayTimeText}>{item.horario}</Text></View>
              <Text style={styles.todayMedicine}>{item.nome_remedio}</Text>
            </View>
          ))}
        </ScrollView>
      )}

      <SectionTitle
        icon={
          <Feather
            name="zap"
            size={26}
            color={colors.text}
          />
        }
        title="Ações Rápidas"
      />

      <QuickActionsGrid
        actions={ACOES_RAPIDAS.map((acao) => ({
          ...acao,
          onPress: () => {
            if (onPressQuickAction) {
              onPressQuickAction(acao.key);
            }
          },
        }))}
      />
    </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: colors.background,
  },

  scroll: {
    flex: 1,
  },

  content: {
    paddingHorizontal: spacing.xl,
    paddingTop: spacing.xl,
    paddingBottom: spacing['4xl'],
  },

  greetingTitle: {
    fontSize: typography.size.xl + 2,
    lineHeight: typography.size.xl + 10,
    fontWeight: '700',
    color: colors.text,
    marginBottom: spacing.sm,
  },

  greetingSubtitle: {
    fontSize: typography.size.md,
    lineHeight: typography.size.md + 7,
    color: colors.textSecondary,
    marginBottom: spacing.xl,
  },

  proximoCard: {
    backgroundColor: colors.primaryLight,
    borderRadius: radius['2xl'] + 2,
    padding: spacing.xl,
    marginBottom: spacing.xl,
  },
  proximoHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
    marginBottom: spacing.sm,
  },
  proximoLabel: {
    fontSize: typography.size.sm,
    fontWeight: typography.weight.semibold,
    color: colors.reminderDark,
  },
  proximoHorario: {
    fontSize: typography.size.display + 8,
    fontWeight: '800',
    color: colors.reminderText,
    marginBottom: spacing.xs,
  },
  proximoMedicamento: {
    fontSize: typography.size.md,
    fontWeight: '700',
    color: colors.primaryDark,
    letterSpacing: 0.5,
    marginBottom: spacing.lg,
  },
  proximoActions: {
    flexDirection: 'row',
    gap: spacing.md,
  },
  pillButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.sm,
    minHeight: 56,
    borderRadius: radius.pill,
    paddingVertical: spacing.lg - 2,
    paddingHorizontal: spacing.xl,
  },
  pillButtonPrimary: {
    backgroundColor: colors.primary,
  },
  pillButtonPrimaryLabel: {
    color: colors.card,
    fontSize: typography.size.md,
    fontWeight: typography.weight.bold,
  },
  pillButtonSecondary: {
    backgroundColor: colors.card,
    borderWidth: 1.5,
    borderColor: colors.primary,
  },
  pillButtonSecondaryLabel: {
    color: colors.primaryDark,
    fontSize: typography.size.md,
    fontWeight: typography.weight.bold,
  },

  todayScroll: { maxHeight: 320, marginBottom: spacing.xl },
  todayList: { gap: spacing.sm },
  todayCard: { minHeight: 76, paddingHorizontal: spacing.md, borderRadius: 14, backgroundColor: colors.card, flexDirection: 'row', alignItems: 'center' },
  todayTime: { flexDirection: 'row', alignItems: 'center', gap: spacing.xs, minWidth: 104 },
  todayTimeText: { color: colors.primaryDark, fontWeight: '700', fontSize: typography.size.md },
  todayMedicine: { color: colors.text, fontWeight: '600', fontSize: typography.size.md },
});