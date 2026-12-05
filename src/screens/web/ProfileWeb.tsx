import { View } from "react-native";
import { WebSubheader } from "../../components/WebSubheader";
import { webSubheaderStyles as s } from "../../theme/styles/components/webSubheader.styles";
import ProfileMobile from "../mobile/ProfileMobile";

export default function ProfileWeb() {
  return (
    <View style={s.screen}>
      <WebSubheader
        backHref="/user"
        backLabel="Booking"
        backIcon="calendar-check-outline"
      />
      <ProfileMobile />
    </View>
  );
}
