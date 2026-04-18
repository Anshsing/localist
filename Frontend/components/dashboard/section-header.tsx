import React from 'react';
import { Text, View } from 'react-native';
import tw from 'twrnc';
import { useThemeColors } from '../color/theme-color';

interface SectionHeaderProps {
  title: string;
  subtitle?: string;
}

const SectionHeader: React.FC<SectionHeaderProps> = ({ title, subtitle }) => {
   const { bg, text, card, card2, text2 } = useThemeColors();
   
  return (
    <View style={tw`mb-4`}>
      <Text style={[tw`text-lg font-bold ${text}`]}>{title}</Text>
      {subtitle && (
        <Text style={[tw`text-sm mt-1 ${text2}`]}>
          {subtitle}
        </Text>
      )}
    </View>
  );
};

export default SectionHeader;
