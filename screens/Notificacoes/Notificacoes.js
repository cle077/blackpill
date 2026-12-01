import React, { useCallback, useEffect, useState } from "react";

import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  ActivityIndicator,
} from "react-native";

import { Ionicons } from "@expo/vector-icons";

import colors from "../../theme/colors";
import spacing from "../../theme/spacing";
import typography from "../../theme/typography";
import radius from "../../theme/radius";
import { headerStyles } from "../../theme/header";

import { listarTratamentos } from "../../services/tratamentoService";
import { gerarHistoricoNotificacoes } from "../../services/notificationService";

const DIAS_SEMANA = [
  "domingo",
  "segunda-feira",
  "terça-feira",
  "quarta-feira",
  "quinta-feira",
  "sexta-feira",
  "sábado",
];

const MESES = [
  "janeiro",
  "fevereiro",
  "março",
  "abril",
  "maio",
  "junho",
  "julho",
  "agosto",
  "setembro",
  "outubro",
  "novembro",
  "dezembro",
];

const DIAS_DO_HISTORICO = 14;

function chaveDoDia(data) {
  return `${data.getFullYear()}-${data.getMonth()}-${data.getDate()}`;
}

function rotuloDoDia(data, hoje) {
  const ontem = new Date(hoje);
  ontem.setDate(hoje.getDate() - 1);

  if (chaveDoDia(data) === chaveDoDia(hoje)) {
    return "Hoje";
  }

  if (chaveDoDia(data) === chaveDoDia(ontem)) {
    return "Ontem";
  }

  const diaSemana = DIAS_SEMANA[data.getDay()];

  return `${diaSemana.charAt(0).toUpperCase()}${diaSemana.slice(1)}, ${data.getDate()} de ${MESES[data.getMonth()]}`;
}

// Agrupa os avisos (já ordenados do mais recente ao mais antigo) por dia.
function agruparPorDia(avisos, hoje) {
  const grupos = [];

  avisos.forEach((aviso) => {
    const chave = chaveDoDia(aviso.dataHora);
    const ultimo = grupos[grupos.length - 1];

    if (ultimo && ultimo.chave === chave) {
      ultimo.itens.push(aviso);
    } else {
      grupos.push({
        chave,
        rotulo: rotuloDoDia(aviso.dataHora, hoje),
        itens: [aviso],
      });
    }
  });

  return grupos;
}

export default function Notificacoes({ onVoltar }) {
  const [carregando, setCarregando] = useState(true);
  const [erro, setErro] = useState(false);
  const [grupos, setGrupos] = useState([]);

  const carregar = useCallback(async () => {
    setCarregando(true);
    setErro(false);

    try {
      const tratamentos = await listarTratamentos();
      const agora = new Date();

      const avisos = gerarHistoricoNotificacoes(
        tratamentos,
        agora,
        DIAS_DO_HISTORICO
      );

      setGrupos(agruparPorDia(avisos, agora));
    } catch (e) {
      console.log(
        "Erro ao carregar histórico de notificações:",
        e?.response?.data || e.message
      );
      setErro(true);
    } finally {
      setCarregando(false);
    }
  }, []);

  useEffect(() => {
    carregar();
  }, [carregar]);

  return (
    <View style={styles.container}>
      {/* HEADER PADRÃO */}
      <View style={styles.header}>
        <TouchableOpacity
          style={styles.botaoVoltar}
          onPress={onVoltar}
          activeOpacity={0.7}
          accessibilityRole="button"
          accessibilityLabel="Voltar"
        >
          <Ionicons
            name="chevron-back"
            size={30}
            color={colors.text}
          />
        </TouchableOpacity>

        <Text style={styles.headerTitle}>Notificações</Text>
      </View>

      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
        bounces={true}
      >
        <Text style={styles.intro}>
          Aqui ficam os avisos de medicamentos dos últimos{" "}
          {DIAS_DO_HISTORICO} dias.
        </Text>

        {/* CARREGANDO */}
        {carregando && (
          <ActivityIndicator
            size="large"
            color={colors.primary}
            style={styles.carregando}
          />
        )}

        {/* ERRO */}
        {!carregando && erro && (
          <View style={styles.estadoVazio}>
            <Ionicons
              name="alert-circle-outline"
              size={44}
              color={colors.textSecondary}
            />

            <Text style={styles.estadoTitulo}>
              Não foi possível carregar
            </Text>

            <Text style={styles.estadoTexto}>
              Verifique sua conexão e tente novamente.
            </Text>

            <TouchableOpacity
              style={styles.botaoTentar}
              onPress={carregar}
              activeOpacity={0.8}
              accessibilityRole="button"
            >
              <Text style={styles.botaoTentarTexto}>
                Tentar novamente
              </Text>
            </TouchableOpacity>
          </View>
        )}

        {/* SEM AVISOS */}
        {!carregando && !erro && grupos.length === 0 && (
          <View style={styles.estadoVazio}>
            <Ionicons
              name="notifications-off-outline"
              size={44}
              color={colors.textSecondary}
            />

            <Text style={styles.estadoTitulo}>
              Nenhum aviso ainda
            </Text>

            <Text style={styles.estadoTexto}>
              Os avisos dos seus medicamentos vão aparecer aqui depois
              que tocarem.
            </Text>
          </View>
        )}

        {/* HISTÓRICO */}
        {!carregando &&
          !erro &&
          grupos.map((grupo) => (
            <View key={grupo.chave}>
              <Text style={styles.sectionLabel}>
                {grupo.rotulo}
              </Text>

              <View style={styles.card}>
                {grupo.itens.map((aviso, indice) => (
                  <View key={aviso.id}>
                    {indice > 0 && <View style={styles.divisor} />}

                    <View style={styles.aviso}>
                      <View style={styles.iconCircle}>
                        <Ionicons
                          name="notifications-outline"
                          size={26}
                          color={colors.primaryDark}
                        />
                      </View>

                      <View style={styles.textos}>
                        <Text style={styles.titulo}>
                          {aviso.nome}
                          {aviso.dosagem ? ` (${aviso.dosagem})` : ""}
                        </Text>

                        <Text style={styles.descricao}>
                          Aviso às {aviso.horario}
                        </Text>
                      </View>
                    </View>
                  </View>
                ))}
              </View>
            </View>
          ))}

        <View style={styles.espacoInferior} />
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.authBackground,
  },

  header: {
    ...headerStyles.bar,
  },

  botaoVoltar: {
    ...headerStyles.back,
  },

  headerTitle: {
    ...headerStyles.title,
  },

  scroll: {
    flex: 1,
  },

  content: {
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.sm,
    paddingBottom: spacing["3xl"],
  },

  intro: {
    fontSize: typography.size.md,
    lineHeight: 26,
    color: colors.textSecondary,
    marginTop: spacing.lg,
  },

  carregando: {
    marginTop: spacing["3xl"],
  },

  sectionLabel: {
    fontSize: typography.size.md,
    lineHeight: typography.size.md + 6,
    fontWeight: "700",
    color: colors.text,
    marginTop: spacing.xl,
    marginBottom: spacing.sm,
  },

  card: {
    backgroundColor: colors.card,
    borderRadius: radius.lg,
    paddingHorizontal: spacing.lg,
    overflow: "hidden",
    borderWidth: 1.5,
    borderColor: colors.border,
  },

  aviso: {
    minHeight: 88,
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: spacing.md,
  },

  iconCircle: {
    width: 52,
    height: 52,
    borderRadius: 26,
    backgroundColor: colors.primaryLight,
    alignItems: "center",
    justifyContent: "center",
    marginRight: spacing.md,
  },

  textos: {
    flex: 1,
    paddingRight: spacing.sm,
  },

  titulo: {
    fontSize: typography.size.md,
    lineHeight: typography.size.md + 6,
    fontWeight: "600",
    color: colors.text,
    marginBottom: spacing.xs,
  },

  descricao: {
    fontSize: typography.size.sm,
    lineHeight: typography.size.sm + 6,
    color: colors.textSecondary,
  },

  divisor: {
    height: 1.5,
    backgroundColor: colors.border,
  },

  estadoVazio: {
    alignItems: "center",
    backgroundColor: colors.card,
    borderRadius: radius.lg,
    borderWidth: 1.5,
    borderColor: colors.border,
    paddingVertical: spacing["2xl"],
    paddingHorizontal: spacing.lg,
    marginTop: spacing.xl,
  },

  estadoTitulo: {
    fontSize: typography.size.lg,
    lineHeight: typography.size.lg + 6,
    fontWeight: "700",
    color: colors.text,
    textAlign: "center",
    marginTop: spacing.md,
  },

  estadoTexto: {
    fontSize: typography.size.md,
    lineHeight: 26,
    color: colors.textSecondary,
    textAlign: "center",
    marginTop: spacing.sm,
  },

  botaoTentar: {
    minHeight: 56,
    alignSelf: "stretch",
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: colors.primary,
    borderRadius: radius.md,
    marginTop: spacing.lg,
  },

  botaoTentarTexto: {
    fontSize: typography.size.lg,
    fontWeight: "700",
    color: colors.card,
  },

  espacoInferior: {
    height: spacing.xl,
  },
});
