import { Ionicons } from '@expo/vector-icons';
import React from 'react';
import { Image, Text, TouchableOpacity, View } from 'react-native';
import tw from 'twrnc';
import { useThemeColors } from '../color/theme-color';

interface TrendingCardProps {
  title: string;
  image?: any;
  onPress?: () => void;
}

const TrendingCard: React.FC<TrendingCardProps> = ({ title, image, onPress }) => {
   const { bg, text, card, card2 } = useThemeColors();
  return (
    <TouchableOpacity
      onPress={onPress}
      style={[
        tw`bg-gray-100 rounded-xl p-2 flex-row items-center justify-between mb-3 ${card}`,
      ]}
      activeOpacity={0.7}
    >
      <View style={tw`flex-row items-center flex-1`}>
         {image ? (
            <Image source={image} style={tw`w-16 h-16 rounded-lg mr-3`} resizeMode="cover" />
         ) : (
            <View style={[tw`w-16 h-16 rounded-lg mr-3 items-center justify-center ${card2}`]}>
               <Ionicons name="trending-up" size={24} style={tw`${text}`} />
            </View>
         )}
        
         <Text style={[tw`text-base font-medium flex-1 ${text}`]}>
            {title}
         </Text>
      </View>
      
      <Ionicons 
        name="chevron-forward" 
        size={20} 
        style={tw`${text}`}
      //   color={ThemeColors.lighttxt} 
      />
    </TouchableOpacity>
  );
};

export default TrendingCard;
