const primary = '#6fa47f';
const primaryDark = '#3f6b4f';

export const colors = {
  // Verde padrão do aplicativo (o mesmo das telas de login e cadastro).
  primary,
  // Tom mais escuro do mesmo verde, usado em textos verdes sobre fundo claro (legibilidade).
  primaryDark,
  primaryLight: '#e4efe8',
  background: '#f5f5f5',
  card: '#ffffff',
  border: '#c9d3cc',
  text: '#1a1a1a',
  textSecondary: '#4d4d4d',
  placeholder: '#707070',
  danger: '#c62828',
  warning: '#f29b38',

  // Cartão "próximo remédio" e avisos: agora seguem o verde padrão.
  reminder: primary,
  reminderDark: primaryDark,
  reminderText: '#17232b',
  reminderDanger: '#c62828',
  switchTrack: '#c4c4c4',
  switchTrackActive: '#a9cdb5',

  // Telas de autenticação (mesmos nomes de antes, apontando para o verde padrão).
  authPrimary: primary,
  authBackground: '#f5f5f5',
  inputBackground: '#fafafa',
  inputText: '#1a1a1a',
  authText: '#000000',
  authMuted: '#4a4a4a',
  authNotice: '#dcebe1',
  authNoticeText: '#2f4f3b',
  onboardingPrimary: primary,
  onboardingLink: primaryDark,

  // Aliases semânticos para manter compatibilidade com telas existentes.
  surface: '#ffffff',
  bg: '#f5f5f5',
  textDark: '#1a1a1a',
};

export default colors;
