import type { RefObject } from "react";
import {
  Animated,
  type NativeScrollEvent,
  type NativeSyntheticEvent,
  ScrollView,
  type ScrollViewInstance,
  Text,
  View,
  type ViewInstance,
} from "react-native";
import type { LandingTestimonial } from "../../../utils/api/types";
import { WebSectionHeading } from "./WebSectionHeading";
import { webTestimonialsStyles as s } from "../../../theme/styles/web/webTestimonials.styles";

export function WebTestimonialsSection({
  sectionRef,
  listRef,
  testimonials,
  cardWidth,
  lineAnim,
  onLayoutY,
  onScroll,
}: {
  sectionRef: RefObject<ViewInstance | null>;
  listRef: RefObject<ScrollViewInstance | null>;
  testimonials: LandingTestimonial[];
  cardWidth: number;
  lineAnim: Animated.Value;
  onLayoutY: (y: number) => void;
  onScroll: (e: NativeSyntheticEvent<NativeScrollEvent>) => void;
}) {
  return (
    <View
      ref={sectionRef}
      style={s.section}
      onLayout={(e) => onLayoutY(e.nativeEvent.layout.y)}
    >
      <WebSectionHeading
        title="Testimonials"
        subtitle="Real results, real stories from our clients"
        lineAnim={lineAnim}
      />
      <ScrollView
        ref={listRef}
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={s.listContent}
        onScroll={onScroll}
        scrollEventThrottle={16}
      >
        {testimonials.map((item) => (
          <View key={item.id} style={[s.card, { width: cardWidth }]}>
            <View style={s.avatar}>
              <Text style={s.avatarText}>{item.initials}</Text>
            </View>
            <View style={s.starsRow}>
              {Array.from({ length: 5 }).map((_, i) => (
                <Text
                  key={i}
                  style={[s.star, i < item.rating ? s.starFilled : s.starEmpty]}
                >
                  ★
                </Text>
              ))}
            </View>
            <Text style={s.text}>&ldquo;{item.text}&rdquo;</Text>
            <Text style={s.author}>{item.name}</Text>
            <Text style={s.service}>{item.service}</Text>
          </View>
        ))}
      </ScrollView>
    </View>
  );
}
