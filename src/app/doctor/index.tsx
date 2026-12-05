import { useLocalSearchParams } from "expo-router";
import { DoctorDetailScreen } from "../../screens/doctor/DoctorDetailScreen";

export default function DoctorDetailRoute() {
  const { id } = useLocalSearchParams<{ id?: string }>();
  return <DoctorDetailScreen doctorId={typeof id === "string" ? id : undefined} />;
}
