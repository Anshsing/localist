// @ts-nocheck
import { ThemedText } from '@/components/ThemedText';
import { useRouter } from 'expo-router';
import React from 'react';
import { ScrollView, TouchableOpacity, View } from 'react-native';
import tw from 'twrnc';
import { useThemeColors } from '../color/theme-color';
import PendingShopItem from './pending-shop-item';

const sample = [
  { id: 's1', name: 'Momo garments', avatar: null },
  { id: 's2', name: 'Momo garments', avatar: null },
  { id: 's3', name: 'Momo garments', avatar: null },
];

const AdminDashboard = () => {
  const { card, card2, text, text2, border } = useThemeColors();
  const router = useRouter();

  return (
    <ScrollView contentContainerStyle={tw`p-4`}>
      <ThemedText type="title" style={tw`mb-4`}>Welcome Admin</ThemedText>

      <ThemedText type="subtitle" style={tw`mb-3`}>Pending shops</ThemedText>

      {sample.map((s) => (
        <PendingShopItem key={s.id} name={s.name} avatar={s.avatar ?? undefined} onApprove={() => {}} onReject={() => {}} />
      ))}

      <View style={tw`flex flex-row justify-start`}>
        <TouchableOpacity style={tw`flex-row border ${border} w-fit items-center mt-2 mb-6 px-3 py-1 rounded-md`} activeOpacity={0.85}>
            <ThemedText style={tw`mr-2 text-base`}>View More</ThemedText>
            <ThemedText style={tw`text-2xl`}>›</ThemedText>
        </TouchableOpacity>
      </View>

      <TouchableOpacity style={[tw`flex flex-row justify-between rounded-xl p-5`, tw`${card2}`, tw`${border}`]} activeOpacity={0.85} onPress={() => router.push('/user-management')}>
        <ThemedText type="defaultSemiBold">User Management</ThemedText>
        <ThemedText style={tw`text-2xl`}>›</ThemedText>
      </TouchableOpacity>
    </ScrollView>
  );
};

export default AdminDashboard;