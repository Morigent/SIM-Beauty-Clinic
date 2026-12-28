import { View } from "react-native";
import { WebSubheader } from "../../components/WebSubheader";
import { webSubheaderStyles as s } from "../../theme/styles/components/webSubheader.styles";
import RecordsMobile from "../mobile/RecordsMobile";

export default function RecordsWeb() {
  return (
    <View style={s.screen}>
      <WebSubheader
        backHref="/profile"
        backLabel="Profile"
        backIcon="account-circle-outline"
      />
      <RecordsMobile />
    </View>
  );
}
