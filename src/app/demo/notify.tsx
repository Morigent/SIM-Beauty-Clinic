import * as notifications from "expo-notifications";
import { AndroidImportance } from "expo-notifications";
import { Platform, View, Pressable, Text } from "react-native";

notifications.setNotificationHandler({
    handleNotification: async () => ({
        shouldShowAlert: true,
        shouldPlaySound: false,
        shouldSetBadge: false,
        shouldShowList: false,
        shouldShowBanner: true,
    }),
});

async function registerForPushNotificationsAsync() {
    if(Platform.OS === 'android'){
        await notifications.setNotificationChannelAsync('default', {
            name: 'default',
            importance: AndroidImportance.MAX,
        });
    }

    const { status: existingStatus } = await notifications.getPermissionsAsync();
    let finalStatus = existingStatus;

    if (existingStatus !== 'granted') {
        const { status } = await notifications.requestPermissionsAsync();
        finalStatus = status;
    }
}
export default function NotifyScreen() {
  return (
    <View>
      <Pressable onPress={registerForPushNotificationsAsync}>
        <Text>Register for push notifications</Text>
      </Pressable>
    </View>
  );
}