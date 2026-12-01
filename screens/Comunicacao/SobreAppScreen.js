import React from "react";

import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  Image,
} from "react-native";

import { Ionicons } from "@expo/vector-icons";

import colors from "../../theme/colors";
import spacing from "../../theme/spacing";
import typography from "../../theme/typography";
import radius from "../../theme/radius";

import AccordionItem from "../../components/AccordionItem";
import { headerStyles } from '../../theme/header';

export default function SobreAppScreen({
  onVoltar,
}) {
  return (
    <View style={styles.container}>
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
          Sobre o aplicativo
        </Text>
      </View>

      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.cardTopo}>
          <View style={styles.logoCircle}>
            <Image
              source={require("../../assets/logo.png")}
              style={styles.logo}
              resizeMode="contain"
            />
          </View>

          <View style={styles.textContainer}>
            <Text style={styles.nomeApp}>
              AlertaMed
            </Text>
            <Text style={styles.slogan}>
              Cuidado que te acompanha.
            </Text>
            <Text style={styles.descricaoTopo}>
              O AlertaMed foi criado para ajudar você a organizar seus
              tratamentos e cuidar da sua saúde com mais segurança e
              tranquilidade.
            </Text>
          </View>
        </View>

        <AccordionItem
          icon="phone-portrait-outline"
          titulo="O que é o AlertaMed?"
          texto="O AlertaMed é um aplicativo desenvolvido para facilitar o acesso a informações sobre medicamentos e ajudar no gerenciamento de tratamentos. Nosso objetivo é tornar os cuidados com a saúde mais simples e acessíveis, permitindo que você consulte informações importantes sobre seus medicamentos e organize sua rotina de cuidados."
        />

        <AccordionItem
          icon="shield-checkmark-outline"
          titulo="Nosso Compromisso"
          texto="Nosso compromisso é oferecer uma ferramenta prática e acessível para auxiliar você no cuidado com a sua saúde. Buscamos apresentar informações sobre medicamentos de maneira clara e facilitar a organização dos tratamentos, contribuindo para uma rotina mais segura e organizada. O aplicativo é uma ferramenta de apoio e não substitui as orientações de médicos ou outros profissionais de saúde."
        />

        <AccordionItem
          icon="heart-outline"
          titulo="Principais Recursos"
          texto="O AlertaMed oferece recursos para facilitar o acompanhamento dos seus tratamentos, como consulta rápida de informações sobre medicamentos, cadastro e gerenciamento de tratamentos, organização de medicamentos em um calendário e configuração de lembretes para os horários de cada dose. Tudo isso em um só lugar, para ajudar você a manter sua rotina de cuidados mais organizada."
        />

        <AccordionItem
          icon="lock-closed-outline"
          titulo="Privacidade e Segurança"
          texto="A privacidade e a segurança das suas informações são importantes para nós. Os dados cadastrados no aplicativo são utilizados para disponibilizar suas funcionalidades, como o gerenciamento de tratamentos e medicamentos. Recomendamos que você mantenha seus dados de acesso protegidos e não compartilhe sua senha com outras pessoas."
        />

        <AccordionItem
          icon="help-circle-outline"
          titulo="Precisa de Ajuda?"
          texto="Se você tiver dúvidas sobre como utilizar o AlertaMed ou encontrar dificuldades durante a navegação, poderá consultar a seção Ajuda e Suporte do aplicativo. Nossa intenção é tornar sua experiência simples e facilitar o acesso aos recursos disponíveis."
        />

        <View style={styles.card}>
          <View style={styles.header2}>
            <View style={styles.iconCircle}>
              <Ionicons
                name="mail-outline"
                size={26}
                color={colors.primary}
              />
            </View>

            <View style={styles.textContainer}>
              <Text style={styles.titulo}>
                Fale com o Suporte
              </Text>

              <Text style={styles.texto}>
                Entre em contato com a equipe do AlertaMed pela seção
                Ajuda e Suporte no aplicativo.
              </Text>
            </View>

            <Ionicons
              name="chevron-forward"
              size={22}
              color={colors.textSecondary}
            />
          </View>
        </View>

        <Text style={styles.rodape}>
          Versão 1.0 • Última atualização: Junho/2026
        </Text>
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

  cardTopo: {
    flexDirection: "row",
    backgroundColor: colors.card,
    borderRadius: radius.lg,
    padding: spacing.lg,
    marginBottom: spacing.md,
  },

  logoCircle: {
    width: 52,
    height: 52,
    borderRadius: radius.md,
    backgroundColor: colors.card,
    alignItems: "center",
    justifyContent: "center",
    marginRight: spacing.md,
  },

  logo: {
    width: 90,
    height: 90,
  },

  textContainer: {
    flex: 1,
  },

  nomeApp: {
    fontSize: typography.size.lg,
    fontWeight: "700",
    color: colors.text,
  },

  slogan: {
    fontSize: typography.size.sm,
    color: colors.textSecondary,
    marginBottom: spacing.sm,
  },

  descricaoTopo: {
    fontSize: typography.size.sm,
    color: colors.textSecondary,
    lineHeight: 18,
  },

  card: {
    backgroundColor: colors.card,
    borderRadius: radius.lg,
    padding: spacing.lg,
  },

  header2: {
    flexDirection: "row",
    alignItems: "flex-start",
  },

  iconCircle: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: colors.primaryLight,
    alignItems: "center",
    justifyContent: "center",
    marginRight: spacing.md,
  },

  titulo: {
    fontSize: typography.size.md,
    fontWeight: "700",
    color: colors.primaryDark,
  },

  texto: {
    fontSize: typography.size.sm,
    color: colors.textSecondary,
    marginTop: spacing.xs,
    lineHeight: 19,
  },

  rodape: {
    textAlign: "center",
    color: colors.textSecondary,
    fontSize: typography.size.xs,
    marginTop: spacing.xl,
  },
});