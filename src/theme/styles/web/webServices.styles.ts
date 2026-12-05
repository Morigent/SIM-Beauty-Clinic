import { StyleSheet } from "react-native";
import {
  colors,
  fonts,
  fontSize,
  hardShadowCard,
  radius,
  spacing,
} from "../../tokens";

export const webServicesStyles = StyleSheet.create({
  section: {
    paddingTop: spacing.section,
    paddingBottom: spacing.xxl,
  },
  loader: { marginVertical: spacing.lg },
  errorBox: {
    paddingHorizontal: spacing.xl,
    alignItems: "center",
    gap: spacing.sm,
  },
  errorText: {
    fontFamily: fonts.body,
    fontSize: fontSize.caption,
    color: colors.tanDark,
    textAlign: "center",
  },
  retryBtn: {
    paddingVertical: spacing.sm,
    paddingHorizontal: spacing.md,
    borderWidth: 1,
    borderColor: colors.ink,
    borderRadius: radius.sm,
    backgroundColor: colors.cream,
  },
  retryText: {
    fontFamily: fonts.bodyMedium,
    fontSize: fontSize.small,
    color: colors.inkSoft,
  },
  listContent: {
    paddingHorizontal: spacing.xl,
    paddingBottom: spacing.sm,
  },
  card: {
    ...hardShadowCard,
    marginRight: spacing.lg,
    padding: spacing.sm,
  },
  imageBox: {
    width: "100%",
    height: 190,
    borderRadius: radius.sm,
    backgroundColor: colors.blush,
    alignItems: "center",
    justifyContent: "center",
  },
  emoji: { fontSize: 56 },
  label: {
    fontFamily: fonts.heading,
    fontSize: fontSize.base,
    color: colors.inkSoft,
    textAlign: "center",
    paddingVertical: spacing.md,
    marginTop: spacing.sm,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: colors.line,
  },
});
