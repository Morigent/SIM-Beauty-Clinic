import { type Href } from "expo-router";
import { View } from "react-native";
import { WebSubheader } from "../../components/WebSubheader";
import { webSubheaderStyles as s } from "../../theme/styles/components/webSubheader.styles";
import BookMobile from "../mobile/BookMobile";

const HOME_HREF = "/" as Href;

export default function BookWeb() {
  return (
    <View style={s.screen}>
      <WebSubheader
        backHref={HOME_HREF}
        backLabel="Home"
        backIcon="arrow-left"
      />
      <BookMobile />
    </View>
  );
}
