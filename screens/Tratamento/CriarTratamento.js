
import React, { useState } from 'react';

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

function formatarData(data) {
  const dia = String(data.getDate()).padStart(2, '0');
  const mes = String(data.getMonth() + 1).padStart(2, '0');
  const ano = data.getFullYear();

  return `${dia}/${mes}/${ano}`;
}

function formatarDataBanco(data) {
  const dia = String(data.getDate()).padStart(2, '0');
  const mes = String(data.getMonth() + 1).padStart(2, '0');
  const ano = data.getFullYear();

  return `${ano}-${mes}-${dia}`;
}

function formatarDias(dias) {
  if (!Array.isArray(dias)) return '';

  if (dias.length === 7 || dias.includes('Todos os dias')) {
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
// TELA
// ======================================

export default function CriarTratamentoScreen({
  medicamentos = [],
  onVoltar,
  onAddMedicamento,
  onEditarMedicamento,
  onCancelar,
  onCriarTratamento,
}) {

  // Dados do tratamento
  const [nomeTratamento, setNomeTratamento] = useState('');

  const [dataInicio] = useState(() => new Date());

  const [dataFim, setDataFim] = useState(null);

  const [observacao, setObservacao] = useState('');

  // Controle do calendário
  const [calendarioAberto, setCalendarioAberto] = useState(false);

  const [dataTemporaria, setDataTemporaria] = useState(
    dataFim || dataInicio
  );

  // Estado de salvamento
  const [salvando, setSalvando] = useState(false);

  // ======================================
  // CALENDÁRIO
  // ======================================

  function abrirCalendario() {
    setDataTemporaria(dataFim || dataInicio);
    setCalendarioAberto(true);
  }

  // Calendário Android
  function selecionarDataAndroid(evento, data) {
    if (evento.type === 'set' && data) {
      setDataFim(data);
    }

    setCalendarioAberto(false);
  }

  // ======================================
  // CRIAR TRATAMENTO
  // ======================================

  async function handleCriarTratamento() {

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
        'Adicione pelo menos um medicamento.'
      );

      return;
    }

    setSalvando(true);

    try {
      const dados = {
        nome_tratamento: nomeTratamento.trim(),

        data_inicio: formatarDataBanco(dataInicio),

        data_fim: dataFim
          ? formatarDataBanco(dataFim)
          : null,

        observacao: observacao.trim(),

        medicamentos,
      };

      await onCriarTratamento(dados);

    } catch (error) {
      Alert.alert(
        'Erro',
        'Não foi possível criar o tratamento.'
      );

    } finally {
      setSalvando(false);
    }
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
          Tratamento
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
              Hoje · fixa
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

          {/* LISTA DE MEDICAMENTOS */}

          {medicamentos.length > 0 ? (

            medicamentos.map((item) => (

              <TouchableOpacity
                key={item.id}
                style={styles.cardMedicamento}
                onPress={() => onEditarMedicamento && onEditarMedicamento(item)}
                activeOpacity={0.75}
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
                    {item.nome} {item.dosagem}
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

              </TouchableOpacity>

            ))

          ) : (

            <Text style={styles.listaVazia}>
              Nenhum medicamento adicionado.
            </Text>

          )}

          {/* ADICIONAR MEDICAMENTO */}

          <TouchableOpacity
            style={styles.botaoAdicionar}
            onPress={onAddMedicamento}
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

        {/* BOTÕES */}

        <View style={styles.acoes}>

          <TouchableOpacity
            style={styles.botaoCancelar}
            onPress={onCancelar}
            disabled={salvando}
          >

            <Text style={styles.textoCancelar}>
              Cancelar
            </Text>

          </TouchableOpacity>

          <TouchableOpacity
            style={[
              styles.botaoCriar,
              salvando && styles.botaoDesabilitado
            ]}
            onPress={handleCriarTratamento}
            disabled={salvando}
            activeOpacity={0.8}
          >

            {salvando ? (

              <ActivityIndicator color="#FFFFFF" />

            ) : (

              <Text style={styles.textoCriar}>
                Criar tratamento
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

  acoes: {
    marginTop: 12,
    gap: 10,
  },

  botaoCancelar: {
    height: 36,
    borderWidth: 1.5,
    borderColor: '#BDBDBD',
    borderRadius: 9,
    alignItems: 'center',
    justifyContent: 'center',
  },

  textoCancelar: {
    fontSize: 14,
    color: '#4A4A4A',
  },

  botaoCriar: {
    height: 38,
    backgroundColor: '#6FA47F',
    borderRadius: 22,
    alignItems: 'center',
    justifyContent: 'center',
  },

  textoCriar: {
    fontSize: 16,
    fontWeight: '700',
    color: '#FFFFFF',
  },

  botaoDesabilitado: {
    opacity: 0.7,
  },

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
