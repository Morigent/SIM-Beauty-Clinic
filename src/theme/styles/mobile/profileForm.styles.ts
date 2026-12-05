import { StyleSheet } from "react-native";
import { colors, fonts, fontSize, radius, spacing } from "../../tokens";

export const profileFormFieldsStyles = StyleSheet.create({
  label: {
    fontFamily: fonts.bodyMedium,
    fontSize: fontSize.small,
    color: colors.inkSoft,
    marginBottom: spacing.xs,
  },
  input: {
    height: 48,
    paddingHorizontal: spacing.md,
    backgroundColor: colors.white,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: colors.line,
    borderRadius: 12,
    fontFamily: fonts.body,
    fontSize: fontSize.base,
    color: colors.inkSoft,
    marginBottom: spacing.md,
  },
  multilineInput: {
    height: 76,
    paddingTop: spacing.md,
    textAlignVertical: "top",
  },
  contactRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: spacing.sm,
    marginBottom: spacing.xs,
  },
  contactBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.xs,
    paddingVertical: spacing.xs,
    paddingHorizontal: spacing.md,
    backgroundColor: colors.creamDeep,
    borderWidth: 1,
    borderColor: colors.ink,
    borderRadius: radius.sm,
  },
  contactBtnText: {
    fontFamily: fonts.bodyMedium,
    fontSize: fontSize.caption,
    color: colors.inkSoft,
  },
  contactNotice: {
    fontFamily: fonts.body,
    fontSize: fontSize.caption,
    color: colors.tanDark,
    marginBottom: spacing.sm,
  },
});
