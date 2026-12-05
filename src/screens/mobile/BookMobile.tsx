import { useLocalSearchParams } from "expo-router";
import { useRef, useState } from "react";
import {
  ActivityIndicator,
  Pressable,
  ScrollView,
  type ScrollViewInstance,
  Text,
  View,
} from "react-native";
import { bookMobileStyles as s } from "../../theme/styles/mobile/bookMobile.styles";
import { colors } from "../../theme/tokens";
import {
  BookingProgressStrip,
  StickyBookingFooter,
} from "./book/BookingChrome";
import { ConfirmBookingModal } from "./book/ConfirmBookingModal";
import {
  BookingModeSwitcher,
  DoctorPicker,
  TreatmentPicker,
} from "./book/DoctorAndTreatmentPickers";
import { SchedulePicker } from "./book/SchedulePicker";
import { UpcomingBookingCard } from "./book/UpcomingBookingCard";
import { useBookingFlow } from "./book/useBookingFlow";

export default function BookMobile() {
  const params = useLocalSearchParams<{ treatment?: string }>();
  const requestedTreatment =
    typeof params.treatment === "string" ? params.treatment : "";

  const [scheduleY, setScheduleY] = useState(0);
  const scrollRef = useRef<ScrollViewInstance>(null);

  const flow = useBookingFlow(requestedTreatment, () => {
    scrollRef.current?.scrollTo({
      y: Math.max(scheduleY - 24, 0),
      animated: true,
    });
  });

  const { doctor, treatment } = flow;

  return (
    <View style={s.screen}>
      <ScrollView ref={scrollRef} contentContainerStyle={s.scrollContent}>
        {flow.appointment &&
        flow.appointmentDoctor &&
        flow.appointmentTreatment ? (
          <UpcomingBookingCard
            appointment={flow.appointment}
            doctor={flow.appointmentDoctor}
            treatment={flow.appointmentTreatment}
            exportingPdf={flow.exportingPdf}
            onSharePdf={flow.handleShareBookingPdf}
            onCancel={flow.handleCancelUpcoming}
          />
        ) : null}

        {flow.catalogLoading ? (
          <View style={s.stateCard}>
            <ActivityIndicator color={colors.tanDark} />
            <Text style={s.stateSubtitle}>
              Loading specialists & treatments from Supabase…
            </Text>
          </View>
        ) : flow.catalogError ? (
          <View style={s.warningCard}>
            <Text style={s.warningText}>{flow.catalogError}</Text>
            <Pressable style={s.retryBtn} onPress={flow.retryInitialData}>
              <Text style={s.retryText}>Retry</Text>
            </Pressable>
          </View>
        ) : flow.doctors.length === 0 || flow.treatments.length === 0 ? (
          <View style={s.warningCard}>
            <Text style={s.warningText}>
              No doctors or treatments available yet in Supabase.
            </Text>
          </View>
        ) : (
          <>
            <BookingProgressStrip
              mode={flow.mode}
              doctor={doctor}
              treatment={treatment}
              canBookSelected={flow.canBookSelected}
              slot={flow.slot}
            />

            <BookingModeSwitcher mode={flow.mode} onChange={flow.setMode} />

            <View style={s.sectionBlock}>
              <View style={s.stepHeader}>
                <View style={s.stepTitleWrap}>
                  <Text style={s.stepEyebrow}>Step 01</Text>
                  <Text style={s.stepTitle}>
                    {flow.mode === "doctor"
                      ? "Choose a specialist"
                      : "Choose a treatment"}
                  </Text>
                </View>
              </View>

              {flow.mode === "doctor" ? (
                <DoctorPicker
                  doctors={flow.doctors}
                  selectedId={doctor?.id ?? ""}
                  onSelect={flow.pickDoctor}
                />
              ) : (
                <TreatmentPicker
                  treatments={flow.treatments}
                  selectedId={treatment?.id ?? ""}
                  onSelect={flow.pickTreatment}
                />
              )}
            </View>

            <View style={s.sectionBlock}>
              <View style={s.stepHeader}>
                <View style={s.stepTitleWrap}>
                  <Text style={s.stepEyebrow}>Step 02</Text>
                  <Text style={s.stepTitle}>
                    {flow.mode === "doctor"
                      ? "Choose a treatment"
                      : "Choose a specialist"}
                  </Text>
                </View>
              </View>

              {flow.mode === "doctor" ? (
                !doctor ? (
                  <View style={s.hintCard}>
                    <Text style={s.hintText}>
                      Tap a specialist above to see treatments they perform.
                    </Text>
                  </View>
                ) : flow.doctorTreatments.length > 0 ? (
                  <TreatmentPicker
                    treatments={flow.doctorTreatments}
                    selectedId={treatment?.id ?? ""}
                    onSelect={flow.pickTreatment}
                  />
                ) : (
                  <View style={s.hintCard}>
                    <Text style={s.hintText}>
                      No treatments currently assigned to this specialist.
                    </Text>
                  </View>
                )
              ) : !treatment ? (
                <View style={s.hintCard}>
                  <Text style={s.hintText}>
                    Tap a treatment above to see qualified specialists.
                  </Text>
                </View>
              ) : (
                <DoctorPicker
                  doctors={flow.capableDoctors}
                  selectedId={doctor?.id ?? ""}
                  onSelect={flow.pickDoctor}
                />
              )}
            </View>

            <View style={s.sectionBlock}>
              <View style={s.stepHeader}>
                <View style={s.stepTitleWrap}>
                  <Text style={s.stepEyebrow}>Step 03</Text>
                  <Text style={s.stepTitle}>Pick date & time</Text>
                </View>
              </View>

              {flow.canBookSelected ? (
                <SchedulePicker
                  days={flow.days}
                  dayIndex={flow.dayIndex}
                  selectedSlot={flow.slot}
                  scheduleSlots={flow.scheduleSlots}
                  bookedSlots={flow.bookedSlots}
                  slotsLoading={flow.slotsLoading}
                  nowMs={flow.nowMs}
                  warning={flow.warning}
                  onLayoutY={setScheduleY}
                  onSelectDay={flow.selectDay}
                  onSelectSlot={flow.selectSlot}
                />
              ) : (
                <View style={s.hintCard}>
                  <Text style={s.hintText}>
                    Complete Steps 01 and 02 to view open appointment slots.
                  </Text>
                </View>
              )}
            </View>
          </>
        )}
      </ScrollView>

      {!flow.catalogLoading &&
      flow.doctors.length > 0 &&
      flow.treatments.length > 0 ? (
        <StickyBookingFooter
          doctor={doctor}
          treatment={treatment}
          canBookSelected={flow.canBookSelected}
          selectedDay={flow.selectedDay}
          slot={flow.slot}
          onPressConfirm={flow.requestSchedule}
        />
      ) : null}

      <ConfirmBookingModal
        visible={flow.confirmOpen}
        clinic={flow.clinic}
        doctor={doctor}
        treatment={treatment}
        selectedDay={flow.selectedDay}
        slot={flow.slot}
        submitting={flow.submitting}
        onClose={() => flow.setConfirmOpen(false)}
        onConfirm={flow.acceptBooking}
      />
    </View>
  );
}
