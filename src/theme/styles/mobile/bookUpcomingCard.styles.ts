import { StyleSheet } from "react-native";
import { colors, fonts, fontSize, radius, spacing } from "../../tokens";

export const upcomingBookingCardStyles = StyleSheet.create({
  card: {
    padding: spacing.lg,
    gap: spacing.sm,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: "#D8CEC4",
    backgroundColor: colors.white,
  },
  headerRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: spacing.sm,
  },
  title: {
    fontFamily: fonts.heading,
    fontSize: fontSize.h3,
    color: colors.inkSoft,
  },
  statusPill: {
    paddingVertical: spacing.xs,
    paddingHorizontal: spacing.md,
    borderRadius: radius.pill,
    backgroundColor: colors.blushSoft,
  },
  statusText: {
    fontFamily: fonts.bodyMedium,
    fontSize: 11,
    color: colors.tanDark,
    textTransform: "capitalize",
  },
  body: {
    fontFamily: fonts.bodyMedium,
    fontSize: fontSize.base,
    color: colors.inkSoft,
  },
  meta: {
    fontFamily: fonts.body,
    fontSize: fontSize.small,
    color: colors.body,
  },
  actions: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "flex-end",
    gap: spacing.sm,
    marginTop: spacing.xs,
  },
  pdfBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.xs,
    paddingVertical: spacing.xs + 3,
    paddingHorizontal: spacing.md,
    borderRadius: radius.pill,
    borderWidth: 1,
    borderColor: "#D8CEC4",
    backgroundColor: colors.cream,
  },
  pdfText: {
    fontFamily: fonts.bodyMedium,
    fontSize: fontSize.caption,
    color: colors.inkSoft,
  },
  cancelBtn: {
    paddingVertical: spacing.xs + 3,
    paddingHorizontal: spacing.md,
    borderRadius: radius.pill,
    borderWidth: 1,
    borderColor: "#E0D6CC",
  },
  cancelText: {
    fontFamily: fonts.bodyMedium,
    fontSize: fontSize.caption,
    color: colors.body,
  },
});
