import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import colors from '../theme/colors';
import { headerStyles } from '../theme/header';

// Cabeçalho padrão de seção: seta de voltar à esquerda e título centralizado.
export default function ScreenHeader({ title, onBack }) {
  return (
    <View style={styles.header}>
      <TouchableOpacity
        style={styles.back}
        onPress={onBack}
        activeOpacity={0.7}
        accessibilityRole="button"
        accessibilityLabel="Voltar"
      >
        <Ionicons name="chevron-back" size={30} color={colors.text} />
      </TouchableOpacity>

      <Text style={styles.title}>{title}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  header: {
    ...headerStyles.bar,
  },

  back: {
    ...headerStyles.back,
  },

  title: {
    ...headerStyles.title,
  },
});
