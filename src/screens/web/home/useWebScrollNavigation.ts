import type { RefObject } from "react";
import { useCallback, useEffect, useRef, useState } from "react";
import {
  Animated,
  type NativeScrollEvent,
  type NativeSyntheticEvent,
  Platform,
  type ScrollViewInstance,
  type ViewInstance,
} from "react-native";

const SECTION_KEYS = [
  "home",
  "our-service",
  "testimonial",
  "doctors",
  "contact",
];
const SCROLL_SPY_OFFSET = 80;

interface WheelBinding {
  sectionRef: RefObject<ViewInstance | null>;
  listRef: RefObject<ScrollViewInstance | null>;
  atEndRef: RefObject<boolean>;
}

export function useHorizontalWheelScroll(
  isDesktop: boolean,
  bindings: WheelBinding[],
) {
  useEffect(() => {
    if (Platform.OS !== "web" || !isDesktop) return;

    const cleanups = bindings.map(({ sectionRef, listRef, atEndRef }) => {
      const sectionNode = sectionRef.current as unknown as HTMLElement | null;
      if (!sectionNode || typeof sectionNode.addEventListener !== "function") {
        return undefined;
      }
      let targetX = 0;
      let lastWheelAt = 0;
      const onWheel = (e: WheelEvent) => {
        if (Math.abs(e.deltaY) <= Math.abs(e.deltaX) || atEndRef.current) {
          return;
        }
        e.preventDefault();
        const listNode = listRef.current as unknown as HTMLElement | null;
        if (!listNode) return;
        const now = Date.now();
        if (now - lastWheelAt > 300) targetX = listNode.scrollLeft;
        lastWheelAt = now;
        const max = listNode.scrollWidth - listNode.clientWidth;
        targetX = Math.max(0, Math.min(max, targetX + e.deltaY));
        listRef.current?.scrollTo({ x: targetX, animated: true });
      };
      sectionNode.addEventListener("wheel", onWheel, { passive: false });
      return () => sectionNode.removeEventListener("wheel", onWheel);
    });

    return () => cleanups.forEach((cleanup) => cleanup && cleanup());
  }, [isDesktop, bindings]);
}

export function useWebScrollNavigation(
  scrollRef: RefObject<ScrollViewInstance | null>,
) {
  const [activeKey, setActiveKey] = useState("home");
  const sectionOffsets = useRef<Record<string, number>>({});
  const isProgrammaticScroll = useRef(false);
  const [lineAnim] = useState(() => new Animated.Value(0));
  const linesAnimated = useRef(false);
  const [testimonialLineAnim] = useState(() => new Animated.Value(0));
  const testimonialLinesAnimated = useRef(false);
  const [doctorCardAnims, setDoctorCardAnims] = useState<Animated.Value[]>([]);
  const doctorsRevealed = useRef(false);

  const revealDoctors = useCallback(
    (anims: Animated.Value[] = doctorCardAnims) => {
      if (doctorsRevealed.current || anims.length === 0) return;
      doctorsRevealed.current = true;
      Animated.stagger(
        90,
        anims.map((value) =>
          Animated.spring(value, {
            toValue: 1,
            speed: 14,
            bounciness: 6,
            useNativeDriver: true,
          }),
        ),
      ).start();
    },
    [doctorCardAnims],
  );

  const initDoctorAnims = useCallback((count: number) => {
    setDoctorCardAnims(
      Array.from(
        { length: count },
        () => new Animated.Value(doctorsRevealed.current ? 1 : 0),
      ),
    );
  }, []);

  const setSectionOffset = (key: string, y: number) => {
    sectionOffsets.current[key] = y;
    if (key === "our-service" && !linesAnimated.current) {
      linesAnimated.current = true;
      Animated.timing(lineAnim, {
        toValue: 1,
        duration: 600,
        useNativeDriver: true,
      }).start();
    } else if (key === "testimonial" && !testimonialLinesAnimated.current) {
      testimonialLinesAnimated.current = true;
      Animated.timing(testimonialLineAnim, {
        toValue: 1,
        duration: 600,
        useNativeDriver: true,
      }).start();
    }
  };

  const handleScroll = (e: NativeSyntheticEvent<NativeScrollEvent>) => {
    if (isProgrammaticScroll.current) return;
    const { contentOffset, layoutMeasurement, contentSize } = e.nativeEvent;
    const y = contentOffset.y;
    const doctorsTop = sectionOffsets.current.doctors;
    if (
      doctorsTop !== undefined &&
      y + layoutMeasurement.height >= doctorsTop - 40
    ) {
      revealDoctors();
    }
    const atBottom = y + layoutMeasurement.height >= contentSize.height - 1;
    let active = "home";
    for (const key of SECTION_KEYS) {
      const top = sectionOffsets.current[key];
      if (top !== undefined && y + SCROLL_SPY_OFFSET >= top) active = key;
    }
    const next = atBottom ? SECTION_KEYS[SECTION_KEYS.length - 1] : active;
    setActiveKey((prev) => (prev === next ? prev : next));
  };

  const handleNavPress = (key: string) => {
    setActiveKey(key);
    if (SECTION_KEYS.indexOf(key) >= SECTION_KEYS.indexOf("doctors")) {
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

  return {
    activeKey,
    lineAnim,
    testimonialLineAnim,
    doctorCardAnims,
    initDoctorAnims,
    setSectionOffset,
    handleScroll,
    handleNavPress,
  };
}
