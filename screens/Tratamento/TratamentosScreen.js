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
            size={18}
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
            color="#44985A"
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
                size={26}
                color="#479C61"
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
                size={18}
                color="#999999"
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
    height: 75,

    backgroundColor:
      colors.authBackground,

    justifyContent:
      'center',

    alignItems:
      'center',

    borderBottomWidth: 1,

    borderBottomColor:
      colors.border,

    paddingHorizontal:
      spacing.lg,

    shadowColor:
      colors.text,

    shadowOpacity:
      0.08,

    shadowRadius:
      5,

    shadowOffset: {
      width: 0,
      height: 2,
    },

    elevation: 2,
  },

  headerTitle: {
    color:
      colors.text,

    fontSize:
      typography.size.xl,

    lineHeight:
      typography.size.xl + 8,

    fontWeight:
      '800',

    textAlign:
      'center',
  },

  /* BOTÃO NOVO */

  botaoNovo: {
    position: 'absolute',

    right: spacing.lg,

    top: 0,

    bottom: 0,

    flexDirection: 'row',

    alignItems: 'center',

    justifyContent: 'center',

    backgroundColor: '#44985A',

    borderRadius: 18,

    paddingHorizontal: 12,

    height: 30,

    alignSelf: 'center',

    gap: 2,
  },

  textoNovo: {
    color: '#FFFFFF',

    fontSize: 11,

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

    borderWidth: 1,

    borderColor: '#D0D0D0',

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
    fontSize: 12,

    fontWeight: '700',

    color: '#292929',
  },

  detalhe: {
    fontSize: 9,

    color: '#666666',

    marginTop: 2,
  },

  direita: {
    alignItems: 'flex-end',

    gap: 4,

    marginLeft: 6,
  },

  status: {
    fontSize: 9,

    fontWeight: '700',

    color: '#438653',
  },

  statusInativo: {
    color: '#888888',
  },

});