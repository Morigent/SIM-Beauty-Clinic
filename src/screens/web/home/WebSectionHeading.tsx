import { Animated, Text, View } from "react-native";
import { webSectionHeadingStyles as s } from "../../../theme/styles/web/webSectionHeading.styles";

export function WebSectionHeading({
  title,
  subtitle,
  lineAnim,
}: {
  title: string;
  subtitle?: string;
  lineAnim?: Animated.Value;
}) {
  return (
    <>
      <View style={s.row}>
        {lineAnim ? (
          <Animated.View
            style={[
              s.line,
              { transform: [{ scaleX: lineAnim }], transformOrigin: "right" },
            ]}
          />
        ) : (
          <View style={s.line} />
        )}
        <Text style={s.title}>{title}</Text>
        {lineAnim ? (
          <Animated.View
            style={[
              s.line,
              { transform: [{ scaleX: lineAnim }], transformOrigin: "left" },
            ]}
          />
        ) : (
          <View style={s.line} />
        )}
      </View>
      {subtitle ? <Text style={s.subtitle}>{subtitle}</Text> : null}
    </>
  );
}
