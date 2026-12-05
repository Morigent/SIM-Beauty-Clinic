import MaterialDesignIcons, {
  type MaterialDesignIconsIconName,
} from "@react-native-vector-icons/material-design-icons";
import { router, type Href } from "expo-router";
import { Pressable, Text, View } from "react-native";
import { colors } from "../theme/tokens";
import { webSubheaderStyles as s } from "../theme/styles/components/webSubheader.styles";

const HOME_HREF = "/" as Href;

export function WebSubheader({
  backHref,
  backLabel,
  backIcon,
}: {
  backHref: Href;
  backLabel: string;
  backIcon: MaterialDesignIconsIconName;
}) {
  return (
    <View style={s.wrapper}>
      <View style={s.inner}>
        <Pressable onPress={() => router.push(HOME_HREF)}>
          <Text style={s.brand}>LuxeDerm</Text>
        </Pressable>
        <Pressable style={s.backBtn} onPress={() => router.push(backHref)}>
          <MaterialDesignIcons
            name={backIcon}
            size={15}
            color={colors.inkSoft}
          />
          <Text style={s.backText}>{backLabel}</Text>
        </Pressable>
      </View>
    </View>
  );
}
