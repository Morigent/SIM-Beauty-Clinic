import { Platform } from "react-native";

export const colors = {
  // surfaces
  cream: "#F6F1EB", // page + section background
  creamDeep: "#EFE5DD", // FAQ open item, subtle panels
  blush: "#E9D0C4", // image backdrops, arch cards, hero right block
  blushSoft: "#F1DFD6", // lighter blush (pricing card footer wash)
  white: "#FFFFFF", // testimonial / FAQ cards

  // brand
  tan: "#C4A67E", // hero side rail, primary CTA, featured plan button
  tanDark: "#B08F63", // CTA pressed / icon accent
  gold: "#C9A772", // bullet dots, check icons

  // ink
  ink: "#34342C", // card "hard shadow" borders, headings, sparkle icon
  inkSoft: "#2B2B27", // primary headline text
  body: "#6B645D", // paragraph text
  muted: "#9A928A", // captions, meta labels
  line: "#5C4B3B", // thin brown outlines / dividers
  danger: "#B3261E", // validation / error text
  transparent: "transparent",
};

export const fonts = {
  heading: Platform.select({
    ios: "Marcellus-Regular",
    android: "Marcellus-Regular",
    default: "serif",
  }),
  body: Platform.select({
    ios: "Jost-Regular",
    android: "Jost-Regular",
    default: "System",
  }),
  bodyMedium: Platform.select({
    ios: "Jost-Medium",
    android: "Jost-Medium",
    default: "System",
  }),
};

export const spacing = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 24,
  xxl: 32,
  section: 48,
};

export const radius = { sm: 4, md: 8, pill: 999, arch: 999, archSm: 110 };

export const fontSize = {
  caption: 12,
  small: 14,
  body: 15,
  base: 16,
  h3: 20,
  h2: 30,
  h1: 38,
  price: 32,
};

// RN can't do blur-less offset shadows on Android, so we fake it with a thicker bottom border.
export const hardShadowCard = {
  backgroundColor: colors.white,
  borderWidth: 1,
  borderColor: colors.ink,
  borderBottomWidth: 4,
  borderRadius: radius.md,
};
