import { ThemedText } from '@/components/ThemedText';
import React from 'react';
import { Image, TouchableOpacity, View } from 'react-native';
import tw from 'twrnc';
import { useThemeColors } from '../color/theme-color';

type Props = {
  name: string;
  avatar?: string;
  onApprove?: () => void;
  onReject?: () => void;
};

const PendingShopItem: React.FC<Props> = ({ name, avatar, onApprove, onReject }) => {
  const { card2, border, text } = useThemeColors();

  return (
    <View style={[tw`${card2} rounded-xl p-3 flex-row items-center justify-between mb-3`, tw`${border}`]}>
      <View style={tw`flex-row items-center`}> 
        <Image source={avatar ? { uri: avatar } : require('@/assets/images/products/product1.png')} style={tw`w-12 h-12 rounded-md mr-3`} />
        <ThemedText style={tw`text-base font-semibold ${text}`}>{name}</ThemedText>
      </View>

      <View style={tw`flex-row items-center`}> 
        <TouchableOpacity onPress={onApprove} style={tw`w-9 h-9 rounded-full items-center justify-center border border-gray-300 mr-2 bg-white`}>
          <ThemedText style={tw`text-gray-600`}>✓</ThemedText>
        </TouchableOpacity>

        <TouchableOpacity onPress={onReject} style={tw`w-9 h-9 rounded-full items-center justify-center border border-gray-300 bg-white`}>
          <ThemedText style={tw`text-gray-600`}>✕</ThemedText>
        </TouchableOpacity>
      </View>
    </View>
  );
};

export default PendingShopItem;
