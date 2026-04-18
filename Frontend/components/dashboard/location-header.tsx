// @ts-nocheck
import { setLocation } from '@/redux/slices/locationSlice';
import { Ionicons } from '@expo/vector-icons';
import * as Location from 'expo-location';
import React, { useEffect, useState } from 'react';
import { ActivityIndicator, Text, TouchableOpacity, useColorScheme, View } from 'react-native';
import { useDispatch, useSelector } from 'react-redux';
import tw from 'twrnc';
import { useThemeColors } from '../color/theme-color';

const LocationHeader = () => {
  const mode = useColorScheme();
  const { bg, card, text, text2, card2 } = useThemeColors();
  const [locationName, setLocationName] = useState('');
  const [subLocation, setSubLocation] = useState('');
  const [loading, setLoading] = useState(true);
  const dispatch = useDispatch();
    const currentLocation = useSelector(state => state.location.currentLocation);


  useEffect(() => {
    (async () => {
      let { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== 'granted') {
        setLocationName('Permission denied');
        setLoading(false);
        return;
      }

      const loc = await Location.getCurrentPositionAsync({});
      const geocode = await Location.reverseGeocodeAsync({
        latitude: loc.coords.latitude,
        longitude: loc.coords.longitude,
      });

      if (geocode.length > 0) {
        const place = geocode[0];
        setLocationName(place.city || place.region || 'Unknown');
        setSubLocation(`${place.district || ''}, ${place.postalCode || ''}`);
        
        dispatch(setLocation({
          currentLocation: {
            city: place.city || place.region || 'Unknown',
            district: place.district || '',
            postalCode: place.postalCode || '',
            latitude: loc.coords.latitude,
            longitude: loc.coords.longitude,
          },
        }));
      }

      setLoading(false);
    })();
  }, []);

  return (
    <View>
      <TouchableOpacity style={tw`flex-row items-center justify-between bg-gray-50 rounded-2xl p-4 mb-6 ${card}`}>
        <View style={tw`flex-row items-center`}>
          <View style={tw`w-10 h-10 bg-teal-500 rounded-full items-center justify-center mr-3`}>
            <Ionicons name="location" size={20} color="white" />
          </View>
          <View>
            {loading ? (
              <ActivityIndicator size="small" color="gray" />
            ) : (
              <>
                <Text style={tw`${text} font-medium`}>
                  {currentLocation ? currentLocation?.currentLocation?.city : locationName}
                </Text>
                <Text style={tw`${text2} text-sm`}>
                  {currentLocation ? `${currentLocation?.currentLocation?.district}, ${currentLocation?.currentLocation?.postalCode}` : subLocation}
                </Text>
              </>
            )}
          </View>
        </View>
        <Ionicons name="chevron-forward" size={20} color="#6b7280" />
      </TouchableOpacity>
    </View>
  );
};

export default LocationHeader;
