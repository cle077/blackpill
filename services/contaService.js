import AsyncStorage from '@react-native-async-storage/async-storage';
import api from './api';

// Rota do servidor que apaga a conta do usuário logado (deletarConta, no
// authController). As demais rotas de autenticação ficam em /api/auth.
const ROTA_EXCLUIR_CONTA = '/api/auth/delete-account';

export async function excluirConta() {
  await api.delete(ROTA_EXCLUIR_CONTA);

  // Limpa os dados guardados no aparelho depois que o servidor confirmou.
  await AsyncStorage.multiRemove([
    '@blackpill:token',
    '@blackpill:user',
  ]);
}
