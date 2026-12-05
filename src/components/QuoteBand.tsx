import { useCallback, useEffect, useRef, useState } from "react";
import {
  AccessibilityInfo,
  Animated,
  Pressable,
  Text,
  useWindowDimensions,
  View,
} from "react-native";
import { loadQuotes } from "../utils/api/catalogApi";
import type { QuoteItem } from "../utils/api/types";
import { quoteBandStyles as s } from "../theme/styles/components/quoteBand.styles";

const QUOTE_CATEGORIES = ["wisdom", "life", "love", "happiness", "nature"];
const API_URL = "https://api.api-ninjas.com/v2/randomquotes";
const API_KEY = process.env.EXPO_PUBLIC_API_NINJAS_KEY?.trim();
const REQUEST_TIMEOUT_MS = 8000;

function pick<T>(list: readonly T[], exclude?: T): T | undefined {
  if (list.length === 0) return undefined;
  const pool =
    list.length > 1 && exclude !== undefined
      ? list.filter((item) => item !== exclude)
      : list;
  return pool[Math.floor(Math.random() * pool.length)];
}

async function requestQuote(signal: AbortSignal): Promise<QuoteItem | null> {
  if (!API_KEY) return null;
  const category = pick(QUOTE_CATEGORIES) ?? QUOTE_CATEGORIES[0];
  const response = await fetch(`${API_URL}?categories=${category}`, {
    headers: { "X-Api-Key": API_KEY },
    signal,
  });
  if (!response.ok) return null;
  const data: unknown = await response.json();
  const first = Array.isArray(data) ? data[0] : null;
  if (!first || typeof first.quote !== "string") return null;
  const quote = first.quote.trim();
  if (!quote) return null;
  return {
    quote,
    author: typeof first.author === "string" ? first.author.trim() : "",
  };
}

export default function QuoteBand() {
  const { width } = useWindowDimensions();
  const isDesktop = width >= 768;
  const [supabaseQuotes, setSupabaseQuotes] = useState<QuoteItem[]>([]);
  const [quote, setQuote] = useState<QuoteItem | null>(null);
  const [pending, setPending] = useState(true);
  const [reveal] = useState(() => new Animated.Value(0));
  const [reduceMotion, setReduceMotion] = useState(false);

  const abortRef = useRef<AbortController | null>(null);

  const startRequest = useCallback(() => {
    abortRef.current?.abort();
    const controller = new AbortController();
    abortRef.current = controller;
    const timeout = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);
    return {
      controller,
      result: requestQuote(controller.signal)
        .catch(() => null)
        .finally(() => clearTimeout(timeout)),
    };
  }, []);

  useEffect(() => {
    let cancelled = false;
    loadQuotes()
      .then((rows) => {
        if (cancelled) return;
        setSupabaseQuotes(rows);
        if (!API_KEY) {
          setQuote((current) => current ?? pick(rows) ?? null);
          setPending(false);
        }
      })
      .catch(() => {
        if (!cancelled && !API_KEY) setPending(false);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    if (!API_KEY) return;
    const { controller, result } = startRequest();
    result.then((next) => {
      if (abortRef.current !== controller) return;
      setPending(false);
      if (next) {
        setQuote(next);
      } else {
        setQuote((current) => current ?? pick(supabaseQuotes) ?? null);
      }
    });
    return () => {
      controller.abort();
      if (abortRef.current === controller) abortRef.current = null;
    };
  }, [startRequest, supabaseQuotes]);

  const load = useCallback(() => {
    if (!API_KEY) {
      setQuote((current) => pick(supabaseQuotes, current ?? undefined) ?? current);
      return;
    }
    setPending(true);
    const { controller, result } = startRequest();
    result.then((next) => {
      if (abortRef.current !== controller) return;
      setPending(false);
      setQuote(
        (current) =>
          next ?? pick(supabaseQuotes, current ?? undefined) ?? current,
      );
    });
  }, [startRequest, supabaseQuotes]);

  useEffect(() => {
    let mounted = true;
    AccessibilityInfo.isReduceMotionEnabled().then((enabled) => {
      if (mounted) setReduceMotion(enabled);
    });
    const subscription = AccessibilityInfo.addEventListener(
      "reduceMotionChanged",
      setReduceMotion,
    );
    return () => {
      mounted = false;
      subscription.remove();
    };
  }, []);

  useEffect(() => {
    if (!quote) return;
    if (reduceMotion) {
      reveal.setValue(1);
      return;
    }
    reveal.setValue(0);
    Animated.timing(reveal, {
      toValue: 1,
      duration: 260,
      useNativeDriver: true,
    }).start();
  }, [quote, reduceMotion, reveal]);

  if (!quote) return null;

  return (
    <View style={s.band}>
      <View style={s.inner}>
        <Animated.View
          accessibilityLiveRegion="polite"
          style={{
            opacity: reveal,
            transform: [
              {
                translateY: reveal.interpolate({
                  inputRange: [0, 1],
                  outputRange: [10, 0],
                }),
              },
            ],
          }}
        >
          <Text style={[s.text, isDesktop ? s.textDesktop : s.textMobile]}>
            “{quote.quote}”
          </Text>
          {quote.author ? <Text style={s.author}>— {quote.author}</Text> : null}
        </Animated.View>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Show another quote"
          accessibilityState={{ busy: pending }}
          disabled={pending}
          onPress={load}
          style={({ pressed }) => [
            s.action,
            pressed && s.actionPressed,
            pending && s.actionPending,
          ]}
        >
          <Text style={s.actionText}>Another quote</Text>
        </Pressable>
      </View>
    </View>
  );
}
