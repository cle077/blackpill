import colors from './colors';
import spacing from './spacing';
import typography from './typography';

// Cabeçalho padrão de todas as seções do aplicativo.
export const HEADER_HEIGHT = 84;
export const HEADER_BUTTON = 56;

export const headerStyles = {
  bar: {
    minHeight: HEADER_HEIGHT,
    backgroundColor: colors.authBackground,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: spacing.lg,
    borderBottomWidth: 1.5,
    borderBottomColor: colors.border,
  },
  title: {
    color: colors.text,
    fontSize: typography.size.xl,
    lineHeight: typography.size.xl + 8,
    fontWeight: '800',
    textAlign: 'center',
    paddingHorizontal: spacing.lg + HEADER_BUTTON,
  },
  back: {
    position: 'absolute',
    left: spacing.lg,
    width: HEADER_BUTTON,
    height: HEADER_BUTTON,
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 1,
  },
} as const;

export default headerStyles;
