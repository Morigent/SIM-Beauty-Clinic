import { Image } from "expo-image";
import { Stack, router } from "expo-router";
import { useEffect, useState } from "react";
import {
  ActivityIndicator,
  Pressable,
  ScrollView,
  Text,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { colors, spacing } from "../../theme/tokens";
import { loadCatalog } from "../../utils/api/catalogApi";
import type { Doctor, Treatment } from "../../utils/api/types";
import { doctorDetailStyles as s } from "../../theme/styles/routes/doctorDetail.styles";

export function DoctorDetailScreen({ doctorId }: { doctorId?: string }) {
  const insets = useSafeAreaInsets();
  const [doctors, setDoctors] = useState<Doctor[]>([]);
  const [allTreatments, setAllTreatments] = useState<Treatment[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    let cancelled = false;
    loadCatalog()
      .then((catalog) => {
        if (cancelled) return;
        setDoctors(catalog.doctors);
        setAllTreatments(catalog.treatments);
      })
      .catch((err: unknown) => {
        if (cancelled) return;
        setError(
          err instanceof Error ? err.message : "Failed to load doctor profile.",
        );
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [reloadKey]);

  const doctor = doctors.find((d) => d.id === doctorId) ?? doctors[0];
  const treatments = doctor
    ? allTreatments.filter((t) => doctor.treatmentIds.includes(t.id))
    : [];

  return (
    <>
      <Stack.Screen
        options={{
          title: doctor?.name ?? "Doctor",
          headerStyle: { backgroundColor: colors.cream },
          headerTintColor: colors.inkSoft,
        }}
      />
      <ScrollView
        style={s.screen}
        contentContainerStyle={[
          s.container,
          { paddingBottom: spacing.section + insets.bottom },
        ]}
      >
        {loading ? (
          <View style={s.loadingBox}>
            <ActivityIndicator color={colors.tanDark} />
            <Text style={s.about}>
              Loading specialist profile from Supabase...
            </Text>
          </View>
        ) : error ? (
          <View style={s.warningBox}>
            <Text style={s.warningText}>{error}</Text>
            <Pressable
              style={s.retryBtn}
              onPress={() => {
                setLoading(true);
                setError(null);
                setReloadKey((n) => n + 1);
              }}
            >
              <Text style={s.retryText}>Retry</Text>
            </Pressable>
          </View>
        ) : !doctor ? (
          <Text style={s.about}>Doctor not found.</Text>
        ) : (
          <>
            <Image style={s.photo} source={doctor.image} contentFit="cover" />
            <Text style={s.specialty}>{doctor.specialty}</Text>
            <Text accessibilityRole="header" style={s.name}>
              {doctor.name}
            </Text>
            <Text style={s.about}>{doctor.about}</Text>

            {treatments.length > 0 ? (
              <View>
                <Text accessibilityRole="header" style={s.heading}>
                  Treatments
                </Text>
                {treatments.map((treatment) => (
                  <View key={treatment.id} style={s.treatmentRow}>
                    <View style={s.treatmentMain}>
                      <Text style={s.treatmentName}>{treatment.name}</Text>
                      <Text style={s.treatmentDesc}>
                        {treatment.description}
                      </Text>
                    </View>
                    <Text style={s.treatmentMeta}>
                      {treatment.duration} · {treatment.price}
                    </Text>
                  </View>
                ))}
              </View>
            ) : null}

            <Pressable
              accessibilityRole="button"
              onPress={() => router.push("/user")}
              style={({ pressed }) => [s.cta, pressed && s.ctaPressed]}
            >
              <Text style={s.ctaText}>Book an appointment</Text>
            </Pressable>
          </>
        )}
      </ScrollView>
    </>
  );
}
