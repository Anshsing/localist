// @ts-nocheck
import { Ionicons } from '@expo/vector-icons';
import React from 'react';
import { Text, TouchableOpacity, View } from 'react-native';
import tw from 'twrnc';
import { RoleBaseThemeColor, useThemeColors } from '../color/theme-color';

const ControlledCheckbox = ({ value, onChange, size = 24, title='' }) => {
  const { bg, card2, text, border } = useThemeColors();

  return (
    <TouchableOpacity
      activeOpacity={0.8}
      onPress={() => onChange(!value)}
      style={tw`flex-row items-center`}
    >
      <View
         style={[
            tw`justify-center items-center rounded-md`,
            tw`${card2} ${border}`,
            { width: size, height: size, borderWidth: 1 }
         ]}
      >
         {value && (
            <Ionicons name="checkmark" size={size * 0.7} color={RoleBaseThemeColor('primary')} />
         )}
      </View>
      <Text style={tw`${text} ml-2 text-xs`}>{title}</Text>
    </TouchableOpacity>
  );
};

export default ControlledCheckbox;
