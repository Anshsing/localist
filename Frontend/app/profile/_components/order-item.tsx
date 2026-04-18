import { ThemedText } from '@/components/ThemedText';
import { useThemeColor } from '@/hooks/useThemeColor';
import React from 'react';
import { TouchableOpacity, View } from 'react-native';
import tw from 'twrnc';

type Order = {
  id: string;
  title: string;
  date: string;
  amount?: string;
};

const OrderItem: React.FC<{ item: Order; onPress?: () => void }> = ({ item, onPress }) => {
  const card = useThemeColor({}, 'background');

  return (
    <TouchableOpacity style={[{ backgroundColor: card }, tw`flex-row justify-between p-3 rounded-xl my-1 items-center`]} onPress={onPress} activeOpacity={0.7}>
      <View style={tw`flex-1`}>
        <ThemedText type="defaultSemiBold">{item.title}</ThemedText>
        <ThemedText type="subtitle" style={tw`text-xs mt-1`}>{item.date}</ThemedText>
      </View>

      <ThemedText style={tw`text-base font-semibold`}>{item.amount ?? ''}</ThemedText>
    </TouchableOpacity>
  );
};

export default OrderItem;
