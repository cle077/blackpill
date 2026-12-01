import React from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
} from 'react-native';
import { Feather } from '@expo/vector-icons';
import colors from '../theme/colors';
import typography from '../theme/typography';
import { headerStyles } from '../theme/header';

// Cabeçalho da tela inicial: mesma barra das demais seções,
// com a marca centralizada e os atalhos nas laterais.
export default function AppHeader({
  onPressBell,
  onPressSettings,
}) {
  return (
    <View style={styles.header}>
      <TouchableOpacity
        style={[styles.actionButton, styles.left]}
        onPress={onPressBell}
        activeOpacity={0.7}
        accessibilityRole="button"
        accessibilityLabel="Notificações"
      >
        <Feather
          name="bell"
          size={28}
          color={colors.text}
        />
      </TouchableOpacity>

      <Text style={styles.brandName}>
        Alerta<Text style={styles.brandHighlight}>Med</Text>
      </Text>

      <TouchableOpacity
        style={[styles.actionButton, styles.right]}
        onPress={onPressSettings}
        activeOpacity={0.7}
        accessibilityRole="button"
        accessibilityLabel="Configurações"
      >
        <Feather
          name="settings"
          size={28}
          color={colors.text}
        />
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  header: {
    ...headerStyles.bar,
  },

  brandName: {
    ...headerStyles.title,
    fontSize: typography.size['2xl'],
    lineHeight: typography.size['2xl'] + 6,
  },

  brandHighlight: {
    color: colors.primaryDark,
  },

  actionButton: {
    ...headerStyles.back,
  },

  left: {
    left: 16,
  },

  right: {
    left: undefined,
    right: 16,
  },
});
