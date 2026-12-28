import MaterialDesignIcons from "@react-native-vector-icons/material-design-icons";
import { Tabs } from "expo-router/js-tabs";
import { colors, fonts } from "../../theme/tokens";

export default function MobileTabsLayout() {
  return (
    <Tabs
      screenOptions={{
        tabBarActiveTintColor: colors.tanDark,
        tabBarInactiveTintColor: colors.muted,
        tabBarStyle: {
          backgroundColor: colors.white,
          borderTopColor: colors.creamDeep,
          borderTopWidth: 1,
        },
        tabBarLabelStyle: {
          fontFamily: fonts.bodyMedium,
          fontSize: 11,
        },
        headerStyle: {
          backgroundColor: colors.cream,
        },
        headerShadowVisible: false,
        headerTintColor: colors.inkSoft,
        headerTitleStyle: {
          fontFamily: fonts.heading,
          fontSize: 20,
        },
      }}
    >
      <Tabs.Screen
        name="index"
        options={{
          title: "Home",
          headerShown: false,
          tabBarIcon: ({ color, size, focused }) => (
            <MaterialDesignIcons
              name={focused ? "home-variant" : "home-variant-outline"}
              size={size}
              color={color}
            />
          ),
        }}
      />
      <Tabs.Screen
        name="user"
        options={{
          title: "Book",
          headerTitle: "Book Treatment",
          tabBarIcon: ({ color, size, focused }) => (
            <MaterialDesignIcons
              name={focused ? "calendar-check" : "calendar-check-outline"}
              size={size}
              color={color}
            />
          ),
        }}
      />
      <Tabs.Screen
        name="records"
        options={{
          title: "Records",
          headerTitle: "Medical Records",
          tabBarIcon: ({ color, size, focused }) => (
            <MaterialDesignIcons
              name={focused ? "clipboard-text" : "clipboard-text-outline"}
              size={size}
              color={color}
            />
          ),
        }}
      />
      <Tabs.Screen
        name="profile"
        options={{
          title: "Profile",
          headerTitle: "Profile",
          tabBarIcon: ({ color, size, focused }) => (
            <MaterialDesignIcons
              name={focused ? "account-circle" : "account-circle-outline"}
              size={size}
              color={color}
            />
          ),
        }}
      />
      <Tabs.Screen
        name="notifications"
        options={{
          title: "Alerts",
          headerTitle: "Notifications",
          tabBarIcon: ({ color, size, focused }) => (
            <MaterialDesignIcons
              name={focused ? "bell" : "bell-outline"}
              size={size}
              color={color}
            />
          ),
        }}
      />
    </Tabs>
  );
}
