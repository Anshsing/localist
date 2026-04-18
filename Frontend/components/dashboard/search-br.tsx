import { Ionicons } from '@expo/vector-icons';
import React from 'react';
import { TextInput, TouchableOpacity, useColorScheme, View } from 'react-native';
import tw from 'twrnc';
import { useThemeColors } from '../color/theme-color';

const SearchBar = () => {
  const mode = useColorScheme();
  const isDark = mode === 'dark';
  const isLight = mode === 'light';
  
  const { bg, card, text, text2, card2 } = useThemeColors();
  
  return (
    <View style={tw`flex-row items-center ${card} rounded-2xl p-4 mb-6`}>
      <Ionicons name="search" size={20} color="#9ca3af" style={tw`mr-3`} />
      <TextInput
        placeholder="Search Anything..."
        placeholderTextColor="#9ca3af"
        style={tw`flex-1 ${text2} text-base`}
      />
      <TouchableOpacity>
        <Ionicons name="mic" size={20} color="#14b8a6" />
      </TouchableOpacity>
    </View>
  );
};

export default SearchBar;