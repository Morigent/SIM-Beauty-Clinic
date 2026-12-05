import { StyleSheet } from "react-native";
import { colors, fonts, fontSize, spacing } from "../../tokens";

export const webSectionHeadingStyles = StyleSheet.create({
  row: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: spacing.sm,
    paddingHorizontal: spacing.xl,
  },
  line: {
    flex: 1,
    height: 1,
    backgroundColor: colors.line,
  },
  title: {
    fontFamily: fonts.heading,
    fontSize: fontSize.h2,
    color: colors.inkSoft,
    textAlign: "center",
    paddingHorizontal: spacing.lg,
  },
  subtitle: {
    fontFamily: fonts.body,
    fontSize: fontSize.base,
    lineHeight: 22,
    color: colors.body,
    textAlign: "center",
    paddingHorizontal: spacing.xl,
    marginBottom: spacing.lg,
  },
});
