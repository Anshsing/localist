import React from 'react';
import { ActivityIndicator, View } from 'react-native';
import tw from 'twrnc';
import { ThemeColors } from '../color/theme-color';

interface LoadingSpinnerProps {
  size?: 'small' | 'large';
  color?: string;
  style?: any;
}

const LoadingSpinner: React.FC<LoadingSpinnerProps> = ({ 
  size = 'large', 
  color = ThemeColors.org,
  style 
}) => {
  return (
    <View style={[tw`flex-1 justify-center items-center`, style]}>
      <ActivityIndicator 
        size={size} 
        color={color} 
      />
    </View>
  );
};

export default LoadingSpinner;
