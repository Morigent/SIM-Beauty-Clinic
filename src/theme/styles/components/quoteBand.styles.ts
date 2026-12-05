import { StyleSheet } from "react-native";
import { colors, fonts, fontSize, spacing } from "../../tokens";

export const quoteBandStyles = StyleSheet.create({
  band: {
    paddingVertical: spacing.section,
    paddingHorizontal: spacing.xl,
    backgroundColor: colors.cream,
    alignItems: "center",
  },
  inner: {
    width: "100%",
    maxWidth: 720,
    alignItems: "center",
  },
  text: {
    fontFamily: fonts.heading,
    color: colors.inkSoft,
    textAlign: "center",
  },
  textDesktop: { fontSize: 30, lineHeight: 42 },
  textMobile: { fontSize: 22, lineHeight: 32 },
  author: {
    fontFamily: fonts.bodyMedium,
    fontSize: fontSize.small,
    color: colors.body,
    textAlign: "center",
    marginTop: spacing.lg,
  },
  action: {
    minHeight: 44,
    justifyContent: "center",
    marginTop: spacing.md,
    paddingHorizontal: spacing.sm,
  },
  actionPressed: { opacity: 0.6 },
  actionPending: { opacity: 0.4 },
  actionText: {
    fontFamily: fonts.bodyMedium,
    fontSize: fontSize.small,
    color: colors.ink,
    textDecorationLine: "underline",
  },
});
