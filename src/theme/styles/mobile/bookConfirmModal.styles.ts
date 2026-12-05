import { StyleSheet } from "react-native";
import { colors, fonts, fontSize, radius, spacing } from "../../tokens";

export const confirmBookingModalStyles = StyleSheet.create({
  overlay: {
    flex: 1,
    justifyContent: "center",
    padding: spacing.xl,
    backgroundColor: "rgba(52, 52, 44, 0.45)",
  },
  card: {
    gap: spacing.md,
    padding: spacing.xl,
    backgroundColor: colors.white,
    borderRadius: 22,
    borderWidth: 1,
    borderColor: "#D8CEC4",
  },
  title: {
    fontFamily: fonts.heading,
    fontSize: 22,
    color: colors.inkSoft,
  },
  row: { flexDirection: "row", gap: spacing.md },
  label: {
    width: 88,
    fontFamily: fonts.bodyMedium,
    fontSize: fontSize.small,
    color: colors.muted,
  },
  value: {
    flex: 1,
    fontFamily: fonts.body,
    fontSize: fontSize.small,
    color: colors.inkSoft,
  },
  hint: {
    fontFamily: fonts.body,
    fontSize: fontSize.small,
    color: colors.body,
  },
  actions: {
    flexDirection: "row",
    justifyContent: "flex-end",
    gap: spacing.sm,
    marginTop: spacing.xs,
  },
  cancelBtn: {
    paddingVertical: spacing.sm + 2,
    paddingHorizontal: spacing.lg,
    borderRadius: radius.pill,
    borderWidth: 1,
    borderColor: "#D8CEC4",
  },
  cancelText: {
    fontFamily: fonts.bodyMedium,
    fontSize: fontSize.small,
    color: colors.inkSoft,
  },
  acceptBtn: {
    paddingVertical: spacing.sm + 2,
    paddingHorizontal: spacing.lg,
    borderRadius: radius.pill,
    backgroundColor: colors.tan,
    borderWidth: 1,
    borderColor: colors.ink,
    borderBottomWidth: 3,
  },
  acceptText: {
    fontFamily: fonts.bodyMedium,
    fontSize: fontSize.small,
    color: colors.white,
  },
});
