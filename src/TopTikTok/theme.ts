import { loadFont } from "@remotion/fonts";
import { staticFile } from "remotion";

// Fonts are bundled in public/fonts so renders work without network access.
export const fontFamily = "Poppins";
for (const weight of ["500", "800"]) {
  loadFont({ family: fontFamily, url: staticFile(`fonts/poppins-latin-${weight}-normal.woff2`), weight });
}

export const colors = {
  bg: "#0b0b12",
  cyan: "#25F4EE",
  pink: "#FE2C55",
  white: "#ffffff",
  muted: "#a6a6b8",
  card: "#1a1a26",
};

export const sceneStyle = {
  backgroundColor: colors.bg,
  justifyContent: "center",
  alignItems: "center",
  fontFamily,
  color: colors.white,
  padding: "120px 90px",
} as const;
