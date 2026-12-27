import { Image } from "expo-image";
import { router } from "expo-router";
import type { RefObject } from "react";
import {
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
import type { Doctor } from "../../../utils/api/types";
import { WebSectionHeading } from "./WebSectionHeading";
import { webDoctorsStyles as s } from "../../../theme/styles/web/webDoctors.styles";

export function WebDoctorsSection({
  sectionRef,
  listRef,
  doctors,
  cardAnims,
  cardWidth,
  onLayoutY,
  onScroll,
}: {
  sectionRef: RefObject<ViewInstance | null>;
  listRef: RefObject<ScrollViewInstance | null>;
  doctors: Doctor[];
  cardAnims: Animated.Value[];
  cardWidth: number;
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
        title="Our Doctors"
        subtitle="Certified specialists who care for every skin type"
      />
      <ScrollView
        ref={listRef}
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={s.listContent}
        onScroll={onScroll}
        scrollEventThrottle={16}
      >
        {doctors.map((doctor, index) => {
          const anim = cardAnims[index];
          return (
            <Animated.View
              key={doctor.id}
              style={[
                s.cardSlot,
                {
                  width: cardWidth,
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
                },
              ]}
            >
              <Pressable
                accessibilityRole="button"
                accessibilityLabel={`View ${doctor.name}`}
                onPress={() =>
                  router.push({
                    pathname: "/doctors",
                    params: { id: doctor.id },
                  })
                }
                style={({ pressed }) => [s.card, pressed && s.cardPressed]}
              >
                <Image
                  style={s.photo}
                  source={doctor.image}
                  contentFit="cover"
                />
                <Text style={s.name}>{doctor.name}</Text>
                <Text style={s.specialty}>{doctor.specialty}</Text>
              </Pressable>
            </Animated.View>
          );
        })}
      </ScrollView>
    </View>
  );
}
