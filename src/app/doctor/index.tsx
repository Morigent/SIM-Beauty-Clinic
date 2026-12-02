import { Image } from "expo-image";
import { Stack, router, useLocalSearchParams } from "expo-router";
import { useEffect, useState } from "react";
import { Pressable, ScrollView, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { colors, spacing, styles } from "../../theme/style";
import {
  DOCTORS,
  TREATMENTS,
  loadCatalog,
  type Doctor,
  type Treatment,
} from "../../utils/data";

export default function DoctorDetail() {
  const insets = useSafeAreaInsets();
  const { id } = useLocalSearchParams<{ id: string }>();
  const [doctors, setDoctors] = useState<Doctor[]>(DOCTORS);
  const [allTreatments, setAllTreatments] = useState<Treatment[]>(TREATMENTS);

  useEffect(() => {
    let cancelled = false;
    loadCatalog().then((catalog) => {
      if (cancelled) return;
      setDoctors(catalog.doctors);
      setAllTreatments(catalog.treatments);
    });
    return () => {
      cancelled = true;
    };
  }, []);

  const doctor = doctors.find((d) => d.id === id) ?? doctors[0];
  const treatments = allTreatments.filter((t) =>
    doctor.treatmentIds.includes(t.id),
  );

  return (
    <>
      <Stack.Screen
        options={{
          title: doctor.name,
          headerStyle: { backgroundColor: colors.cream },
          headerTintColor: colors.inkSoft,
        }}
      />
      <ScrollView
        style={styles.screen}
        contentContainerStyle={[
          styles.doctorDetailContainer,
          { paddingBottom: spacing.section + insets.bottom },
        ]}
      >
        <Image
          style={styles.doctorDetailPhoto}
          source={doctor.image}
          contentFit="cover"
        />
        <Text style={styles.doctorDetailSpecialty}>{doctor.specialty}</Text>
        <Text accessibilityRole="header" style={styles.doctorDetailName}>
          {doctor.name}
        </Text>
        <Text style={styles.doctorDetailAbout}>{doctor.about}</Text>

        {treatments.length > 0 && (
          <View>
            <Text accessibilityRole="header" style={styles.doctorDetailHeading}>
              Treatments
            </Text>
            {treatments.map((treatment) => (
              <View key={treatment.id} style={styles.doctorDetailTreatment}>
                <View style={styles.doctorDetailTreatmentMain}>
                  <Text style={styles.doctorDetailTreatmentName}>
                    {treatment.name}
                  </Text>
                  <Text style={styles.doctorDetailTreatmentDesc}>
                    {treatment.description}
                  </Text>
                </View>
                <Text style={styles.doctorDetailTreatmentMeta}>
                  {treatment.duration} · {treatment.price}
                </Text>
              </View>
            ))}
          </View>
        )}

        <Pressable
          accessibilityRole="button"
          onPress={() => router.push("/user")}
          style={({ pressed }) => [
            styles.doctorDetailCta,
            pressed && styles.doctorDetailCtaPressed,
          ]}
        >
          <Text style={styles.doctorDetailCtaText}>Book an appointment</Text>
        </Pressable>
      </ScrollView>
    </>
  );
}
