import { useState } from "react";
import { Animated, Pressable, Text, View } from "react-native";
import { navbarStyles as s } from "../theme/styles/components/navbar.styles";

export function NavLink({
  label,
  isActive,
  onPress,
}: {
  label: string;
  isActive: boolean;
  onPress: () => void;
}) {
  const [hovered, setHovered] = useState(false);
  const [scale] = useState(() => new Animated.Value(1));

  const bounceTo = (toValue: number, speed: number, bounciness: number) => {
    Animated.spring(scale, {
      toValue,
      useNativeDriver: true,
      speed,
      bounciness,
    }).start();
  };

  return (
    <Pressable
      onPress={onPress}
      onPressIn={() => bounceTo(0.85, 30, 10)}
      onPressOut={() => bounceTo(1, 20, 14)}
      onHoverIn={() => setHovered(true)}
      onHoverOut={() => setHovered(false)}
      style={s.linkPressable}
      accessibilityRole="menuitem"
    >
      <Animated.View style={{ transform: [{ scale }] }}>
        <Text
          style={[
            s.link,
            isActive && s.linkActive,
            hovered && !isActive && s.linkHovered,
          ]}
        >
          {label}
        </Text>
        <View
          style={[
            s.linkUnderline,
            (isActive || hovered) && s.linkUnderlineVisible,
          ]}
        />
      </Animated.View>
    </Pressable>
  );
}

export function MobileMenuItem({
  label,
  isActive,
  isLast,
  onPress,
}: {
  label: string;
  isActive: boolean;
  isLast: boolean;
  onPress: () => void;
}) {
  const [scale] = useState(() => new Animated.Value(1));

  const bounceTo = (toValue: number, speed: number, bounciness: number) => {
    Animated.spring(scale, {
      toValue,
      useNativeDriver: true,
      speed,
      bounciness,
    }).start();
  };

  return (
    <Pressable
      onPress={onPress}
      onPressIn={() => bounceTo(0.95, 30, 8)}
      onPressOut={() => bounceTo(1, 20, 12)}
      style={({ pressed }) => [
        s.mobileMenuItem,
        !isLast && s.mobileMenuItemBorder,
        pressed && s.mobileMenuItemPressed,
      ]}
      accessibilityRole="menuitem"
    >
      <Animated.View style={[s.mobileMenuRow, { transform: [{ scale }] }]}>
        <View style={[s.mobileMenuDot, isActive && s.mobileMenuDotActive]} />
        <Text style={[s.mobileMenuText, isActive && s.mobileMenuTextActive]}>
          {label}
        </Text>
      </Animated.View>
    </Pressable>
  );
}

export function HamburgerIcon({ open }: { open: boolean }) {
  return (
    <View style={s.hamburgerRoot}>
      <View style={[s.hamburgerBar, open && s.hamburgerBar1Open]} />
      <View style={[s.hamburgerBar, open && s.hamburgerBarMidOpen]} />
      <View style={[s.hamburgerBar, open && s.hamburgerBar3Open]} />
    </View>
  );
}
