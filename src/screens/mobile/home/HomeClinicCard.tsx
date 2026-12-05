import MaterialDesignIcons from "@react-native-vector-icons/material-design-icons";
import type * as Location from "expo-location";
import { Pressable, Text, View } from "react-native";
import { homeClinicCardStyles as s } from "../../../theme/styles/mobile/homeClinicCard.styles";
import { colors } from "../../../theme/tokens";
import { formatClinicHours } from "../../../utils/api/formatters";
import type { Clinic, NearestClinic } from "../../../utils/api/types";

interface HomeClinicCardProps {
  clinic: Clinic | null;
  loading: boolean;
  nearestClinic: NearestClinic | null;
  location: Location.LocationObject | null;
  locating: boolean;
  locationError: string | null;
  onCheckDistance: () => void;
  onOpenMaps: () => void;
}

export function HomeClinicCard({
  clinic,
  loading,
  nearestClinic,
  location,
  locating,
  locationError,
  onCheckDistance,
  onOpenMaps,
}: HomeClinicCardProps) {
  return (
    <View style={s.sectionWrap}>
      <View style={s.sectionHeader}>
        <Text style={s.eyebrow}>Visit Us</Text>
        <Text style={s.sectionTitle}>Our Clinic</Text>
      </View>

      <View style={s.card}>
        <View style={s.topRow}>
          <View style={s.clinicIdentity}>
            <View style={s.studioTag}>
              <View style={s.studioDot} />
              <Text style={s.studioLabel}>Open for consultations</Text>
            </View>
            <Text style={s.clinicName} numberOfLines={1}>
              {clinic?.name ??
                (loading ? "Loading clinic…" : "LuxeDerm Clinic")}
            </Text>
          </View>

          <View style={s.distancePill}>
            <Text style={s.distanceText}>
              {nearestClinic
                ? `${nearestClinic.distanceKm.toFixed(1)} km`
                : clinic?.cityLabel ?? "Jakarta"}
            </Text>
          </View>
        </View>

        <Text style={s.address}>
          {clinic?.address ??
            (loading ? "Fetching clinic details…" : "Address unavailable")}
        </Text>

        {clinic ? (
          <View style={s.metaList}>
            <View style={s.metaRow}>
              <MaterialDesignIcons
                name="clock-outline"
                size={15}
                color={colors.tanDark}
              />
              <Text style={s.metaText}>
                {formatClinicHours(clinic.openingHours)}
              </Text>
            </View>
            {clinic.phone ? (
              <View style={s.metaRow}>
                <MaterialDesignIcons
                  name="phone-outline"
                  size={15}
                  color={colors.tanDark}
                />
                <Text style={s.metaText}>{clinic.phone}</Text>
              </View>
            ) : null}
          </View>
        ) : null}

        {location ? (
          <View style={s.telemetryBanner}>
            <MaterialDesignIcons
              name="crosshairs-gps"
              size={15}
              color={colors.tanDark}
            />
            <Text style={s.telemetryText}>
              {nearestClinic
                ? `${nearestClinic.distanceKm.toFixed(2)} km away from your device`
                : "GPS coordinates ready"}
              {location.coords.accuracy !== null
                ? ` · ±${location.coords.accuracy.toFixed(0)} m`
                : ""}
            </Text>
          </View>
        ) : null}

        {locationError ? <Text style={s.errorText}>{locationError}</Text> : null}

        <View style={s.actionsRow}>
          <Pressable
            accessibilityRole="button"
            disabled={locating}
            onPress={onCheckDistance}
            style={s.gpsBtn}
          >
            <MaterialDesignIcons
              name="crosshairs-gps"
              size={15}
              color={colors.inkSoft}
            />
            <Text style={s.gpsBtnText}>
              {locating ? "Locating…" : "Check Distance"}
            </Text>
          </Pressable>

          {clinic ? (
            <Pressable
              accessibilityRole="button"
              onPress={onOpenMaps}
              style={s.mapsBtn}
            >
              <MaterialDesignIcons
                name="navigation-variant-outline"
                size={15}
                color={colors.white}
              />
              <Text style={s.mapsBtnText}>Directions</Text>
            </Pressable>
          ) : null}
        </View>
      </View>
    </View>
  );
}
