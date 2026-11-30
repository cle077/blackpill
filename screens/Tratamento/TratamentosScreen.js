import React from 'react';

import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  RefreshControl,
  ActivityIndicator,
  TouchableOpacity,
} from 'react-native';

import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';

import colors from '../../theme/colors';
import spacing from '../../theme/spacing';
import typography from '../../theme/typography';

import EmptyState from '../../components/EmptyState';
import { headerStyles, HEADER_HEIGHT } from '../../theme/header';

// Formata a data para DD/MM/AAAA
function formatarData(iso) {
  if (!iso) return '';

  const [a, m, d] = iso.split('-');

  return `${d}/${m}/${a}`;
}

// Retorna o período do tratamento
function periodo(t) {
  return t.data_fim
    ? `${formatarData(t.data_inicio)} até ${formatarData(t.data_fim)}`
    : `Desde ${formatarData(t.data_inicio)} · uso contínuo`;
}

// Status dos tratamentos
const ROTULO_STATUS = {
  ativo: 'Ativo',
  concluido: 'Concluído',
  cancelado: 'Cancelado',
}; 

export default function TratamentosScreen({
  tratamentos = [],
  carregando = false,
  onAtualizar,
  onNovoTratamento,
  onAbrirTratamento,
}) {
  return (
    <View style={styles.screen}>

      {/* CABEÇALHO */}

      <View style={styles.header}>

        <Text style={styles.headerTitle}>
          Meus tratamentos
        </Text>

        <TouchableOpacity
          style={styles.botaoNovo}
          onPress={onNovoTratamento}
          activeOpacity={0.8}
        >
          <Ionicons
            name="add"
            size={22}
            color="#FFFFFF"
          />

          <Text style={styles.textoNovo}>
            Novo
          </Text>
        </TouchableOpacity>

      </View>

      {/* CONTEÚDO */}

      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={carregando}
            onRefresh={onAtualizar}
          />
        }
      >

        {/* CARREGAMENTO */}

        {carregando && tratamentos.length === 0 && (
          <ActivityIndicator
            style={styles.loading}
            color="#6FA47F"
          />
        )}

        {/* ESTADO VAZIO */}

        {!carregando && tratamentos.length === 0 && (
          <EmptyState
            image={require('../../assets/empty-medications.png')}
            text="Nenhum tratamento adicionado"
            buttonLabel="Adicionar tratamento"
            onPress={onNovoTratamento}
          />
        )}

        {/* LISTAGEM DE TRATAMENTOS */}

        {tratamentos.map((t) => (

          <TouchableOpacity
            key={t.id_tratamento}
            style={styles.card}
            onPress={() => onAbrirTratamento(t)}
            activeOpacity={0.75}
          >

            {/* ÍCONE */}

            <View style={styles.icone}>
              <MaterialCommunityIcons
                name="pill"
                size={30}
                color="#6FA47F"
              />
            </View>

            {/* INFORMAÇÕES */}

            <View style={styles.info}>

              <Text
                style={styles.nome}
                numberOfLines={1}
              >
                {t.nome_tratamento}
              </Text>

              <Text style={styles.detalhe}>
                {periodo(t)}
              </Text>

              <Text
                style={styles.detalhe}
                numberOfLines={1}
              >
                {!t.medicamentos || t.medicamentos.length === 0
                  ? 'Sem medicamentos'
                  : t.medicamentos.map((m) => m.nome).join(', ')}
              </Text>

            </View>

            {/* STATUS E SETA */}

            <View style={styles.direita}>

              <Text
                style={[
                  styles.status,
                  t.status !== 'ativo' && styles.statusInativo,
                ]}
              >
                {ROTULO_STATUS[t.status] || t.status}
              </Text>

              <Ionicons
                name="chevron-forward"
                size={22}
                color="#666666"
              />

            </View>

          </TouchableOpacity>

        ))}

      </ScrollView>

    </View>
  );
}

const styles = StyleSheet.create({

  /* TELA */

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
    // reserva espaço para o botão "Novo" à direita
    paddingHorizontal: 112,
  },

  /* BOTÃO NOVO */

  botaoNovo: {
    position: 'absolute',
    right: spacing.lg,
    // centralizado na vertical dentro do cabeçalho (antes ficava colado no topo)
    top: (HEADER_HEIGHT - 48) / 2,
    height: 48,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.primary,
    borderRadius: 24,
    paddingHorizontal: 16,
    gap: 4,
  },

  textoNovo: {
    color: '#FFFFFF',

    fontSize: 16,

    fontWeight: '700',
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

  loading: {
    marginTop: 30,
  },

  /* CARDS DOS TRATAMENTOS */

  card: {
    minHeight: 60,

    backgroundColor: '#FAFAFA',

    borderWidth: 1.5,

    borderColor: '#BDBDBD',

    borderRadius: 10,

    padding: 10,

    flexDirection: 'row',

    alignItems: 'center',

    marginBottom: 10,
  },

  icone: {
    width: 34,

    alignItems: 'center',

    marginRight: 8,
  },

  info: {
    flex: 1,
  },

  nome: {
    fontSize: 16,

    fontWeight: '700',

    color: '#292929',
  },

  detalhe: {
    fontSize: 14,

    color: '#666666',

    marginTop: 2,
  },

  direita: {
    alignItems: 'flex-end',

    gap: 4,

    marginLeft: 6,
  },

  status: {
    fontSize: 14,

    fontWeight: '700',

    color: '#3F6B4F',
  },

  statusInativo: {
    color: '#666666',
  },

});