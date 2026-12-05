import MaterialDesignIcons from "@react-native-vector-icons/material-design-icons";
import type * as Location from "expo-location";
import { useState } from "react";
import { Animated, Pressable, Text, View } from "react-native";
import { colors } from "../../../theme/tokens";
import { formatClinicHours } from "../../../utils/api/formatters";
import type { Clinic, NearestClinic } from "../../../utils/api/types";
import { WebSectionHeading } from "./WebSectionHeading";
import { webContactFooterStyles as s } from "../../../theme/styles/web/webContactFooter.styles";

export function WebContactSection({
  clinic,
  dataLoading,
  location,
  nearestClinic,
  locating,
  locationError,
  onLayoutY,
  onCheckLocation,
  onOpenMaps,
  onSignIn,
}: {
  clinic: Clinic | null;
  dataLoading: boolean;
  location: Location.LocationObject | null;
  nearestClinic: NearestClinic | null;
  locating: boolean;
  locationError: string | null;
  onLayoutY: (y: number) => void;
  onCheckLocation: () => void;
  onOpenMaps: () => void;
  onSignIn: () => void;
}) {
  const [signInScale] = useState(() => new Animated.Value(1));
  const [signInPressed, setSignInPressed] = useState(false);

  const springSignIn = (toValue: number, pressed: boolean) => {
    setSignInPressed(pressed);
    Animated.spring(signInScale, {
      toValue,
      useNativeDriver: true,
      speed: pressed ? 30 : 20,
      bounciness: pressed ? 10 : 14,
    }).start();
  };

  return (
    <View style={s.section} onLayout={(e) => onLayoutY(e.nativeEvent.layout.y)}>
      <WebSectionHeading title="Contact Us" />
      <View style={s.bodyWrap}>
        <Text style={s.introText}>
          LuxeDerm is a premium aesthetic clinic devoted to healthy, glowing
          skin. Our certified specialists combine advanced technology with
          personalized care to help you look and feel your best.
        </Text>

        <View style={s.card}>
          <Text style={s.label}>📍 Location</Text>
          <Text style={s.value}>
            {clinic?.address ??
              (dataLoading
                ? "Loading clinic address…"
                : "Clinic address unavailable")}
          </Text>
          {clinic ? (
            <Text style={[s.locationMeta, s.hoursMeta]}>
              {formatClinicHours(clinic.openingHours)}
            </Text>
          ) : null}

          <Text style={[s.label, s.labelTop]}>📞 Phone</Text>
          <Text style={s.value}>
            {clinic?.phone ?? (dataLoading ? "Loading…" : "-")}
          </Text>

          <Text style={[s.label, s.labelTop]}>✉️ Email</Text>
          <Text style={s.value}>
            {clinic?.email ?? (dataLoading ? "Loading…" : "-")}
          </Text>

          <View style={s.actions}>
            <Pressable
              accessibilityRole="button"
              disabled={locating}
              onPress={onCheckLocation}
              style={s.actionBtn}
            >
              <MaterialDesignIcons
                name="crosshairs-gps"
                size={16}
                color={colors.white}
              />
              <Text style={s.actionBtnText}>
                {locating ? "Checking GPS…" : "Check Distance"}
              </Text>
            </Pressable>

            {clinic ? (
              <Pressable
                accessibilityRole="button"
                onPress={onOpenMaps}
                style={s.outlineBtn}
              >
                <MaterialDesignIcons
                  name="map-marker-outline"
                  size={16}
                  color={colors.inkSoft}
                />
                <Text style={s.outlineBtnText}>Open in Maps</Text>
              </Pressable>
            ) : null}
          </View>

          {locationError ? (
            <Text style={s.locationError}>{locationError}</Text>
          ) : null}

          {location ? (
            <View style={s.locationBox}>
              <Text style={s.locationTitle}>
                {nearestClinic
                  ? `${nearestClinic.name} — ${nearestClinic.distanceKm.toFixed(2)} km away`
                  : "Your GPS Coordinates"}
              </Text>
              <Text style={s.locationMeta}>
                Lat: {location.coords.latitude.toFixed(6)} · Lng:{" "}
                {location.coords.longitude.toFixed(6)}
              </Text>
              <Text style={s.locationMeta}>
                Accuracy:{" "}
                {location.coords.accuracy !== null
                  ? `${location.coords.accuracy.toFixed(1)} meter`
                  : "Unknown"}
              </Text>
            </View>
          ) : null}
        </View>

        <Animated.View
          style={[s.signInWrap, { transform: [{ scale: signInScale }] }]}
        >
          <Pressable
            onPressIn={() => springSignIn(0.85, true)}
            onPressOut={() => springSignIn(1, false)}
            style={[s.signInBtn, signInPressed && s.signInBtnPressed]}
            onPress={onSignIn}
          >
            <Text style={s.signInText}>Sign In</Text>
          </Pressable>
        </Animated.View>
      </View>
    </View>
  );
}

export function WebFooter() {
  return (
    <>
      <View style={s.footer}>
        <Text style={s.footerLogo}>LuxeDerm</Text>
        <View style={s.footerLinks}>
          <Text style={s.footerLink}>Home</Text>
          <Text style={s.footerLink}>Our Service</Text>
          <Text style={s.footerLink}>Doctors</Text>
          <Text style={s.footerLink}>Contact</Text>
        </View>
      </View>
      <Text style={s.footerCopy}>© 2026 LuxeDerm. All rights reserved.</Text>
    </>
  );
}
