import React from 'react';
import { Animated, Text, TouchableOpacity, View } from 'react-native';
import tw from 'twrnc';
import { useThemeColors } from '../color/theme-color';

interface StatCardProps {
  value: string | number;
  label: string;
  onPress?: () => void;
}

const StatCard: React.FC<StatCardProps> = ({ value, label, onPress }) => {
  const scaleValue = React.useRef(new Animated.Value(1)).current;
  const { bg, text, card, card2 } = useThemeColors();

  const handlePressIn = () => {
    Animated.spring(scaleValue, {
      toValue: 0.95,
      useNativeDriver: true,
    }).start();
  };

  const handlePressOut = () => {
    Animated.spring(scaleValue, {
      toValue: 1,
      friction: 3,
      tension: 40,
      useNativeDriver: true,
    }).start();
  };

  const CardComponent = onPress ? TouchableOpacity : View;
  
  return (
    <Animated.View 
      style={[
        tw`flex-1 mx-6`,
        { transform: [{ scale: scaleValue }] }
      ]}
    >
      <CardComponent
         onPress={onPress}
         onPressIn={onPress ? handlePressIn : undefined}
         onPressOut={onPress ? handlePressOut : undefined}
         style={[
            tw`${card} rounded-xl p-4 items-center justify-center min-h-20`,
            // { backgroundColor: ThemeColors.light }
         ]}
         activeOpacity={onPress ? 1 : 1}
      >
         <Text style={[tw`text-3xl font-bold mb-1 ${text}`,]}>
            {value}
         </Text>
      </CardComponent>
      <Text style={[tw`${text} text-sm mt-3 font-bold text-center`]}>
         {label}
      </Text>
    </Animated.View>
  );
};

export default StatCard;
