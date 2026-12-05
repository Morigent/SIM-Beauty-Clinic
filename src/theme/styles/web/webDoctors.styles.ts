import { StyleSheet } from "react-native";
import {
  colors,
  fonts,
  fontSize,
  hardShadowCard,
  radius,
  spacing,
} from "../../tokens";

export const webDoctorsStyles = StyleSheet.create({
  section: {
    paddingTop: spacing.section,
    paddingBottom: spacing.xxl,
    marginTop: spacing.section,
  },
  listContent: {
    paddingHorizontal: spacing.xl,
    paddingBottom: spacing.sm,
  },
  cardSlot: { marginRight: spacing.lg },
  card: {
    ...hardShadowCard,
    width: "100%",
    padding: spacing.sm,
  },
  cardPressed: { opacity: 0.85, transform: [{ scale: 0.96 }] },
  photo: {
    width: "100%",
    height: 190,
    borderRadius: radius.md,
    backgroundColor: colors.blush,
  },
  name: {
    fontFamily: fonts.heading,
    fontSize: fontSize.base,
    color: colors.inkSoft,
    textAlign: "center",
    paddingTop: spacing.md,
  },
  specialty: {
    fontFamily: fonts.body,
    fontSize: fontSize.caption,
    color: colors.muted,
    textAlign: "center",
    paddingTop: 2,
    paddingBottom: spacing.sm,
  },
});
