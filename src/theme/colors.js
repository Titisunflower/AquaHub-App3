// src/theme/colors.js
//
// AquaHub brand palette — matches the product's own Figma design.
// Flat, minimal, dark UI. Do not introduce gradients/glassmorphism here.

export const fonts = {
  regular: "Manrope_400Regular",
  medium: "Manrope_500Medium",
  semibold: "Manrope_600SemiBold",
  bold: "Manrope_700Bold",
  extrabold: "Manrope_800ExtraBold",
};

export const colors = {
  // Brand
  navy: "#07203C",
  mint: "#00DBA6",
  blue: "#0152A8",
  slate: "#7D91A9",
  white: "#FFFFFF",

  // Surfaces (dark theme throughout)
  background: "#07203C",
  surface: "#0D2B4C",
  surfaceAlt: "#123A63",
  surfaceLight: "#16436F",

  // Text
  text: "#FFFFFF",
  muted: "#7D91A9",
  mutedLight: "#5C7089",

  // Accents / semantics
  primary: "#00DBA6",
  primaryDark: "#00B78A",
  secondary: "#0152A8",
  border: "rgba(125,145,169,0.28)",
  borderStrong: "rgba(125,145,169,0.5)",

  danger: "#FF6B7D",
  dangerSoft: "rgba(255,107,125,0.14)",
  success: "#00DBA6",
  successSoft: "rgba(0,219,166,0.14)",

  statusPending: "#7D91A9",
  statusInProgress: "#3D8BFF",
  statusResolved: "#00DBA6",
};

export const shadow = {
  soft: {
    shadowColor: "#000814",
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.18,
    shadowRadius: 14,
    elevation: 3,
  },
  medium: {
    shadowColor: "#000814",
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.28,
    shadowRadius: 20,
    elevation: 8,
  },
  glow: {
    shadowColor: "#00DBA6",
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.3,
    shadowRadius: 16,
    elevation: 8,
  },
};

export const radius = { xs: 8, sm: 12, md: 16, lg: 22, xl: 28, xxl: 36, pill: 999 };
export const spacing = { xs: 4, sm: 8, md: 16, lg: 24, xl: 32, xxl: 44 };

export const type = {
  display: { fontFamily: fonts.extrabold, fontSize: 30, letterSpacing: 0.1 },
  title: { fontFamily: fonts.extrabold, fontSize: 22, letterSpacing: 0.1 },
  subtitle: { fontFamily: fonts.bold, fontSize: 16 },
  body: { fontFamily: fonts.medium, fontSize: 14.5, lineHeight: 21 },
  bodyRegular: { fontFamily: fonts.regular, fontSize: 14.5, lineHeight: 21 },
  caption: { fontFamily: fonts.semibold, fontSize: 12.5 },
};
