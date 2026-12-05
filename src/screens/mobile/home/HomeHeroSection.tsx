import MaterialDesignIcons from "@react-native-vector-icons/material-design-icons";
import { Image } from "expo-image";
import { router } from "expo-router";
import { Pressable, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { homeMobileStyles as s } from "../../../theme/styles/mobile/homeMobile.styles";
import { colors, spacing } from "../../../theme/tokens";
import type {
  Appointment,
  Clinic,
  Doctor,
  Treatment,
} from "../../../utils/api/types";

function formatShortDate(iso: string): string {
  const d = new Date(iso);
  const day = d.toLocaleDateString(undefined, {
    weekday: "short",
    month: "short",
    day: "numeric",
  });
  const time = `${String(d.getHours()).padStart(2, "0")}:${String(
    d.getMinutes(),
  ).padStart(2, "0")}`;
  return `${day} · ${time}`;
}

export function HomeHeroSection({
  heroHeight,
  clinic,
  upcoming,
  upcomingDoctor,
  upcomingTreatment,
}: {
  heroHeight: number;
  clinic: Clinic | null;
  upcoming: Appointment | null;
  upcomingDoctor: Doctor | null | undefined;
  upcomingTreatment: Treatment | null | undefined;
}) {
  const insets = useSafeAreaInsets();

  return (
    <View
      style={[
        s.heroStage,
        { height: heroHeight, paddingTop: insets.top + spacing.sm },
      ]}
    >
      <View style={s.heroHeader}>
        <Text style={s.heroEyebrow}>
          {clinic?.cityLabel ?? "South Jakarta · Flagship"}
        </Text>
        <Text style={s.heroBrand}>LuxeDerm</Text>
      </View>

      <View style={s.heroVisualWrap}>
        <View style={s.heroAura} />
        <Image
          style={s.heroPortrait}
          contentFit="contain"
          contentPosition="bottom"
          priority="high"
          cachePolicy="memory-disk"
          transition={100}
          source={require("../../../../assets/images/home_hero.webp")}
        />
      </View>

      <View style={s.heroPanel}>
        {upcoming && upcomingDoctor && upcomingTreatment ? (
          <Pressable
            accessibilityRole="button"
            onPress={() => router.push("/user")}
            style={s.upcomingStrip}
          >
            <Text style={s.upcomingSummary} numberOfLines={1}>
              Next visit · {upcomingTreatment.name} ({formatShortDate(upcoming.startsAt)})
            </Text>
            <View style={s.upcomingBadge}>
              <Text style={s.upcomingBadgeText}>
                {upcoming.status.replace("_", " ")}
              </Text>
            </View>
          </Pressable>
        ) : (
          <Text style={s.heroKicker}>Bespoke Aesthetic Studio</Text>
        )}

        <Text style={s.heroTitle}>Healthy, glowing skin, on purpose.</Text>
        <Text style={s.heroLead}>
          Certified aesthetic specialists & tailored treatments crafted for
          skin you can trust.
        </Text>

        <View style={s.heroActionRow}>
          <Pressable
            accessibilityRole="button"
            onPress={() => router.push("/user")}
            style={({ pressed }) => [
              s.heroCtaBtn,
              pressed && s.heroCtaPressed,
            ]}
          >
            <Text style={s.heroCtaText}>Book Treatment</Text>
            <MaterialDesignIcons
              name="arrow-right"
              size={18}
              color={colors.white}
            />
          </Pressable>
        </View>
      </View>
    </View>
  );
}
