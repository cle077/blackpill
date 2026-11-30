
import React, { useState, useEffect } from 'react';

import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  ScrollView,
  SafeAreaView,
  StatusBar,
  StyleSheet,
  Alert,
  Modal,
  Platform,
  ActivityIndicator,
} from 'react-native';

import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';

import DateTimePicker from '@react-native-community/datetimepicker';
import colors from '../../theme/colors';
import { headerStyles } from '../../theme/header';

// ======================================
// FUNÇÕES AUXILIARES
// ======================================

// Converte uma data do banco para Date
function converterData(data) {
  if (!data) return null;

  if (data instanceof Date) return data;

  const partes = String(data).split('T')[0].split('-');

  if (partes.length === 3) {
    const [ano, mes, dia] = partes.map(Number);

    return new Date(ano, mes - 1, dia);
  }

  return new Date(data);
}

// Formata data para exibição
function formatarData(data) {
  const dia = String(data.getDate()).padStart(2, '0');
  const mes = String(data.getMonth() + 1).padStart(2, '0');
  const ano = data.getFullYear();

  return `${dia}/${mes}/${ano}`;
}

// Formata data para o MySQL
function formatarDataBanco(data) {
  const dia = String(data.getDate()).padStart(2, '0');
  const mes = String(data.getMonth() + 1).padStart(2, '0');
  const ano = data.getFullYear();

  return `${ano}-${mes}-${dia}`;
}

// Formata os dias da semana
function formatarDias(dias) {
  if (!Array.isArray(dias)) {
    if (typeof dias === 'string') {
      dias = dias.split(',');
    } else {
      return '';
    }
  }

  if (
    dias.length === 7 ||
    dias.includes('Todos os dias')
  ) {
    return 'Todos os dias';
  }

  const nomes = {
    seg: 'Seg',
    ter: 'Ter',
    qua: 'Qua',
    qui: 'Qui',
    sex: 'Sex',
    sab: 'Sáb',
    dom: 'Dom',
  };

  return dias
    .map(dia => nomes[dia.toLowerCase()] || dia)
    .join(', ');
}

// ======================================
// TELA DE EDIÇÃO
// ======================================

export default function EditarTratamentoScreen({
  tratamento,
  medicamentos = [],

  onVoltar,
  onAdicionarMedicamento,
  onEditarMedicamento,

  onSalvarEdicao,
  onDeletarTratamento,
}) {

  // ======================================
  // DADOS DO TRATAMENTO
  // ======================================

  const [nomeTratamento, setNomeTratamento] = useState(
    tratamento?.nome_tratamento || ''
  );

  const [dataInicio, setDataInicio] = useState(
    () => converterData(tratamento?.data_inicio) || new Date()
  );

  const [dataFim, setDataFim] = useState(
    () => converterData(tratamento?.data_fim)
  );

  const [observacao, setObservacao] = useState(
    tratamento?.observacao || ''
  );

  // ======================================
  // CALENDÁRIO
  // ======================================

  const [calendarioAberto, setCalendarioAberto] = useState(false);

  const [dataTemporaria, setDataTemporaria] = useState(
    dataFim || dataInicio
  );

  // ======================================
  // CONTROLE DOS BOTÕES
  // ======================================

  const [salvando, setSalvando] = useState(false);
  const [deletando, setDeletando] = useState(false);

  // Atualiza os campos caso o tratamento
  // seja carregado posteriormente pela API.

  useEffect(() => {
    setNomeTratamento(tratamento?.nome_tratamento || '');

    setDataInicio(
      converterData(tratamento?.data_inicio) || new Date()
    );

    setDataFim(
      converterData(tratamento?.data_fim)
    );

    setObservacao(tratamento?.observacao || '');

  }, [
    tratamento?.id_tratamento,
    tratamento?.nome_tratamento,
    tratamento?.data_inicio,
    tratamento?.data_fim,
    tratamento?.observacao,
  ]);

  // ======================================
  // CALENDÁRIO
  // ======================================

  function abrirCalendario() {
    setDataTemporaria(dataFim || dataInicio);
    setCalendarioAberto(true);
  }

  // Android
  function selecionarDataAndroid(evento, data) {

    if (evento.type === 'set' && data) {
      setDataFim(data);
    }

    setCalendarioAberto(false);
  }

  // ======================================
  // SALVAR ALTERAÇÕES
  // ======================================

  async function handleSalvarEdicao() {

    if (!nomeTratamento.trim()) {
      Alert.alert(
        'Atenção',
        'Informe o nome do tratamento.'
      );

      return;
    }

    if (medicamentos.length === 0) {
      Alert.alert(
        'Atenção',
        'O tratamento precisa ter pelo menos um medicamento.'
      );

      return;
    }

    if (!onSalvarEdicao) {
      Alert.alert(
        'Erro',
        'A função de salvar não foi configurada.'
      );

      return;
    }

    setSalvando(true);

    try {

      const dados = {
        id_tratamento: tratamento.id_tratamento,

        nome_tratamento: nomeTratamento.trim(),

        data_inicio: formatarDataBanco(dataInicio),

        data_fim: dataFim
          ? formatarDataBanco(dataFim)
          : null,

        observacao: observacao.trim(),

        medicamentos,
      };

      await onSalvarEdicao(dados);

    } catch (error) {

      Alert.alert(
        'Erro',
        'Não foi possível salvar as alterações.'
      );

    } finally {
      setSalvando(false);
    }
  }

  // ======================================
  // DELETAR TRATAMENTO
  // ======================================

  function confirmarExclusao() {

    Alert.alert(
      'Deletar tratamento',

      'Tem certeza que deseja deletar este tratamento? Esta ação não poderá ser desfeita.',

      [
        {
          text: 'Cancelar',
          style: 'cancel',
        },

        {
          text: 'Deletar',
          style: 'destructive',

          onPress: async () => {

            if (!onDeletarTratamento) {
              Alert.alert(
                'Erro',
                'A função de exclusão não foi configurada.'
              );

              return;
            }

            setDeletando(true);

            try {

              await onDeletarTratamento(
                tratamento.id_tratamento
              );

            } catch (error) {

              Alert.alert(
                'Erro',
                'Não foi possível deletar o tratamento.'
              );

            } finally {
              setDeletando(false);
            }

          },
        },
      ]
    );
  }

  // ======================================
  // INTERFACE
  // ======================================

  return (
    <SafeAreaView style={styles.safeArea}>

      <StatusBar
        backgroundColor="#F5F5F5"
        barStyle="dark-content"
      />

      {/* CABEÇALHO */}

      <View style={styles.header}>

        <TouchableOpacity
          style={styles.botaoVoltar}
          onPress={onVoltar}
        >

          <Ionicons
            name="chevron-back"
            size={30}
            color={colors.text}
          />

        </TouchableOpacity>

        <Text style={styles.tituloHeader}>
          Editar tratamento
        </Text>


      </View>

      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.conteudo}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      >

        {/* NOME DO TRATAMENTO */}

        <View style={styles.grupo}>

          <Text style={styles.label}>
            Nome do tratamento
          </Text>

          <TextInput
            style={styles.input}
            placeholder="Escolha um nome para o tratamento"
            placeholderTextColor="#666666"
            value={nomeTratamento}
            onChangeText={setNomeTratamento}
            maxLength={100}
          />

        </View>

        {/* DATA DE INÍCIO */}

        <View style={styles.grupo}>

          <Text style={styles.label}>
            Data de início
          </Text>

          <View style={styles.dataInicioContainer}>

            <Text style={styles.dataTexto}>
              {formatarData(dataInicio)}
            </Text>

            <Text style={styles.dataFixa}>
              Data registrada
            </Text>

          </View>

        </View>

        {/* DATA FINAL */}

        <View style={styles.grupo}>

          <Text style={styles.label}>
            Data final
          </Text>

          <TouchableOpacity
            style={styles.inputData}
            onPress={abrirCalendario}
            activeOpacity={0.7}
          >

            <Text
              style={[
                styles.dataPlaceholder,
                dataFim && styles.dataTexto
              ]}
            >

              {dataFim
                ? formatarData(dataFim)
                : 'Selecionar data'}

            </Text>

            <Ionicons
              name="calendar-outline"
              size={26}
              color="#3F6B4F"
            />

          </TouchableOpacity>

        </View>

        {/* MEDICAMENTOS */}

        <View style={styles.grupo}>

          <View style={styles.tituloSecao}>

            <Text style={styles.label}>
              Medicamentos
            </Text>

            <View style={styles.contador}>

              <Text style={styles.contadorTexto}>
                {medicamentos.length}
              </Text>

            </View>

          </View>

          {/* LISTA */}

          {medicamentos.length > 0 ? (

            medicamentos.map((item) => {

              const horarios = Array.isArray(item.horarios)
                ? item.horarios
                : [];

              return (

                <TouchableOpacity
                  key={item.id || item.id_tratamento_remedio}
                  style={styles.cardMedicamento}
                  onPress={() => {
                    if (onEditarMedicamento) {
                      onEditarMedicamento(item);
                    }
                  }}
                  activeOpacity={0.75}
                  disabled={!onEditarMedicamento}
                >

                  <View style={styles.iconeMedicamento}>

                    <MaterialCommunityIcons
                      name="pill"
                      size={30}
                      color="#6FA47F"
                    />

                  </View>

                  <View style={styles.infoMedicamento}>

                    <Text style={styles.nomeMedicamento}>

                      {item.nome || item.nome_personalizado || 'Medicamento'}{' '}

                      {item.dosagem}

                      {item.quantidade
                        ? ` x${item.quantidade}`
                        : ''}

                    </Text>

                  <Text style={styles.detalhesMedicamento}>
                    {item.horarios.length > 0
                      ? `${item.horarios.join(' - ')} - ${formatarDias(item.diasSemana)}`
                      : 'Toque para definir horários'}
                  </Text>

                  </View>

                  {onEditarMedicamento && (

                    <Ionicons
                      name="chevron-forward"
                      size={22}
                      color="#666666"
                    />

                  )}

                </TouchableOpacity>

              );

            })

          ) : (

            <Text style={styles.listaVazia}>
              Nenhum medicamento adicionado.
            </Text>

          )}

          {/* ADICIONAR MEDICAMENTO */}

          <TouchableOpacity
            style={styles.botaoAdicionar}
            onPress={onAdicionarMedicamento}
            activeOpacity={0.7}
          >

            <Ionicons
              name="add"
              size={26}
              color="#3F6B4F"
            />

            <Text style={styles.textoAdicionar}>
              Adicionar medicamento
            </Text>

          </TouchableOpacity>

        </View>

        {/* OBSERVAÇÕES */}

        <View style={styles.grupo}>

          <View style={styles.tituloSecao}>

            <Text style={styles.label}>
              Observações
            </Text>

            <Text style={styles.opcional}>
              Opcional
            </Text>

          </View>

          <TextInput
            style={styles.inputObservacao}
            placeholder="Adicione informações sobre o tratamento..."
            placeholderTextColor="#666666"
            multiline
            textAlignVertical="top"
            value={observacao}
            onChangeText={setObservacao}
            maxLength={255}
          />

        </View>

        {/* BOTÃO SALVAR */}

        <View style={styles.acoes}>

          <TouchableOpacity
            style={[
              styles.botaoSalvar,
              (salvando || deletando) && styles.botaoDesabilitado
            ]}
            onPress={handleSalvarEdicao}
            disabled={salvando || deletando}
            activeOpacity={0.8}
          >

            {salvando ? (

              <ActivityIndicator color="#FFFFFF" />

            ) : (

              <Text style={styles.textoSalvar}>
                Salvar alterações
              </Text>

            )}

          </TouchableOpacity>

          {/* BOTÃO DELETAR */}

          <TouchableOpacity
            style={[
              styles.botaoDeletar,
              (salvando || deletando) && styles.botaoDesabilitado
            ]}
            onPress={confirmarExclusao}
            disabled={salvando || deletando}
            activeOpacity={0.8}
          >

            {deletando ? (

              <ActivityIndicator color="#C62828" />

            ) : (

              <Text style={styles.textoDeletar}>
                Deletar tratamento
              </Text>

            )}

          </TouchableOpacity>

        </View>

      </ScrollView>

      {/* CALENDÁRIO ANDROID */}

      {Platform.OS === 'android' && calendarioAberto && (

        <DateTimePicker
          value={dataTemporaria}
          mode="date"
          display="default"
          minimumDate={dataInicio}
          onChange={selecionarDataAndroid}
        />

      )}

    </SafeAreaView>
  );
}

// ======================================
// ESTILIZAÇÃO
// ======================================

const styles = StyleSheet.create({

  safeArea: {
    flex: 1,
    backgroundColor: '#F5F5F5',
  },

  header: {
    ...headerStyles.bar,
  },

  botaoVoltar: {
    ...headerStyles.back,
  },

  tituloHeader: {
    ...headerStyles.title,
  },


  scroll: {
    flex: 1,
  },

  conteudo: {
    paddingHorizontal: 22,
    paddingTop: 20,
    paddingBottom: 38,
  },

  grupo: {
    marginBottom: 16,
  },

  label: {
    fontSize: 16,
    fontWeight: '600',
    color: '#292929',
    marginBottom: 8,
  },

  input: {
    height: 52,
    backgroundColor: '#FAFAFA',
    borderWidth: 1.5,
    borderColor: '#BDBDBD',
    borderRadius: 12,
    paddingHorizontal: 15,
    fontSize: 16,
    color: '#333333',
  },

  dataInicioContainer: {
    height: 52,
    backgroundColor: '#E4EFE8',
    borderRadius: 8,
    paddingHorizontal: 15,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },

  dataTexto: {
    fontSize: 16,
    color: '#333333',
  },

  dataFixa: {
    fontSize: 14,
    fontWeight: '600',
    color: '#3F6B4F',
  },

  inputData: {
    height: 52,
    backgroundColor: '#FAFAFA',
    borderWidth: 1.5,
    borderColor: '#BDBDBD',
    borderRadius: 9,
    paddingHorizontal: 14,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },

  dataPlaceholder: {
    fontSize: 16,
    color: '#666666',
  },

  tituloSecao: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 8,
  },

  contador: {
    minWidth: 24,
    height: 24,
    paddingHorizontal: 6,
    backgroundColor: '#E4EFE8',
    borderRadius: 4,
    alignItems: 'center',
    justifyContent: 'center',
  },

  contadorTexto: {
    fontSize: 14,
    color: '#3F6B4F',
    fontWeight: '600',
  },

  cardMedicamento: {
    minHeight: 52,
    backgroundColor: '#FAFAFA',
    borderWidth: 1.5,
    borderColor: '#8A8A8A',
    borderRadius: 9,
    paddingHorizontal: 14,
    paddingVertical: 8,
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },

  iconeMedicamento: {
    width: 30,
    height: 44,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },

  infoMedicamento: {
    flex: 1,
  },

  nomeMedicamento: {
    fontSize: 14,
    fontWeight: '700',
    color: '#292929',
  },

  detalhesMedicamento: {
    fontSize: 14,
    color: '#666666',
    marginTop: 2,
  },

  listaVazia: {
    fontSize: 14,
    color: '#666666',
    paddingVertical: 18,
    textAlign: 'center',
  },

  botaoAdicionar: {
    height: 34,
    borderWidth: 1.5,
    borderColor: '#6FA47F',
    borderRadius: 9,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 9,
  },

  textoAdicionar: {
    fontSize: 14,
    fontWeight: '600',
    color: '#3F6B4F',
  },

  opcional: {
    fontSize: 14,
    color: '#666666',
  },

  inputObservacao: {
    height: 84,
    backgroundColor: '#FAFAFA',
    borderWidth: 1.5,
    borderColor: '#BDBDBD',
    borderRadius: 9,
    paddingHorizontal: 14,
    paddingTop: 14,
    fontSize: 14,
    color: '#333333',
  },

  // BOTÕES

  acoes: {
    marginTop: 12,
    gap: 12,
  },

  botaoSalvar: {
    height: 52,
    backgroundColor: '#6FA47F',
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
  },

  textoSalvar: {
    fontSize: 16,
    fontWeight: '700',
    color: '#FFFFFF',
  },

  botaoDeletar: {
    height: 38,
    backgroundColor: '#FAFAFA',
    borderWidth: 1.5,
    borderColor: '#C62828',
    borderRadius: 22,
    alignItems: 'center',
    justifyContent: 'center',
  },

  textoDeletar: {
    fontSize: 16,
    fontWeight: '600',
    color: '#C62828',
  },

  botaoDesabilitado: {
    opacity: 0.6,
  },

  // MODAL

  modalFundo: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.35)',
    justifyContent: 'flex-end',
  },

  modalConteudo: {
    backgroundColor: '#FFFFFF',
    borderTopLeftRadius: 18,
    borderTopRightRadius: 18,
    padding: 22,
    paddingBottom: 45,
  },

  modalAcoes: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 15,
  },

  modalCancelar: {
    color: '#666666',
    fontSize: 16,
  },

  modalConfirmar: {
    color: '#3F6B4F',
    fontSize: 16,
    fontWeight: '700',
  },

});
