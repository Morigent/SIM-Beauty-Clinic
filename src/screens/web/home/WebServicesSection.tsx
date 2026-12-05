import type { RefObject } from "react";
import {
  ActivityIndicator,
  Animated,
  type NativeScrollEvent,
  type NativeSyntheticEvent,
  Pressable,
  ScrollView,
  type ScrollViewInstance,
  Text,
  View,
  type ViewInstance,
} from "react-native";
import { colors } from "../../../theme/tokens";
import type { LandingService } from "../../../utils/api/types";
import { WebSectionHeading } from "./WebSectionHeading";
import { webServicesStyles as s } from "../../../theme/styles/web/webServices.styles";

export function WebServicesSection({
  sectionRef,
  listRef,
  services,
  cardWidth,
  dataLoading,
  dataError,
  lineAnim,
  onLayoutY,
  onScroll,
  onRetry,
}: {
  sectionRef: RefObject<ViewInstance | null>;
  listRef: RefObject<ScrollViewInstance | null>;
  services: LandingService[];
  cardWidth: number;
  dataLoading: boolean;
  dataError: string | null;
  lineAnim: Animated.Value;
  onLayoutY: (y: number) => void;
  onScroll: (e: NativeSyntheticEvent<NativeScrollEvent>) => void;
  onRetry: () => void;
}) {
  return (
    <View
      ref={sectionRef}
      style={s.section}
      onLayout={(e) => onLayoutY(e.nativeEvent.layout.y)}
    >
      <WebSectionHeading
        title="Our Services"
        subtitle="Tailored treatments for your skin's unique needs"
        lineAnim={lineAnim}
      />

      {dataLoading && services.length === 0 ? (
        <ActivityIndicator color={colors.tanDark} style={s.loader} />
      ) : dataError && services.length === 0 ? (
        <View style={s.errorBox}>
          <Text style={s.errorText}>{dataError}</Text>
          <Pressable style={s.retryBtn} onPress={onRetry}>
            <Text style={s.retryText}>Retry loading</Text>
          </Pressable>
        </View>
      ) : null}

      <ScrollView
        ref={listRef}
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={s.listContent}
        onScroll={onScroll}
        scrollEventThrottle={16}
      >
        {services.map((service) => (
          <View key={service.id} style={[s.card, { width: cardWidth }]}>
            <View style={s.imageBox}>
              <Text style={s.emoji}>{service.emoji}</Text>
            </View>
            <Text style={s.label}>{service.label}</Text>
          </View>
        ))}
      </ScrollView>
    </View>
  );
}
