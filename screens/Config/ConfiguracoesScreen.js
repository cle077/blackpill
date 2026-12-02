import React, { useState } from "react";

import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  Linking,
  Alert,
  ActivityIndicator,
} from "react-native";

import { Ionicons } from "@expo/vector-icons";

import colors from "../../theme/colors";
import spacing from "../../theme/spacing";
import typography from "../../theme/typography";
import radius from "../../theme/radius";
import { headerStyles } from '../../theme/header';
import { excluirConta } from '../../services/contaService';

// Som, vibração e permissão dos avisos são controlados pelo próprio celular.
async function abrirConfiguracoesDoCelular() {
  try {
    await Linking.openSettings();
  } catch (e) {
    Alert.alert(
      "Não foi possível abrir",
      "Abra as configurações do celular, procure por AlertaMed e toque em Notificações."
    );
  }
}

export default function ConfiguracoesScreen({
  onVoltar,
  onContaExcluida,
  onAbrirPrivacidade,
  onAbrirSobre,
  onAbrirTermos,
  onAbrirPerguntas,
  onAbrirFaleConosco,
  onAbrirRelatarProblema,
}) {
  const [excluindo, setExcluindo] = useState(false);

  function confirmarExclusao() {
    Alert.alert(
      "Excluir conta?",
      "Todos os seus dados, tratamentos e avisos serão apagados para sempre. Essa ação não pode ser desfeita.",
      [
        { text: "Cancelar", style: "cancel" },
        {
          text: "Excluir",
          style: "destructive",
          onPress: excluir,
        },
      ]
    );
  }

  async function excluir() {
    setExcluindo(true);

    try {
      await excluirConta();

      // A tela é fechada pelo App ao sair da conta.
      onContaExcluida?.();
    } catch (e) {
      setExcluindo(false);

      Alert.alert(
        "Não foi possível excluir",
        e?.response?.data?.message ||
          "Verifique sua conexão e tente novamente."
      );
    }
  }

  return (
    <View style={styles.container}>

      {/* HEADER */}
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

        <Text style={styles.headerTitle}>
          Configurações
        </Text>

      </View>

      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >

        {/* GERAL */}
        <Text style={styles.sectionLabel}>
          GERAL
        </Text>

        <View style={styles.card}>
          <ItemMenu
            icon="notifications-outline"
            titulo="Notificações"
            subtitulo="Som, vibração e avisos do celular"
            onPress={abrirConfiguracoesDoCelular}
          />
        </View>

        {/* SEGURANÇA */}
        <Text style={styles.sectionLabel}>
          SEGURANÇA
        </Text>

        <View style={styles.card}>
          <ItemMenu
            icon="lock-closed-outline"
            titulo="Privacidade"
            subtitulo="Política e permissões"
            onPress={onAbrirPrivacidade}
          />
        </View>

        {/* SUPORTE */}
        <Text style={styles.sectionLabel}>
          SUPORTE
        </Text>

        <View style={styles.card}>

          <ItemMenu
            icon="information-circle-outline"
            titulo="Sobre o aplicativo"
            subtitulo="Versão 0.0.7"
            onPress={onAbrirSobre}
          />

          <Divisor />

          <ItemMenu
            icon="document-text-outline"
            titulo="Termos de uso"
            onPress={onAbrirTermos}
          />

          <Divisor />

          <ItemMenu
            icon="help-circle-outline"
            titulo="Perguntas frequentes"
            onPress={onAbrirPerguntas}
          />

          <Divisor />

          <ItemMenu
            icon="chatbubble-ellipses-outline"
            titulo="Fale conosco"
            onPress={onAbrirFaleConosco}
          />

          <Divisor />

          <ItemMenu
            icon="bug-outline"
            titulo="Relatar problema"
            onPress={onAbrirRelatarProblema}
          />

        </View>

        {/* EXCLUIR CONTA */}
        <TouchableOpacity
          style={[
            styles.botaoExcluir,
            excluindo && styles.botaoExcluirDesativado,
          ]}
          onPress={confirmarExclusao}
          disabled={excluindo}
          activeOpacity={0.7}
          accessibilityRole="button"
          accessibilityLabel="Excluir minha conta"
        >
          {excluindo ? (
            <ActivityIndicator color={colors.danger} />
          ) : (
            <>
              <Ionicons
                name="trash-outline"
                size={26}
                color={colors.danger}
              />

              <Text style={styles.botaoExcluirTexto}>
                Excluir minha conta
              </Text>
            </>
          )}
        </TouchableOpacity>

        <Text style={styles.avisoExcluir}>
          Apaga seus dados e tratamentos para sempre.
        </Text>

      </ScrollView>

    </View>
  );
}

/* ITEM DO MENU */

function ItemMenu({
  icon,
  titulo,
  subtitulo,
  onPress,
  custom,
}) {
  return (
    <TouchableOpacity
      style={styles.item}
      onPress={onPress}
      disabled={!onPress}
      activeOpacity={0.7}
      accessibilityRole={onPress ? "button" : undefined}
      accessibilityLabel={titulo}
    >

      <View style={styles.itemIconCircle}>
        <Ionicons
          name={icon}
          size={26}
          color={colors.primary}
        />
      </View>

      <View style={styles.itemConteudo}>

        <Text style={styles.itemTitulo}>
          {titulo}
        </Text>

        {subtitulo && (
          <Text style={styles.itemSubtitulo}>
            {subtitulo}
          </Text>
        )}

        {custom}

      </View>

      {onPress && (
        <Ionicons
          name="chevron-forward"
          size={26}
          color={colors.textSecondary}
        />
      )}

    </TouchableOpacity>
  );
}

/* DIVISOR */

function Divisor() {
  return (
    <View style={styles.divisor} />
  );
}

/* ESTILOS */

const styles = StyleSheet.create({

  botaoExcluir: {
    minHeight: 60,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: spacing.sm,
    marginTop: spacing["3xl"],
    backgroundColor: colors.card,
    borderWidth: 1.5,
    borderColor: colors.danger,
    borderRadius: radius.md,
    paddingHorizontal: spacing.md,
  },

  botaoExcluirDesativado: {
    opacity: 0.6,
  },

  botaoExcluirTexto: {
    fontSize: typography.size.lg,
    fontWeight: "700",
    color: colors.danger,
  },

  avisoExcluir: {
    fontSize: typography.size.sm,
    lineHeight: typography.size.sm + 6,
    color: colors.textSecondary,
    textAlign: "center",
    marginTop: spacing.sm,
  },

  container: {
    flex: 1,
    backgroundColor: colors.authBackground,
  },

  /* HEADER IGUAL AO DA AGENDA */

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

  sectionLabel: {
    fontSize: typography.size.sm,
    lineHeight: typography.size.sm + 5,
    fontWeight: "700",
    color: colors.textSecondary,

    marginTop: spacing.xl,
    marginBottom: spacing.sm,

    letterSpacing: 0.6,
  },

  card: {
    backgroundColor: colors.card,
    borderRadius: radius.lg,
    paddingHorizontal: spacing.lg,
    overflow: "hidden",
  },

  item: {
    minHeight: 80,

    flexDirection: "row",
    alignItems: "center",

    paddingVertical: spacing.md,
  },

  itemIconCircle: {
    width: 52,
    height: 52,

    borderRadius: 26,

    backgroundColor: colors.primaryLight,

    alignItems: "center",
    justifyContent: "center",

    marginRight: spacing.md,
  },

  itemConteudo: {
    flex: 1,
  },

  itemTitulo: {
    fontSize: typography.size.md,
    lineHeight: typography.size.md + 6,

    fontWeight: "600",

    color: colors.text,
  },

  itemSubtitulo: {
    fontSize: typography.size.sm,
    lineHeight: typography.size.sm + 5,

    color: colors.textSecondary,

    marginTop: spacing.xs,
  },

  divisor: {
    height: 1,
    backgroundColor: colors.border,
  },

});