import React from "react";
import {
  Text,
  TouchableOpacity,
  View,
  StyleSheet,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";

import colors from "../theme/colors";
import { headerStyles } from "../theme/header";

type Props = {
  title: string;
  onBack: () => void;
};

// Cabeçalho padrão de seção: seta de voltar à esquerda e título centralizado.
export default function PageHeader({
  title,
  onBack,
}: Props) {
  return (
    <View style={styles.header}>
      <TouchableOpacity
        onPress={onBack}
        activeOpacity={0.7}
        style={styles.back}
        accessibilityRole="button"
        accessibilityLabel="Voltar"
      >
        <Ionicons
          name="chevron-back"
          size={30}
          color={colors.text}
        />
      </TouchableOpacity>

      <Text style={styles.title}>
        {title}
      </Text>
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
