import { router } from "expo-router";
import { useMemo, useRef } from "react";
import {
  type NativeScrollEvent,
  type NativeSyntheticEvent,
  ScrollView,
  type ScrollViewInstance,
  useWindowDimensions,
  View,
  type ViewInstance,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import Navbar from "../../components/Navbar";
import QuoteBand from "../../components/QuoteBand";
import { useWebHomeData } from "./home/useWebHomeData";
import {
  useHorizontalWheelScroll,
  useWebScrollNavigation,
} from "./home/useWebScrollNavigation";
import { WebContactSection, WebFooter } from "./home/WebContactFooter";
import { WebDoctorsSection } from "./home/WebDoctorsSection";
import { WebHeroSection } from "./home/WebHeroSection";
import { WebServicesSection } from "./home/WebServicesSection";
import { WebTestimonialsSection } from "./home/WebTestimonialsSection";
import { homeWebStyles as s } from "../../theme/styles/web/homeWeb.styles";

function isHorizontalAtEnd(e: NativeSyntheticEvent<NativeScrollEvent>) {
  const { contentOffset, contentSize, layoutMeasurement } = e.nativeEvent;
  return (
    contentSize.width > 0 &&
    contentOffset.x >= contentSize.width - layoutMeasurement.width - 1
  );
}

export default function HomeWeb() {
  const { width } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const cardWidth = width * 0.45;
  const isDesktop = width >= 768;
  const isWideHero = width >= 1024;

  const scrollRef = useRef<ScrollViewInstance>(null);
  const servicesSectionRef = useRef<ViewInstance>(null);
  const servicesListRef = useRef<ScrollViewInstance>(null);
  const servicesAtEnd = useRef(false);
  const testimonialsSectionRef = useRef<ViewInstance>(null);
  const testimonialsListRef = useRef<ScrollViewInstance>(null);
  const testimonialsAtEnd = useRef(false);
  const doctorsSectionRef = useRef<ViewInstance>(null);
  const doctorsListRef = useRef<ScrollViewInstance>(null);
  const doctorsAtEnd = useRef(false);

  const nav = useWebScrollNavigation(scrollRef);
  const data = useWebHomeData(nav.initDoctorAnims);

  const wheelBindings = useMemo(
    () => [
      {
        sectionRef: servicesSectionRef,
        listRef: servicesListRef,
        atEndRef: servicesAtEnd,
      },
      {
        sectionRef: testimonialsSectionRef,
        listRef: testimonialsListRef,
        atEndRef: testimonialsAtEnd,
      },
      {
        sectionRef: doctorsSectionRef,
        listRef: doctorsListRef,
        atEndRef: doctorsAtEnd,
      },
    ],
    [],
  );
  useHorizontalWheelScroll(isDesktop, wheelBindings);

  return (
    <View style={s.screen}>
      <Navbar
        activeKey={nav.activeKey}
        onNavPress={nav.handleNavPress}
        onSignInPress={() => router.push("/sign-in")}
        brandName="LuxeDerm"
      />
      <ScrollView
        ref={scrollRef}
        contentContainerStyle={[s.scrollContent, { paddingBottom: insets.bottom }]}
        onScroll={nav.handleScroll}
        scrollEventThrottle={16}
      >
        <WebHeroSection
          clinic={data.clinic}
          dataLoading={data.dataLoading}
          isWideHero={isWideHero}
          onLayoutY={(y) => nav.setSectionOffset("home", y)}
          onBook={() => router.push("/user")}
        />

        <WebServicesSection
          sectionRef={servicesSectionRef}
          listRef={servicesListRef}
          services={data.services}
          cardWidth={cardWidth}
          dataLoading={data.dataLoading}
          dataError={data.dataError}
          lineAnim={nav.lineAnim}
          onLayoutY={(y) => nav.setSectionOffset("our-service", y)}
          onScroll={(e) => {
            servicesAtEnd.current = isHorizontalAtEnd(e);
          }}
          onRetry={data.retryLandingData}
        />

        <WebTestimonialsSection
          sectionRef={testimonialsSectionRef}
          listRef={testimonialsListRef}
          testimonials={data.testimonials}
          cardWidth={width * 0.72}
          lineAnim={nav.testimonialLineAnim}
          onLayoutY={(y) => nav.setSectionOffset("testimonial", y)}
          onScroll={(e) => {
            testimonialsAtEnd.current = isHorizontalAtEnd(e);
          }}
        />

        <WebDoctorsSection
          sectionRef={doctorsSectionRef}
          listRef={doctorsListRef}
          doctors={data.doctors}
          cardAnims={nav.doctorCardAnims}
          cardWidth={cardWidth}
          onLayoutY={(y) => nav.setSectionOffset("doctors", y)}
          onScroll={(e) => {
            doctorsAtEnd.current = isHorizontalAtEnd(e);
          }}
        />

        <WebContactSection
          clinic={data.clinic}
          dataLoading={data.dataLoading}
          location={data.location}
          nearestClinic={data.nearestClinic}
          locating={data.locating}
          locationError={data.locationError}
          onLayoutY={(y) => nav.setSectionOffset("contact", y)}
          onCheckLocation={data.handleCheckClinicLocation}
          onOpenMaps={data.handleOpenClinicMaps}
          onSignIn={() => router.push("/sign-in")}
        />

        <QuoteBand />
        <WebFooter />
      </ScrollView>
    </View>
  );
}
