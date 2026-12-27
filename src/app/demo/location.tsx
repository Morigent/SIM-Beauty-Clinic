import * as Loc from 'expo-location';
import { useState } from 'react';
import { View, Text, Pressable } from 'react-native';

export default function Location() {
    const [location, setLocation] = useState<Loc.LocationObject | null>(null);

    async function getLocation(){
        const location = await Loc.requestForegroundPermissionsAsync();
        const status = location.status;

        if (status !== 'granted') {
            alert('Permission to access location was denied');
            return;
        }
        setLocation(await Loc.getCurrentPositionAsync({ accuracy: Loc.Accuracy.Highest }));
    }
    
    return (
        <View>
            <Text>Location</Text>
            
            <Pressable onPress={getLocation}>
                <Text>Get Location</Text>
            </Pressable>

            <Text>Latitude</Text>

            <Text>{location?.coords.latitude}</Text>

            <Text>Longitude</Text>
            
            <Text>{location?.coords.longitude}</Text>

            <Text>Presicion</Text>

            <Text>{location?.coords.accuracy}</Text>
        </View>
    )


}