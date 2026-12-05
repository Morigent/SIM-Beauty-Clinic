import { StyleSheet } from "react-native";
import { colors, fonts, fontSize, radius, spacing } from "../../tokens";

export const webHeroStyles = StyleSheet.create({
  hero: {
    backgroundColor: colors.cream,
    paddingTop: spacing.xl,
    paddingHorizontal: spacing.xl,
    paddingBottom: spacing.section,
    marginBottom: spacing.section,
  },
  heroWide: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.xl,
    paddingTop: spacing.section,
  },
  copy: { alignItems: "flex-start", maxWidth: 520 },
  copyWide: { flex: 1 },
  title: {
    fontFamily: fonts.heading,
    fontSize: 42,
    lineHeight: 46,
    color: colors.inkSoft,
    textAlign: "left",
    marginBottom: spacing.lg,
  },
  titleWide: { fontSize: 60, lineHeight: 64 },
  lead: {
    fontFamily: fonts.body,
    fontSize: 20,
    lineHeight: 30,
    color: colors.body,
    marginBottom: spacing.xl,
  },
  cta: {
    backgroundColor: colors.tan,
    borderRadius: radius.sm,
    paddingVertical: 14,
    paddingHorizontal: spacing.xl,
  },
  ctaPressed: { opacity: 0.85, transform: [{ scale: 0.98 }] },
  ctaText: {
    fontFamily: fonts.bodyMedium,
    fontSize: fontSize.base,
    color: colors.white,
  },
  proof: {
    fontFamily: fonts.body,
    fontSize: fontSize.caption,
    color: colors.muted,
    marginTop: spacing.md,
  },
  media: {
    width: "100%",
    aspectRatio: 1024 / 600,
    borderRadius: radius.md,
    backgroundColor: colors.blush,
    overflow: "hidden",
    marginTop: spacing.xxl,
  },
  mediaWide: { flex: 1.15, marginTop: 0 },
  image: { width: "100%", height: "100%" },
});
