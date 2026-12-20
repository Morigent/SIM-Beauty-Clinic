import type * as Location from "expo-location";
import { useFocusEffect } from "expo-router";
import { useCallback, useEffect, useState } from "react";
import {
  ActivityIndicator,
  Pressable,
  ScrollView,
  Text,
  useWindowDimensions,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { homeMobileStyles as s } from "../../theme/styles/mobile/homeMobile.styles";
import { colors } from "../../theme/tokens";
import { useAuthSession } from "../../utils/api/authApi";
import { loadUpcomingAppointment } from "../../utils/api/bookingApi";
import {
  loadCatalog,
  loadLandingContent,
  loadPrimaryClinic,
  loadQuotes,
} from "../../utils/api/catalogApi";
import type {
  Appointment,
  Clinic,
  Doctor,
  LandingTestimonial,
  NearestClinic,
  QuoteItem,
  Treatment,
} from "../../utils/api/types";
import { openClinicInMaps, requestClinicDistance } from "../../utils/device";
import { notify } from "../../utils/notify";
import {
  HomeSpecialistsSection,
  HomeStoriesAndQuote,
  HomeTreatmentsSection,
} from "./home/HomeCatalogSections";
import { HomeClinicCard } from "./home/HomeClinicCard";
import { HomeHeroSection } from "./home/HomeHeroSection";

export default function HomeMobile() {
  const insets = useSafeAreaInsets();
  const { height: windowHeight } = useWindowDimensions();
  const [viewportHeight, setViewportHeight] = useState(0);

  const session = useAuthSession();
  const userId = session?.userId;

  const [treatments, setTreatments] = useState<Treatment[]>([]);
  const [doctors, setDoctors] = useState<Doctor[]>([]);
  const [testimonials, setTestimonials] = useState<LandingTestimonial[]>([]);
  const [clinic, setClinic] = useState<Clinic | null>(null);
  const [quotes, setQuotes] = useState<QuoteItem[]>([]);
  const [quoteIdx, setQuoteIdx] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [reloadKey, setReloadKey] = useState(0);

  const [upcomingState, setUpcomingState] = useState<{
    userId: string;
    appointment: Appointment | null;
  } | null>(null);

  const [location, setLocation] = useState<Location.LocationObject | null>(null);
  const [nearestClinic, setNearestClinic] = useState<NearestClinic | null>(null);
  const [locating, setLocating] = useState(false);
  const [locationError, setLocationError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    Promise.allSettled([
      loadCatalog(),
      loadLandingContent(),
      loadPrimaryClinic(),
      loadQuotes(),
    ])
      .then(([catalogRes, contentRes, clinicRes, quotesRes]) => {
        if (cancelled) return;
        if (catalogRes.status === "fulfilled") {
          setTreatments(catalogRes.value.treatments);
          setDoctors(catalogRes.value.doctors);
        } else {
          setError(
            catalogRes.reason instanceof Error
              ? catalogRes.reason.message
              : "Unable to load clinic data from Supabase.",
          );
        }
        if (contentRes.status === "fulfilled") {
          setTestimonials(contentRes.value.testimonials);
        }
        if (clinicRes.status === "fulfilled") {
          setClinic(clinicRes.value);
        }
        if (quotesRes.status === "fulfilled") {
          setQuotes(quotesRes.value);
        }
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [reloadKey]);

  useFocusEffect(
    useCallback(() => {
      if (!userId) return;
      let cancelled = false;
      loadUpcomingAppointment()
        .then((next) => {
          if (!cancelled) setUpcomingState({ userId, appointment: next });
        })
        .catch(() => {});
      return () => {
        cancelled = true;
      };
    }, [userId]),
  );

  const handleCheckDistance = async () => {
    if (locating) return;
    setLocating(true);
    setLocationError(null);
    const res = await requestClinicDistance();
    setLocating(false);
    if (!res.ok) {
      setLocationError(res.error);
      return;
    }
    setLocation(res.location);
    if (res.clinic) setNearestClinic(res.clinic);
  };

  const handleOpenMaps = async () => {
    const target = nearestClinic ?? clinic;
    if (!target) {
      notify("Clinic location is still loading.");
      return;
    }
    const err = await openClinicInMaps(target);
    if (err) notify(err);
  };

  const upcoming =
    upcomingState && upcomingState.userId === userId
      ? upcomingState.appointment
      : null;
  const upcomingDoctor = upcoming
    ? doctors.find((d) => d.id === upcoming.doctorId)
    : null;
  const upcomingTreatment = upcoming
    ? treatments.find((t) => t.id === upcoming.treatmentId)
    : null;
  const activeQuote = quotes[quoteIdx % Math.max(quotes.length, 1)] ?? null;
  const heroHeight =
    viewportHeight > 0
      ? viewportHeight
      : Math.max(580, Math.round(windowHeight - 62 - insets.bottom));

  return (
    <View
      style={s.root}
      onLayout={(e) => {
        const nextHeight = Math.round(e.nativeEvent.layout.height);
        if (nextHeight > 0) setViewportHeight(nextHeight);
      }}
    >
      <ScrollView
        style={s.screen}
        contentContainerStyle={s.scrollContent}
      >
        <HomeHeroSection
          heroHeight={heroHeight}
          clinic={clinic}
          upcoming={upcoming}
          upcomingDoctor={upcomingDoctor}
          upcomingTreatment={upcomingTreatment}
        />

        <View style={s.bodySections}>
          <HomeClinicCard
            clinic={clinic}
            loading={loading}
            nearestClinic={nearestClinic}
            location={location}
            locating={locating}
            locationError={locationError}
            onCheckDistance={handleCheckDistance}
            onOpenMaps={handleOpenMaps}
          />

          {loading && treatments.length === 0 ? (
            <View style={s.stateCard}>
              <ActivityIndicator color={colors.tanDark} />
              <Text style={s.stateText}>
                Loading treatments & specialists from Supabase…
              </Text>
            </View>
          ) : error && treatments.length === 0 ? (
            <View style={s.warningCard}>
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
          ) : null}

          <HomeTreatmentsSection treatments={treatments} />
          <HomeSpecialistsSection doctors={doctors} />
          <HomeStoriesAndQuote
            testimonials={testimonials}
            activeQuote={activeQuote}
            hasMultipleQuotes={quotes.length > 1}
            onNextQuote={() => setQuoteIdx((n) => n + 1)}
          />
        </View>
      </ScrollView>
    </View>
  );
}
