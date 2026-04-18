// @ts-nocheck
import { FontAwesome, Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import React from 'react';
import { Text, TouchableOpacity, View } from 'react-native';
import tw from 'twrnc';
import { RoleBaseThemeColor, useThemeColors } from '../color/theme-color';
import { useGlobalContext } from '../providers/auth-provider';

const DashHeader = () => {
  const router = useRouter();
  const { logout, IsLogin } = useGlobalContext()
  const { bg, text, text2 } = useThemeColors();

  return (
    <View style={tw`flex-row justify-between items-center mb-6 pt-6`}>
      <View style={tw`flex-row items-center`}>
        <TouchableOpacity activeOpacity={0.7} style={tw`w-8 h-8 bg-[${RoleBaseThemeColor('secondary')}] rounded-full items-center justify-center mr-3`} onPress={() => router.push('/profile')}>
          <FontAwesome name="user" size={24} color="white" />
        </TouchableOpacity>
        <View>
          {/* <Text style={tw`text-${text2} text-sm`}>Welcome to</Text> */}
          <Text style={tw`text-orange-400 text-lg font-bold`}>Localist</Text>
        </View>
      </View>
      
      <View style={tw`flex-row items-center`}>
        <Text style={tw`text-gray-600 mr-2`}>Eng</Text>
        <Ionicons name="chevron-down" size={16} color="#6b7280" />
        <TouchableOpacity style={tw`ml-4`} onPress={() => console.log('Notifications pressed')}>
          <View style={tw`w-6 h-6 bg-red-400 rounded-full items-center justify-center`}>
            <Ionicons name="notifications" size={14} color="white" />
          </View>
        </TouchableOpacity>
        {IsLogin && (
          <TouchableOpacity style={tw`ml-4`} onPress={logout}>
            <View style={tw`w-6 h-6 bg-[${RoleBaseThemeColor('primary')}] rounded-full items-center justify-center`}>
              <Ionicons name="log-out" size={15} color="white" />
            </View>
          </TouchableOpacity>
        )}
      </View>
    </View>
  );
};

export default DashHeader;