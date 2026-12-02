import colors from './colors';

// Visual "chapado": sem sombras difusas. A separação vem de borda firme.
export const shadows = {
  subtle: {
    borderWidth: 1.5,
    borderColor: colors.border,
  },
} as const;

export default shadows;
