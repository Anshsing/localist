import { Ionicons } from '@expo/vector-icons';
import React from 'react';
import {
  ScrollView,
  Text,
  TouchableOpacity,
  useColorScheme,
  useWindowDimensions,
  View,
} from 'react-native';
import tw from 'twrnc';
import { useThemeColors } from '../color/theme-color';

const Categories = () => {
  const categories = [
    { id: 1, name: 'Casual', icon: '🌿', bgColor: 'bg-[#4ab7b6]' },
    { id: 2, name: 'Formal', icon: '👔', bgColor: 'bg-blue-500' },
    { id: 3, name: 'Casual', icon: '👕', bgColor: 'bg-pink-500' },
    { id: 4, name: 'Sport', icon: '⚽', bgColor: 'bg-purple-500' },
  ];

  const mode = useColorScheme();
  const { width: screenWidth } = useWindowDimensions();
  const { text } = useThemeColors();

  const ITEM_SIZE = screenWidth * 0.25; // 25% of screen width for each category box
  const GAP = screenWidth * 0.04; // 4% gap between items

  return (
    <View style={tw`mb-6`}>
      <View style={tw`flex-row justify-between px-4 items-center mb-4`}>
        <Text style={tw`text-xl font-bold ${text}`}>Categories</Text>
        <TouchableOpacity>
          <Ionicons name="chevron-forward" size={20} color="#6b7280" />
        </TouchableOpacity>
      </View>

      <ScrollView horizontal showsHorizontalScrollIndicator={false}>
        <View style={tw`flex-row pl-4 pr-2`}>
          {categories.map((category) => (
            <TouchableOpacity
              key={category.id}
              style={[
                tw`${category.bgColor} rounded-2xl p-4 items-center justify-center`,
                {
                  width: ITEM_SIZE,
                  height: ITEM_SIZE,
                  marginRight: GAP,
                },
              ]}
            >
              <Text style={tw`text-5xl mb-1`}>{category.icon}</Text>
              <Text
                style={tw`text-white text-center font-medium`}
                numberOfLines={1}
              >
                {category.name}
              </Text>
            </TouchableOpacity>
          ))}
        </View>
      </ScrollView>
    </View>
  );
};

export default Categories;