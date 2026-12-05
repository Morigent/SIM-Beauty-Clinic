import { useState } from "react";
import { Pressable, Text, useWindowDimensions, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { navbarStyles as s } from "../theme/styles/components/navbar.styles";
import { HamburgerIcon, MobileMenuItem, NavLink } from "./NavbarItems";

export interface NavbarProps {
  activeKey?: string;
  onNavPress?: (key: string) => void;
  onSignInPress?: () => void;
  brandName?: string;
}

const NAV_ITEMS = [
  { key: "home", label: "Home" },
  { key: "our-service", label: "Our Service" },
  { key: "testimonial", label: "Testimonial" },
  { key: "doctors", label: "Doctors" },
  { key: "contact", label: "Contact" },
];

const DESKTOP_BREAKPOINT = 768;

export default function Navbar({
  activeKey = "home",
  onNavPress,
  onSignInPress,
  brandName = "LuxeDerm",
}: NavbarProps) {
  const [menuOpen, setMenuOpen] = useState(false);
  const { width } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const isDesktop = width >= DESKTOP_BREAKPOINT;

  const handleNavPress = (key: string) => {
    onNavPress?.(key);
    setMenuOpen(false);
  };

  return (
    <View
      style={[
        s.wrapper,
        {
          paddingTop: insets.top,
          paddingLeft: insets.left,
          paddingRight: insets.right,
        },
      ]}
    >
      <View style={s.bar}>
        <View style={s.logoBlock}>
          <Text style={s.logo}>{brandName}</Text>
        </View>

        {isDesktop ? (
          <View style={s.links}>
            {NAV_ITEMS.map((item) => (
              <NavLink
                key={item.key}
                label={item.label}
                isActive={activeKey === item.key}
                onPress={() => handleNavPress(item.key)}
              />
            ))}
          </View>
        ) : null}

        <View style={s.rightControls}>
          <Pressable
            onPress={onSignInPress}
            style={({ pressed }) => [s.signInBtn, pressed && s.signInBtnPressed]}
            accessibilityRole="button"
            accessibilityLabel="Sign in"
          >
            <Text style={s.signInText}>Sign In</Text>
          </Pressable>
          {!isDesktop ? (
            <Pressable
              onPress={() => setMenuOpen((v) => !v)}
              style={s.hamburger}
              accessibilityRole="button"
              accessibilityLabel={menuOpen ? "Close menu" : "Open menu"}
            >
              <HamburgerIcon open={menuOpen} />
            </Pressable>
          ) : null}
        </View>
      </View>

      {menuOpen && !isDesktop ? (
        <View style={s.mobileMenu}>
          {NAV_ITEMS.map((item, idx) => (
            <MobileMenuItem
              key={item.key}
              label={item.label}
              isActive={activeKey === item.key}
              isLast={idx === NAV_ITEMS.length - 1}
              onPress={() => handleNavPress(item.key)}
            />
          ))}
          <Pressable
            onPress={() => {
              onSignInPress?.();
              setMenuOpen(false);
            }}
            style={({ pressed }) => [
              s.mobileSignInBtn,
              pressed && s.mobileSignInPressed,
            ]}
          >
            <Text style={s.mobileSignInText}>Sign In</Text>
          </Pressable>
        </View>
      ) : null}
    </View>
  );
}
