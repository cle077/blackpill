import React, { useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  SafeAreaView,
  ScrollView,
  TouchableOpacity,
  StatusBar,
  Switch,
  Modal,
  Platform,
  Alert,
} from "react-native";
import DateTimePicker from "@react-native-community/datetimepicker";
import { Ionicons } from "@expo/vector-icons";
import { Clock, Plus, Minus, X } from "lucide-react-native";

import colors from "../../theme/colors";
import spacing from "../../theme/spacing";
import typography from "../../theme/typography";
import radius from "../../theme/radius";

const GREEN = colors.reminder;
const TEXT = colors.reminderText;

const DIAS = [
  { chave: "seg", letra: "S", nome: "Segunda" },
  { chave: "ter", letra: "T", nome: "Terça" },
  { chave: "qua", letra: "Q", nome: "Quarta" },
  { chave: "qui", letra: "Q", nome: "Quinta" },
  { chave: "sex", letra: "S", nome: "Sexta" },
  { chave: "sab", letra: "S", nome: "Sábado" },
  { chave: "dom", letra: "D", nome: "Domingo" },
];
const TODOS = DIAS.map((d) => d.chave);

function paraTexto(date) {
  const h = String(date.getHours()).padStart(2, "0");
  const m = String(date.getMinutes()).padStart(2, "0");
  return `${h}:${m}`;
}

function paraData(texto) {
  const d = new Date();
  const [h, m] = (texto || "").split(":").map(Number);
  d.setHours(Number.isFinite(h) ? h : 8, Number.isFinite(m) ? m : 0, 0, 0);
  return d;
}

function normalizarDias(dias) {
  if (!Array.isArray(dias) || dias.length === 0 || dias.includes("Todos os dias")) {
    return TODOS;
  }
  const minusculos = dias.map((d) => String(d).toLowerCase());
  const validos = TODOS.filter((d) => minusculos.includes(d));
  return validos.length > 0 ? validos : TODOS;
}

export default function ConfigurarHorarios({ medicamento, onVoltar, onSalvar }) {
  const [quantidade, setQuantidade] = useState(
    Number(medicamento?.quantidade) > 0 ? Number(medicamento.quantidade) : 1
  );
  const [horarios, setHorarios] = useState(() =>
    [...(medicamento?.horarios || [])].sort()
  );
  const [dias, setDias] = useState(() => normalizarDias(medicamento?.diasSemana));
  const [notificar, setNotificar] = useState(medicamento?.notificar !== false);

  const [pickerAberto, setPickerAberto] = useState(false);
  const [horarioTemp, setHorarioTemp] = useState(() => paraData("08:00"));

  const valido = horarios.length > 0 && dias.length > 0;

  function alterarQuantidade(delta) {
    setQuantidade((q) => Math.min(20, Math.max(0.5, q + delta)));
  }

  function adicionarHorario(date) {
    const texto = paraTexto(date);
    if (horarios.includes(texto)) {
      Alert.alert("Atenção", "Esse horário já foi adicionado.");
      return;
    }
    setHorarios([...horarios, texto].sort());
  }

  function removerHorario(h) {
    setHorarios(horarios.filter((x) => x !== h));
  }

  function alternarDia(chave) {
    if (dias.includes(chave)) {
      setDias(dias.filter((d) => d !== chave));
    } else {
      setDias(TODOS.filter((d) => d === chave || dias.includes(d)));
    }
  }

  function salvar() {
    if (!valido) return;
    onSalvar({
      ...medicamento,
      quantidade,
      horarios,
      diasSemana: TODOS.filter((d) => dias.includes(d)),
      notificar,
    });
  }

  return (
    <SafeAreaView style={styles.safeArea}>
      <StatusBar barStyle="dark-content" backgroundColor={colors.card} />

      <View style={styles.header}>
        <TouchableOpacity style={styles.botaoVoltar} onPress={onVoltar} activeOpacity={0.7}>
          <Ionicons name="chevron-back" size={28} color={colors.text} />
        </TouchableOpacity>
        <Text style={styles.tituloHeader}>Horários e dias</Text>
      </View>

      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.conteudo}
        showsVerticalScrollIndicator={false}
      >
        <Text style={styles.nomeMedicamento}>
          {medicamento?.nome} {medicamento?.dosagem}
        </Text>

        {/* QUANTIDADE */}
        <Text style={styles.label}>Quantidade por dose</Text>
        <View style={styles.quantidadeLinha}>
          <TouchableOpacity style={styles.botaoQtd} onPress={() => alterarQuantidade(-0.5)}>
            <Minus size={22} color={GREEN} />
          </TouchableOpacity>
          <Text style={styles.quantidadeTexto}>{String(quantidade).replace(".", ",")}</Text>
          <TouchableOpacity style={styles.botaoQtd} onPress={() => alterarQuantidade(0.5)}>
            <Plus size={22} color={GREEN} />
          </TouchableOpacity>
        </View>

        {/* HORÁRIOS */}
        <Text style={styles.label}>Horários</Text>

        {horarios.length === 0 && (
          <Text style={styles.vazio}>Nenhum horário adicionado.</Text>
        )}

        {horarios.map((h) => (
          <View key={h} style={styles.cardHorario}>
            <Clock size={22} color={colors.reminderDark} />
            <Text style={styles.textoHorario}>{h}</Text>
            <TouchableOpacity onPress={() => removerHorario(h)} hitSlop={10}>
              <X size={22} color={colors.textSecondary} />
            </TouchableOpacity>
          </View>
        ))}

        <TouchableOpacity
          style={styles.botaoAdicionar}
          onPress={() => setPickerAberto(true)}
          activeOpacity={0.8}
        >
          <Plus size={22} color={GREEN} />
          <Text style={styles.textoAdicionar}>Adicionar horário</Text>
        </TouchableOpacity>

        {/* DIAS */}
        <Text style={styles.label}>Dias da semana</Text>
        <View style={styles.diasContainer}>
          <View style={styles.diasLinha}>
            {DIAS.map((d) => {
              const sel = dias.includes(d.chave);
              return (
                <TouchableOpacity
                  key={d.chave}
                  style={[styles.dia, sel && styles.diaSelecionado]}
                  onPress={() => alternarDia(d.chave)}
                  activeOpacity={0.7}
                  accessibilityLabel={d.nome}
                  accessibilityState={{ selected: sel }}
                >
                  <Text style={sel ? styles.textoDiaSel : styles.textoDia}>{d.letra}</Text>
                </TouchableOpacity>
              );
            })}
          </View>

          <TouchableOpacity onPress={() => setDias(TODOS)} style={styles.linkTodos}>
            <Text style={styles.textoLink}>
              {dias.length === 7 ? "Todos os dias selecionados" : "Selecionar todos os dias"}
            </Text>
          </TouchableOpacity>
        </View>

        {/* NOTIFICAÇÃO */}
        <View style={styles.notificacaoLinha}>
          <Text style={styles.notificacaoTexto}>Avisar nos horários</Text>
          <Switch
            value={notificar}
            onValueChange={setNotificar}
            trackColor={{ false: colors.switchTrack, true: colors.switchTrackActive }}
            thumbColor={notificar ? GREEN : colors.card}
          />
        </View>

        <TouchableOpacity
          style={[styles.botaoSalvar, valido ? styles.botaoAtivo : styles.botaoDesabilitado]}
          onPress={salvar}
          disabled={!valido}
          activeOpacity={0.8}
        >
          <Text style={styles.textoSalvar}>Salvar horários</Text>
        </TouchableOpacity>

        {!valido && (
          <Text style={styles.aviso}>
            Adicione pelo menos um horário e um dia. Você também pode voltar e definir depois.
          </Text>
        )}
      </ScrollView>

      {/* PICKER ANDROID */}
      {Platform.OS === "android" && pickerAberto && (
        <DateTimePicker
          value={horarioTemp}
          mode="time"
          is24Hour
          display="default"
          onChange={(event, date) => {
            setPickerAberto(false);
            if (event.type === "set" && date) adicionarHorario(date);
          }}
        />
      )}

      {/* PICKER iOS */}
      {Platform.OS === "ios" && (
        <Modal
          visible={pickerAberto}
          transparent
          animationType="fade"
          onRequestClose={() => setPickerAberto(false)}
        >
          <View style={styles.modalFundo}>
            <View style={styles.modalContainer}>
              <DateTimePicker
                value={horarioTemp}
                mode="time"
                is24Hour
                display="spinner"
                onChange={(_, date) => date && setHorarioTemp(date)}
              />
              <TouchableOpacity
                style={styles.botaoModalConfirmar}
                onPress={() => {
                  adicionarHorario(horarioTemp);
                  setPickerAberto(false);
                }}
              >
                <Text style={styles.textoSalvar}>Confirmar</Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.botaoCancelar} onPress={() => setPickerAberto(false)}>
                <Text style={styles.textoCancelar}>Cancelar</Text>
              </TouchableOpacity>
            </View>
          </View>
        </Modal>
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: colors.card },

  header: {
    minHeight: 75,
    backgroundColor: colors.authBackground,
    justifyContent: "center",
    alignItems: "center",
    paddingHorizontal: spacing.lg,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  botaoVoltar: {
    position: "absolute",
    left: spacing.lg,
    width: 48,
    height: 48,
    justifyContent: "center",
    alignItems: "center",
    zIndex: 1,
  },
  tituloHeader: {
    fontSize: typography.size.xl,
    lineHeight: typography.size.xl + 8,
    fontWeight: "800",
    color: colors.text,
  },

  scroll: { flex: 1 },
  conteudo: {
    paddingHorizontal: spacing.xl,
    paddingTop: spacing.md,
    paddingBottom: spacing["3xl"],
  },

  nomeMedicamento: {
    marginTop: spacing.md,
    fontSize: typography.size.lg,
    fontWeight: "700",
    color: TEXT,
  },

  label: {
    fontSize: typography.size.md,
    lineHeight: typography.size.md + 6,
    fontWeight: "600",
    color: TEXT,
    marginBottom: spacing.sm,
    marginTop: spacing.lg,
  },

  quantidadeLinha: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: spacing.xl,
    minHeight: 62,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.md,
  },
  botaoQtd: {
    width: 44,
    height: 44,
    borderRadius: 22,
    borderWidth: 1,
    borderColor: GREEN,
    alignItems: "center",
    justifyContent: "center",
  },
  quantidadeTexto: {
    minWidth: 50,
    textAlign: "center",
    fontSize: typography.size.xl,
    fontWeight: "700",
    color: TEXT,
  },

  vazio: { color: colors.textSecondary, marginBottom: spacing.sm },

  cardHorario: {
    minHeight: 58,
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.sm,
    paddingHorizontal: spacing.md,
    marginBottom: spacing.sm,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.md,
    backgroundColor: colors.card,
  },
  textoHorario: {
    flex: 1,
    fontSize: typography.size.lg,
    fontWeight: "700",
    color: colors.reminderDark,
  },

  botaoAdicionar: {
    minHeight: 52,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: spacing.sm,
    borderWidth: 1,
    borderColor: GREEN,
    borderRadius: radius.md,
  },
  textoAdicionar: { color: GREEN, fontWeight: "700", fontSize: typography.size.md },

  diasContainer: {
    padding: spacing.md,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.md,
    backgroundColor: colors.primaryLight,
  },
  diasLinha: { flexDirection: "row", justifyContent: "space-between" },
  dia: {
    width: 42,
    height: 42,
    borderRadius: 21,
    borderWidth: 1,
    borderColor: colors.border,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: colors.card,
  },
  diaSelecionado: { backgroundColor: GREEN, borderColor: GREEN },
  textoDia: { fontSize: typography.size.sm, fontWeight: "600", color: TEXT },
  textoDiaSel: { fontSize: typography.size.sm, fontWeight: "700", color: colors.card },
  linkTodos: { marginTop: spacing.md, alignItems: "center" },
  textoLink: { color: GREEN, fontWeight: "600", fontSize: typography.size.sm },

  notificacaoLinha: {
    marginTop: spacing.lg,
    minHeight: 58,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  notificacaoTexto: { fontSize: typography.size.md, color: TEXT },

  botaoSalvar: {
    width: "100%",
    minHeight: 58,
    borderRadius: radius.md,
    justifyContent: "center",
    alignItems: "center",
    marginTop: spacing.xl,
  },
  botaoAtivo: { backgroundColor: GREEN },
  botaoDesabilitado: { backgroundColor: colors.border },
  textoSalvar: { fontSize: typography.size.md, fontWeight: "700", color: colors.card },
  aviso: {
    marginTop: spacing.md,
    textAlign: "center",
    color: colors.textSecondary,
    fontSize: typography.size.sm,
  },

  modalFundo: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.35)",
    justifyContent: "center",
    alignItems: "center",
    paddingHorizontal: spacing.lg,
  },
  modalContainer: {
    width: "100%",
    backgroundColor: colors.card,
    borderRadius: radius.lg,
    padding: spacing.lg,
  },
  botaoModalConfirmar: {
    minHeight: 50,
    backgroundColor: GREEN,
    borderRadius: radius.md,
    justifyContent: "center",
    alignItems: "center",
    marginTop: spacing.md,
  },
  botaoCancelar: { minHeight: 46, justifyContent: "center", alignItems: "center" },
  textoCancelar: { fontSize: typography.size.md, fontWeight: "600", color: colors.textSecondary },
});