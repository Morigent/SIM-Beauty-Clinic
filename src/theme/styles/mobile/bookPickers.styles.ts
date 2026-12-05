import { StyleSheet } from "react-native";
import { colors, fonts, fontSize, radius, spacing } from "../../tokens";

export const pickersStyles = StyleSheet.create({
  segmentedWrap: {
    flexDirection: "row",
    padding: 4,
    borderRadius: radius.pill,
    backgroundColor: colors.creamDeep,
  },
  segment: {
    flex: 1,
    alignItems: "center",
    paddingVertical: spacing.sm + 2,
    borderRadius: radius.pill,
  },
  segmentActive: {
    backgroundColor: colors.white,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: "#D8CEC4",
  },
  segmentText: {
    fontFamily: fonts.body,
    fontSize: fontSize.small,
    color: colors.muted,
  },
  segmentTextActive: {
    fontFamily: fonts.bodyMedium,
    color: colors.inkSoft,
  },
  list: { gap: spacing.sm + 2 },
  doctorRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.md,
    padding: spacing.md,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: "#E2D8CE",
    backgroundColor: colors.white,
  },
  cardActive: {
    backgroundColor: "#FAF5EF",
    borderColor: colors.tanDark,
    borderWidth: 1.5,
  },
  doctorAvatar: {
    width: 52,
    height: 52,
    borderRadius: radius.pill,
    backgroundColor: colors.blushSoft,
  },
  doctorCopy: { flex: 1, gap: 2 },
  doctorName: {
    fontFamily: fonts.heading,
    fontSize: 18,
    color: colors.inkSoft,
  },
  doctorSpecialty: {
    fontFamily: fonts.body,
    fontSize: fontSize.caption,
    color: colors.body,
  },
  doctorCount: {
    fontFamily: fonts.bodyMedium,
    fontSize: 11,
    color: colors.tanDark,
    marginTop: 1,
  },
  treatmentCard: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.md,
    padding: spacing.md,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: "#E2D8CE",
    backgroundColor: colors.white,
  },
  treatmentIconBox: {
    width: 42,
    height: 42,
    borderRadius: 13,
    backgroundColor: colors.blushSoft,
    alignItems: "center",
    justifyContent: "center",
  },
  treatmentCopy: { flex: 1, gap: 2 },
  treatmentName: {
    fontFamily: fonts.heading,
    fontSize: 18,
    color: colors.inkSoft,
  },
  treatmentDesc: {
    fontFamily: fonts.body,
    fontSize: fontSize.caption,
    lineHeight: 17,
    color: colors.body,
  },
  treatmentMeta: {
    fontFamily: fonts.body,
    fontSize: 11,
    color: colors.muted,
    marginTop: 2,
  },
  treatmentRight: {
    alignItems: "flex-end",
    justifyContent: "space-between",
    gap: spacing.xs,
  },
  treatmentPrice: {
    fontFamily: fonts.bodyMedium,
    fontSize: fontSize.small,
    color: colors.inkSoft,
  },
  radio: {
    width: 22,
    height: 22,
    borderRadius: radius.pill,
    borderWidth: 1.5,
    borderColor: "#CFC4B8",
    alignItems: "center",
    justifyContent: "center",
  },
  radioActive: {
    backgroundColor: colors.tan,
    borderColor: colors.tanDark,
  },
});
