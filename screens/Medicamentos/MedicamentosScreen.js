import React from 'react';

import {
  View,
  Text,
  StyleSheet,
  ScrollView,
} from 'react-native';

import colors from '../../theme/colors';
import spacing from '../../theme/spacing';
import typography from '../../theme/typography';

import EmptyState from '../../components/EmptyState';
import { headerStyles } from '../../theme/header';

export default function MedicamentosScreen({
  onCriarTratamento,
}) {
  const tratamentos = [];

  return (
    <View style={styles.screen}>

      {/* CABEÇALHO */}

      <View style={styles.header}>
        <Text style={styles.headerTitle}>
          Medicamentos
        </Text>
      </View>

      {/* CONTEÚDO */}

      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        {tratamentos.length === 0 && (
          <EmptyState
            image={require('../../assets/empty-medications.png')}
            text="Nenhum tratamento adicionado"
            buttonLabel="Adicionar tratamento"
            onPress={onCriarTratamento}
          />
        )}
      </ScrollView>

    </View>
  );
}

const styles = StyleSheet.create({

  screen: {
    flex: 1,
    backgroundColor: colors.background,
  },

  /* CABEÇALHO PADRONIZADO */

  header: {
    ...headerStyles.bar,
  },

  headerTitle: {
    ...headerStyles.title,
  },

  /* CONTEÚDO */

  scroll: {
    flex: 1,
  },

  content: {
    paddingHorizontal:
      spacing.xl,

    paddingTop:
      spacing.xl,

    paddingBottom:
      spacing['4xl'],
  },

});