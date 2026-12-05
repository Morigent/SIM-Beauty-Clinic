import { Image } from "expo-image";
import { Pressable, Text, View } from "react-native";
import { formatClinicHours } from "../../../utils/api/formatters";
import type { Clinic } from "../../../utils/api/types";
import { webHeroStyles as s } from "../../../theme/styles/web/webHero.styles";

export function WebHeroSection({
  clinic,
  dataLoading,
  isWideHero,
  onLayoutY,
  onBook,
}: {
  clinic: Clinic | null;
  dataLoading: boolean;
  isWideHero: boolean;
  onLayoutY: (y: number) => void;
  onBook: () => void;
}) {
  return (
    <View
      style={[s.hero, isWideHero && s.heroWide]}
      onLayout={(e) => onLayoutY(e.nativeEvent.layout.y)}
    >
      <View style={[s.copy, isWideHero && s.copyWide]}>
        <Text
          accessibilityRole="header"
          style={[s.title, isWideHero && s.titleWide]}
        >
          Healthy, glowing skin, on purpose.
        </Text>
        <Text style={s.lead}>
          {clinic
            ? `LuxeDerm is a premium aesthetic clinic in ${clinic.cityLabel} — certified specialists and advanced treatments for skin you can see.`
            : "LuxeDerm is a premium aesthetic clinic — certified specialists and advanced treatments for skin you can see."}
        </Text>
        <Pressable
          accessibilityRole="button"
          onPress={onBook}
          style={({ pressed }) => [s.cta, pressed && s.ctaPressed]}
        >
          <Text style={s.ctaText}>Book a Consultation</Text>
        </Pressable>
        <Text style={s.proof}>
          {clinic
            ? `${clinic.cityLabel} · ${formatClinicHours(clinic.openingHours)}`
            : dataLoading
              ? "Loading clinic details…"
              : "By appointment"}
        </Text>
      </View>
      <View style={[s.media, isWideHero && s.mediaWide]}>
        <Image
          style={s.image}
          contentFit="cover"
          source={require("../../../../assets/images/home_hero.webp")}
        />
      </View>
    </View>
  );
}
