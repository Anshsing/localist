import { ThemedText } from '@/components/ThemedText';
import React from 'react';
import { FlatList, View } from 'react-native';
import tw from 'twrnc';
import OrderItem from './order-item';

type Order = {
  id: string;
  title: string;
  date: string;
  amount?: string;
};

const OrdersList: React.FC<{ data: Order[] }> = ({ data }) => {
  return (
    <View style={tw`mt-3`}>
      <ThemedText type="subtitle">Previous Orders</ThemedText>

      <FlatList
        data={data}
        keyExtractor={(i) => i.id}
        renderItem={({ item }) => <OrderItem item={item} />}
        contentContainerStyle={tw`pt-2`}
        showsVerticalScrollIndicator={false}
      />
    </View>
  );
};

export default OrdersList;
