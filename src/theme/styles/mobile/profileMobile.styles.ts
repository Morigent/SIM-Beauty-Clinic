import { StyleSheet } from "react-native";
import { colors, fonts, fontSize, radius, spacing } from "../../tokens";

export const profileMobileStyles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.cream },
  loadingScreen: {
    flex: 1,
    backgroundColor: colors.cream,
    justifyContent: "center",
    alignItems: "center",
  },
  content: {
    padding: spacing.lg,
    paddingBottom: spacing.xxl,
    width: "100%",
    maxWidth: 560,
    alignSelf: "center",
  },
  title: {
    fontFamily: fonts.heading,
    fontSize: fontSize.h2,
    color: colors.inkSoft,
  },
  subtitle: {
    fontFamily: fonts.body,
    fontSize: fontSize.small,
    color: colors.body,
    marginBottom: spacing.lg,
  },
  primaryBtn: {
    alignItems: "center",
    backgroundColor: colors.tan,
    paddingVertical: 14,
    borderRadius: radius.pill,
    marginTop: spacing.sm,
  },
  primaryBtnPressed: { opacity: 0.85 },
  primaryBtnText: {
    fontFamily: fonts.bodyMedium,
    fontSize: fontSize.base,
    color: colors.white,
  },
  adminBtn: {
    marginTop: spacing.md,
    alignItems: "center",
    paddingVertical: 12,
    borderRadius: radius.pill,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: colors.line,
    backgroundColor: colors.creamDeep,
  },
  adminBtnText: {
    fontFamily: fonts.bodyMedium,
    fontSize: fontSize.small,
    color: colors.inkSoft,
  },
  recordsBtn: {
    marginTop: spacing.md,
    alignItems: "center",
    paddingVertical: 12,
    borderRadius: radius.pill,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: colors.line,
    backgroundColor: colors.white,
  },
  recordsBtnText: {
    fontFamily: fonts.bodyMedium,
    fontSize: fontSize.small,
    color: colors.inkSoft,
  },
  signOutRow: { alignItems: "center", marginTop: spacing.lg },
  signOutText: {
    fontFamily: fonts.body,
    fontSize: fontSize.small,
    color: colors.body,
    textDecorationLine: "underline",
  },
});
