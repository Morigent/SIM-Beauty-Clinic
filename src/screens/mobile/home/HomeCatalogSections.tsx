import MaterialDesignIcons from "@react-native-vector-icons/material-design-icons";
import { Image } from "expo-image";
import { router } from "expo-router";
import { Pressable, ScrollView, Text, View } from "react-native";
import { homeCatalogSectionsStyles as s } from "../../../theme/styles/mobile/homeCatalogSections.styles";
import { colors } from "../../../theme/tokens";
import type {
  Doctor,
  LandingTestimonial,
  QuoteItem,
  Treatment,
} from "../../../utils/api/types";

export function HomeTreatmentsSection({
  treatments,
}: {
  treatments: Treatment[];
}) {
  if (treatments.length === 0) return null;
  return (
    <View style={s.sectionWrap}>
      <View style={s.sectionHeader}>
        <View>
          <Text style={s.sectionEyebrow}>Curated Care</Text>
          <Text style={s.sectionTitle}>Treatments</Text>
        </View>
        <Pressable onPress={() => router.push("/user")}>
          <Text style={s.sectionLink}>See all →</Text>
        </Pressable>
      </View>
      <View style={s.treatmentGrid}>
        {treatments.map((item) => (
          <Pressable
            key={item.id}
            onPress={() =>
              router.push({
                pathname: "/user",
                params: { treatment: item.id },
              })
            }
            style={({ pressed }) => [s.treatmentCard, pressed && s.pressed]}
          >
            <View style={s.treatmentTopRow}>
              <View style={s.treatmentIcon}>
                <MaterialDesignIcons
                  name={item.icon}
                  size={18}
                  color={colors.tanDark}
                />
              </View>
              <Text style={s.treatmentDuration}>{item.duration}</Text>
            </View>
            <Text style={s.treatmentName} numberOfLines={1}>
              {item.name}
            </Text>
            <Text style={s.treatmentPrice}>{item.price}</Text>
          </Pressable>
        ))}
      </View>
    </View>
  );
}

export function HomeSpecialistsSection({ doctors }: { doctors: Doctor[] }) {
  if (doctors.length === 0) return null;
  return (
    <View style={s.sectionWrap}>
      <View style={s.sectionHeader}>
        <View>
          <Text style={s.sectionEyebrow}>Medical Team</Text>
          <Text style={s.sectionTitle}>Our Specialists</Text>
        </View>
      </View>
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={s.horizontalList}
      >
        {doctors.map((doctor) => (
          <Pressable
            key={doctor.id}
            onPress={() =>
              router.push({ pathname: "/doctors", params: { id: doctor.id } })
            }
            style={({ pressed }) => [s.doctorCard, pressed && s.pressed]}
          >
            <Image
              style={s.doctorPhoto}
              source={doctor.image}
              contentFit="cover"
            />
            <Text style={s.doctorName} numberOfLines={1}>
              {doctor.name}
            </Text>
            <Text style={s.doctorSpecialty} numberOfLines={1}>
              {doctor.specialty}
            </Text>
          </Pressable>
        ))}
      </ScrollView>
    </View>
  );
}

export function HomeStoriesAndQuote({
  testimonials,
  activeQuote,
  hasMultipleQuotes,
  onNextQuote,
}: {
  testimonials: LandingTestimonial[];
  activeQuote: QuoteItem | null;
  hasMultipleQuotes: boolean;
  onNextQuote: () => void;
}) {
  return (
    <>
      {testimonials.length > 0 ? (
        <View style={s.sectionWrap}>
          <View style={s.sectionHeader}>
            <View>
              <Text style={s.sectionEyebrow}>Real Experiences</Text>
              <Text style={s.sectionTitle}>Our Stories</Text>
            </View>
          </View>
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={s.horizontalList}
          >
            {testimonials.map((item) => (
              <View key={item.id} style={s.storyCard}>
                <View style={s.storyTopRow}>
                  <Text style={s.storyMark}>“</Text>
                  <View style={s.storyRatingPill}>
                    <Text style={s.storyStar}>★ {item.rating}.0</Text>
                  </View>
                </View>

                <Text style={s.storyQuoteBody} numberOfLines={4}>
                  {item.text}
                </Text>

                <View style={s.storySignatureRow}>
                  <View style={s.storyAvatar}>
                    <Text style={s.storyAvatarText}>{item.initials}</Text>
                  </View>
                  <View style={s.storyAuthorCopy}>
                    <Text style={s.storyAuthor}>{item.name}</Text>
                    <Text style={s.storyService} numberOfLines={1}>
                      {item.service}
                    </Text>
                  </View>
                </View>
              </View>
            ))}
          </ScrollView>
        </View>
      ) : null}

      {activeQuote ? (
        <View style={s.quoteCard}>
          <Text style={s.quoteKicker}>Skin Journal Note</Text>
          <Text style={s.quoteText}>“{activeQuote.quote}”</Text>
          <View style={s.quoteFooter}>
            <Text style={s.quoteAuthor}>— {activeQuote.author}</Text>
            {hasMultipleQuotes ? (
              <Pressable style={s.quoteNextBtn} onPress={onNextQuote}>
                <Text style={s.quoteNextText}>Next note →</Text>
              </Pressable>
            ) : null}
          </View>
        </View>
      ) : null}
    </>
  );
}
