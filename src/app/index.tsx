import { useEffect, useRef, useState } from "react";
import {
  View,
  type ViewInstance,
  Text,
  ScrollView,
  type ScrollViewInstance,
  Animated,
  Pressable,
  Platform,
  useWindowDimensions,
  NativeSyntheticEvent,
  NativeScrollEvent,
} from "react-native";
import { styles, colors, spacing } from "../theme/style";
import Navbar from "../components/Navbar";
import { Image } from "expo-image";
import { router } from "expo-router";
import { Linking } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import QuoteBand from "../components/QuoteBand";
import {
  DOCTORS,
  LANDING_SERVICES,
  LANDING_TESTIMONIALS,
  loadCatalog,
  loadLandingContent,
  type Doctor,
  type LandingService,
  type LandingTestimonial,
} from "../utils/data";

export default function Index() {
  const [services, setServices] = useState<LandingService[]>(LANDING_SERVICES);
  const [testimonials, setTestimonials] = useState<LandingTestimonial[]>(
    LANDING_TESTIMONIALS,
  );
  const [doctors, setDoctors] = useState<Doctor[]>(DOCTORS);
  const [activeKey, setActiveKey] = useState("home");
  const { width } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const cardWidth = width * 0.45;
  const isDesktop = width >= 768;
  const isWideHero = width >= 1024;

  // Desktop scroll-lock: while the cursor is over a horizontal card list that
  // hasn't reached its end, the wheel scrolls the cards instead of the page.
  // Once at the end, the page scrolls normally. Mobile keeps default scrolling.
  const servicesAtEnd = useRef(false);
  const testimonialsAtEnd = useRef(false);
  const doctorsAtEnd = useRef(false);

  const servicesListRef = useRef<ScrollViewInstance>(null);
  const testimonialsListRef = useRef<ScrollViewInstance>(null);
  const servicesSectionRef = useRef<ViewInstance>(null);
  const testimonialsSectionRef = useRef<ViewInstance>(null);
  const doctorsListRef = useRef<ScrollViewInstance>(null);
  const doctorsSectionRef = useRef<ViewInstance>(null);

  // Store Y offset for each section

  const scrollRef = useRef<ScrollViewInstance>(null);
  // Store Y offset for each section
  const sectionOffsets = useRef<Record<string, number>>({});

  // Animated value for the flanking lines in "Our Services"
  const lineAnim = useRef(new Animated.Value(0)).current;
  const linesAnimated = useRef(false);

  const animateLines = () => {
    if (linesAnimated.current) return;
    linesAnimated.current = true;
    Animated.timing(lineAnim, {
      toValue: 1,
      duration: 600,
      useNativeDriver: true,
    }).start();
  };

  // Animated value for the flanking lines in "Testimonials"
  const testimonialLineAnim = useRef(new Animated.Value(0)).current;
  const testimonialLinesAnimated = useRef(false);

  const animateTestimonialLines = () => {
    if (testimonialLinesAnimated.current) return;
    testimonialLinesAnimated.current = true;
    Animated.timing(testimonialLineAnim, {
      toValue: 1,
      duration: 600,
      useNativeDriver: true,
    }).start();
  };

  // Doctor cards: staggered reveal once the section scrolls into view.
  const [doctorCardAnims] = useState(() =>
    DOCTORS.map(() => new Animated.Value(0)),
  );
  const doctorsRevealed = useRef(false);

  const revealDoctors = () => {
    if (doctorsRevealed.current) return;
    doctorsRevealed.current = true;
    Animated.stagger(
      90,
      doctorCardAnims.map((value) =>
        Animated.spring(value, {
          toValue: 1,
          speed: 14,
          bounciness: 6,
          useNativeDriver: true,
        }),
      ),
    ).start();
  };

  // Sections in top-to-bottom order used for scroll-spy.
  const SECTION_KEYS = [
    "home",
    "our-service",
    "testimonial",
    "doctors",
    "contact",
  ];
  // Distance from the top where a section is considered "active".
  const SCROLL_SPY_OFFSET = 80;
  // Suppress scroll-spy while a nav-triggered animated scroll is in flight.
  const isProgrammaticScroll = useRef(false);

  const activeSectionForOffset = (y: number) => {
    let active = "home";
    for (const key of SECTION_KEYS) {
      const top = sectionOffsets.current[key];
      if (top !== undefined && y + SCROLL_SPY_OFFSET >= top) {
        active = key;
      }
    }
    return active;
  };

  const isHorizontalAtEnd = (e: NativeSyntheticEvent<NativeScrollEvent>) => {
    const { contentOffset, contentSize, layoutMeasurement } = e.nativeEvent;
    // Before the list is measured, contentSize.width is 0 and the comparison
    // below would falsely report "at end", disabling the scroll-lock.
    if (contentSize.width <= 0) return false;
    return contentOffset.x >= contentSize.width - layoutMeasurement.width - 1;
  };

  useEffect(() => {
    let cancelled = false;
    Promise.all([loadLandingContent(), loadCatalog()]).then(
      ([content, catalog]) => {
        if (cancelled) return;
        setServices(content.services);
        setTestimonials(content.testimonials);
        setDoctors(catalog.doctors);
      },
    );
    return () => {
      cancelled = true;
    };
  }, []);

  // Desktop-only: attach a non-passive wheel listener so a vertical wheel scrolls
  // the cards horizontally (React's onWheel is passive, so preventDefault fails).
  useEffect(() => {
    if (Platform.OS !== "web" || !isDesktop) return;

    const bindWheel = (
      sectionRef: { current: ViewInstance | null },
      listRef: { current: ScrollViewInstance | null },
      atEndRef: { current: boolean },
    ) => {
      // On web the section ref resolves to its underlying DOM node.
      const sectionNode = sectionRef.current as unknown as HTMLElement | null;
      if (!sectionNode || typeof sectionNode.addEventListener !== "function") return;
      let targetX = 0;
      let lastWheelAt = 0;

      const onWheel = (e: WheelEvent) => {
        const dx = e.deltaX;
        const dy = e.deltaY;
        // Horizontal deltas are handled natively by the list.
        if (Math.abs(dy) <= Math.abs(dx)) return;
        // Once at the end, let the page scroll down.
        if (atEndRef.current) return;
        e.preventDefault();
        // On web the list ref resolves to its underlying DOM node.
        const listNode = listRef.current as unknown as HTMLElement | null;
        if (!listNode) return;
        // Re-anchor to the real position when a new wheel gesture starts.
        const now = Date.now();
        if (now - lastWheelAt > 300) {
          targetX = listNode.scrollLeft;
        }
        lastWheelAt = now;
        const max = listNode.scrollWidth - listNode.clientWidth;
        targetX = Math.max(0, Math.min(max, targetX + dy));
        listRef.current?.scrollTo({ x: targetX, animated: true });
      };

      sectionNode.addEventListener("wheel", onWheel, { passive: false });
      return () => sectionNode.removeEventListener("wheel", onWheel);
    };

    const cleanups = [
      bindWheel(servicesSectionRef, servicesListRef, servicesAtEnd),
      bindWheel(testimonialsSectionRef, testimonialsListRef, testimonialsAtEnd),
      bindWheel(doctorsSectionRef, doctorsListRef, doctorsAtEnd),
    ];
    return () => cleanups.forEach((cleanup) => cleanup && cleanup());
  }, [isDesktop]);

  const handleScroll = (e: NativeSyntheticEvent<NativeScrollEvent>) => {
    if (isProgrammaticScroll.current) return;
    const { contentOffset, layoutMeasurement, contentSize } = e.nativeEvent;
    const y = contentOffset.y;
    const doctorsTop = sectionOffsets.current["doctors"];
    if (doctorsTop !== undefined && y + layoutMeasurement.height >= doctorsTop - 40) {
      revealDoctors();
    }
    // When scrolled to the very bottom, the last section is active even if its
    // top never reaches the activation line (e.g. a short section near the end).
    const atBottom = y + layoutMeasurement.height >= contentSize.height - 1;
    const next = atBottom
      ? SECTION_KEYS[SECTION_KEYS.length - 1]
      : activeSectionForOffset(y);
    setActiveKey((prev) => (prev === next ? prev : next));
  };


  const handleNavPress = (key: string) => {
    setActiveKey(key);
    const doctorsIndex = SECTION_KEYS.indexOf("doctors");
    if (SECTION_KEYS.indexOf(key) >= doctorsIndex) {
      revealDoctors();
    }
    const offset = sectionOffsets.current[key];
    if (offset !== undefined && scrollRef.current) {
      isProgrammaticScroll.current = true;
      scrollRef.current.scrollTo({ y: offset, animated: true });
      setTimeout(() => {
        isProgrammaticScroll.current = false;
      }, 600);
    }
  };

  const handleBookConsultation = () => {
    Linking.openURL(
      "mailto:hello@luxederm.id?subject=Consultation%20request&body=Hi%20LuxeDerm%2C%20I%27d%20like%20to%20book%20a%20consultation.",
    );
  };

  const signInScale = useRef(new Animated.Value(1)).current;

  const handleSignInPressIn = () => {
    setSignInPressed(true);
    Animated.spring(signInScale, {
      toValue: 0.85,
      useNativeDriver: true,
      speed: 30,
      bounciness: 10,
    }).start();
  };
  const handleSignInPressOut = () => {
    setSignInPressed(false);
    Animated.spring(signInScale, {
      toValue: 1,
      useNativeDriver: true,
      speed: 20,
      bounciness: 14,
    }).start();
  };

  const [signInPressed, setSignInPressed] = useState(false);

  const handleSignIn = () => {
    router.push("/sign-in");
  };

  return (
    <View style={styles.screen}>
      <Navbar
        activeKey={activeKey}
        onNavPress={handleNavPress}
        onSignInPress={handleSignIn}
        brandName="LuxeDerm"
      />
      <ScrollView
        ref={scrollRef}
        contentContainerStyle={{
          flexGrow: 1,
          paddingBottom: insets.bottom,
        }}
        onScroll={handleScroll}
        scrollEventThrottle={16}
      >
        {/* Hero Section */}
        <View
          style={[
            styles.hero,
            isWideHero && {
              flexDirection: "row",
              alignItems: "center",
              gap: spacing.xl,
              paddingTop: spacing.section,
            },
          ]}
          onLayout={(e) => {
            sectionOffsets.current["home"] = e.nativeEvent.layout.y;
          }}
        >
          <View style={[styles.heroCopy, isWideHero && { flex: 1 }]}>
            <Text
              accessibilityRole="header"
              style={[
                styles.heroTitle,
                isWideHero && { fontSize: 60, lineHeight: 64 },
              ]}
            >
              Healthy, glowing skin, on purpose.
            </Text>
            <Text style={styles.heroLead}>
              LuxeDerm is a premium aesthetic clinic in South Jakarta —
              certified specialists and advanced treatments for skin you can
              see.
            </Text>
            <Pressable
              accessibilityRole="button"
              onPress={handleBookConsultation}
              style={({ pressed }) => [
                styles.heroCta,
                pressed && { opacity: 0.85, transform: [{ scale: 0.98 }] },
              ]}
            >
              <Text style={styles.heroCtaText}>Book a Consultation</Text>
            </Pressable>
            <Text style={styles.heroProof}>
              Kemang, South Jakarta · By appointment
            </Text>
          </View>
          <View
            style={[styles.heroMedia, isWideHero && { flex: 1.15, marginTop: 0 }]}
          >
            <Image
              style={styles.heroImage}
              contentFit="cover"
              source={require("../../assets/images/home_hero.png")}
            />
          </View>
        </View>

        {/* Our Services Section */}
        <View
          ref={servicesSectionRef}
          style={{ paddingTop: spacing.section, paddingBottom: spacing.xxl }}
          onLayout={(e) => {
            sectionOffsets.current["our-service"] = e.nativeEvent.layout.y;
            animateLines();
          }}
        >
          {/* Section title with flanking lines */}
          <View
            style={{
              flexDirection: "row",
              alignItems: "center",
              marginBottom: spacing.sm,
              paddingHorizontal: spacing.xl,
            }}
          >
            <Animated.View
              style={{
                flex: 1,
                height: 1,
                backgroundColor: colors.line,
                transform: [{ scaleX: lineAnim }],
                transformOrigin: "right",
              }}
            />
            <Text
              style={[
                styles.sectionTitle,
                { marginBottom: 0, paddingHorizontal: spacing.lg },
              ]}
            >
              Our Services
            </Text>
            <Animated.View
              style={{
                flex: 1,
                height: 1,
                backgroundColor: colors.line,
                transform: [{ scaleX: lineAnim }],
                transformOrigin: "left",
              }}
            />
          </View>

          <Text
            style={[
              styles.sectionSubtitle,
              { paddingHorizontal: spacing.xl, marginBottom: spacing.lg },
            ]}
          >
            Tailored treatments for your skin's unique needs
          </Text>

          <ScrollView
            ref={servicesListRef}
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={{
              paddingHorizontal: spacing.xl,
              paddingBottom: spacing.sm,
            }}
            onScroll={(e) => {
              servicesAtEnd.current = isHorizontalAtEnd(e);
            }}
            scrollEventThrottle={16}
          >
            {services.map((service) => (
              <View
                key={service.id}
                style={[styles.serviceCard, { width: cardWidth }]}
              >
                <View
                  style={[
                    styles.serviceImage,
                    {
                      alignItems: "center",
                      justifyContent: "center",
                    },
                  ]}
                >
                  <Text style={{ fontSize: 56 }}>{service.emoji}</Text>
                </View>
                <Text style={styles.serviceLabel}>{service.label}</Text>
              </View>
            ))}
          </ScrollView>
        </View>

        {/* Testimonials Section */}
        <View
          ref={testimonialsSectionRef}
          style={{
            paddingTop: spacing.section,
            paddingBottom: spacing.xxl,
            marginTop: spacing.section,
            backgroundColor: colors.creamDeep,
          }}
          onLayout={(e) => {
            sectionOffsets.current["testimonial"] = e.nativeEvent.layout.y;
            animateTestimonialLines();
          }}
        >
          {/* Section title with flanking lines */}
          <View
            style={{
              flexDirection: "row",
              alignItems: "center",
              marginBottom: spacing.sm,
              paddingHorizontal: spacing.xl,
            }}
          >
            <Animated.View
              style={{
                flex: 1,
                height: 1,
                backgroundColor: colors.line,
                transform: [{ scaleX: testimonialLineAnim }],
                transformOrigin: "right",
              }}
            />
            <Text
              style={[
                styles.sectionTitle,
                { marginBottom: 0, paddingHorizontal: spacing.lg },
              ]}
            >
              Testimonials
            </Text>
            <Animated.View
              style={{
                flex: 1,
                height: 1,
                backgroundColor: colors.line,
                transform: [{ scaleX: testimonialLineAnim }],
                transformOrigin: "left",
              }}
            />
          </View>

          <Text
            style={[
              styles.sectionSubtitle,
              { paddingHorizontal: spacing.xl, marginBottom: spacing.lg },
            ]}
          >
            Real results, real stories from our clients
          </Text>

          <ScrollView
            ref={testimonialsListRef}
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={{
              paddingHorizontal: spacing.xl,
              paddingBottom: spacing.sm,
            }}
            onScroll={(e) => {
              testimonialsAtEnd.current = isHorizontalAtEnd(e);
            }}
            scrollEventThrottle={16}
          >
            {testimonials.map((item) => (
              <View
                key={item.id}
                style={[
                  styles.testimonialCard,
                  {
                    width: width * 0.72,
                    marginRight: spacing.lg,
                    paddingTop: spacing.xxl + 8,
                    minHeight: 220,
                    justifyContent: "space-between",
                  },
                ]}
              >
                {/* Avatar circle */}
                <View
                  style={[
                    styles.testimonialAvatar,
                    {
                      alignItems: "center",
                      justifyContent: "center",
                      backgroundColor: colors.tan,
                      top: 10,
                    },
                  ]}
                >
                  <Text
                    style={{
                      color: colors.white,
                      fontFamily: "System",
                      fontSize: 15,
                      fontWeight: "700",
                    }}
                  >
                    {item.initials}
                  </Text>
                </View>

                {/* Star rating */}
                <View
                  style={{
                    flexDirection: "row",
                    justifyContent: "center",
                    marginBottom: spacing.sm,
                  }}
                >
                  {Array.from({ length: 5 }).map((_, i) => (
                    <Text
                      key={i}
                      style={{
                        fontSize: 14,
                        color: i < item.rating ? colors.gold : colors.muted,
                        marginRight: 2,
                        top: 17,
                      }}
                    >
                      ★
                    </Text>
                  ))}
                </View>

                <Text style={styles.testimonialText}>"{item.text}"</Text>
                <Text style={styles.testimonialAuthor}>{item.name}</Text>
                <Text style={styles.testimonialService}>{item.service}</Text>
              </View>
            ))}
          </ScrollView>
        </View>

        {/* Doctors Section */}
        <View
          ref={doctorsSectionRef}
          style={{
            paddingTop: spacing.section,
            paddingBottom: spacing.xxl,
            marginTop: spacing.section,
          }}
          onLayout={(e) => {
            sectionOffsets.current["doctors"] = e.nativeEvent.layout.y;
          }}
        >
          <View
            style={{
              flexDirection: "row",
              alignItems: "center",
              marginBottom: spacing.sm,
              paddingHorizontal: spacing.xl,
            }}
          >
            <View
              style={{ flex: 1, height: 1, backgroundColor: colors.line }}
            />
            <Text
              style={[
                styles.sectionTitle,
                { marginBottom: 0, paddingHorizontal: spacing.lg },
              ]}
            >
              Our Doctors
            </Text>
            <View
              style={{ flex: 1, height: 1, backgroundColor: colors.line }}
            />
          </View>

          <Text
            style={[
              styles.sectionSubtitle,
              { paddingHorizontal: spacing.xl, marginBottom: spacing.lg },
            ]}
          >
            Certified specialists who care for every skin type
          </Text>

          <ScrollView
            ref={doctorsListRef}
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={{
              paddingHorizontal: spacing.xl,
              paddingBottom: spacing.sm,
            }}
            onScroll={(e) => {
              doctorsAtEnd.current = isHorizontalAtEnd(e);
            }}
            scrollEventThrottle={16}
          >
            {doctors.map((doctor, index) => {
              const anim = doctorCardAnims[index];
              return (
                <Animated.View
                  key={doctor.id}
                  style={{
                    width: cardWidth,
                    marginRight: spacing.lg,
                    opacity: anim ?? 1,
                    transform: anim
                      ? [
                          {
                            translateY: anim.interpolate({
                              inputRange: [0, 1],
                              outputRange: [28, 0],
                            }),
                          },
                        ]
                      : [],
                  }}
                >
                  <Pressable
                    accessibilityRole="button"
                    accessibilityLabel={`View ${doctor.name}`}
                    onPress={() =>
                      router.push({
                        pathname: "/doctor",
                        params: { id: doctor.id },
                      })
                    }
                    style={({ pressed }) => [
                      styles.serviceCard,
                      { width: "100%", marginRight: 0 },
                      pressed && { opacity: 0.85, transform: [{ scale: 0.96 }] },
                    ]}
                  >
                    <Image
                      style={styles.doctorPhoto}
                      source={doctor.image}
                      contentFit="cover"
                    />
                    <Text style={styles.doctorName}>{doctor.name}</Text>
                    <Text style={styles.doctorSpecialty}>{doctor.specialty}</Text>
                  </Pressable>
                </Animated.View>
              );
            })}
          </ScrollView>
        </View>

        {/* Contact Section */}
        <View
          style={{
            paddingTop: spacing.section,
            paddingBottom: spacing.section,
            marginTop: spacing.section,
            backgroundColor: colors.creamDeep,
          }}
          onLayout={(e) => {
            sectionOffsets.current["contact"] = e.nativeEvent.layout.y;
          }}
        >
          <View
            style={{
              flexDirection: "row",
              alignItems: "center",
              marginBottom: spacing.sm,
              paddingHorizontal: spacing.xl,
            }}
          >
            <View
              style={{ flex: 1, height: 1, backgroundColor: colors.line }}
            />
            <Text
              style={[
                styles.sectionTitle,
                { marginBottom: 0, paddingHorizontal: spacing.lg },
              ]}
            >
              Contact Us
            </Text>
            <View
              style={{ flex: 1, height: 1, backgroundColor: colors.line }}
            />
          </View>

          <View style={{ paddingHorizontal: spacing.xl, alignItems: "center" }}>
            <Text
              style={[
                styles.bodyText,
                {
                  textAlign: "center",
                  maxWidth: 560,
                  marginBottom: spacing.xl,
                },
              ]}
            >
              LuxeDerm is a premium aesthetic clinic devoted to healthy, glowing
              skin. Our certified specialists combine advanced technology with
              personalized care to help you look and feel your best.
            </Text>

            <View style={styles.contactCard}>
              <Text style={styles.contactLabel}>📍 Location</Text>
              <Text style={styles.contactValue}>
                Jl. Kemang Raya No. 88, South Jakarta 12730
              </Text>
              <Text style={[styles.contactLabel, { marginTop: spacing.lg }]}>
                📞 Phone
              </Text>
              <Text style={styles.contactValue}>+62 812 3456 7890</Text>
              <Text style={[styles.contactLabel, { marginTop: spacing.lg }]}>
                ✉️ Email
              </Text>
              <Text style={styles.contactValue}>hello@luxederm.id</Text>
            </View>

            <Animated.View
              style={{
                transform: [{ scale: signInScale }],
                alignSelf: "center",
                marginTop: spacing.xl,
              }}
            >
              <Pressable
                onPressIn={handleSignInPressIn}
                onPressOut={handleSignInPressOut}
                style={[styles.buttonPrimary, signInPressed && { borderBottomWidth: 1 }]}
                onPress={handleSignIn}
              >
                <Text style={[styles.buttonPrimaryText, { marginRight: 0 }]}>Sign In</Text>
              </Pressable>
            </Animated.View>
          </View>
        </View>

        <QuoteBand />

        {/* Footer */}
        <View style={styles.footer}>
          <Text style={styles.footerLogo}>LuxeDerm</Text>
          <View style={styles.footerLinks}>
            <Text style={styles.footerLink}>Home</Text>
            <Text style={styles.footerLink}>Our Service</Text>
            <Text style={styles.footerLink}>Doctors</Text>
            <Text style={styles.footerLink}>Contact</Text>
          </View>
        </View>
        <Text style={styles.footerCopy}>
          © 2026 LuxeDerm. All rights reserved.
        </Text>
      </ScrollView>
    </View>
  );
}
