// @ts-nocheck

import { RoleBaseThemeColor, useThemeColors } from '@/components/color/theme-color';
import MainPageProvider from '@/components/providers/main-page-provider';
import { ThemedText } from '@/components/ThemedText';
import { ThemedView } from '@/components/ThemedView';
import { useMe } from '@/libs/query/use-me';
import React, { useState } from 'react';
import { ActivityIndicator, TouchableOpacity, View } from 'react-native';
import tw from 'twrnc';
import Avatar from './_components/avatar';
import EditProfileModal from './_components/edit-profile-modal';
import OrdersList from './_components/orders-list';
import ProfileDetails from './_components/profile-details';

const sampleOrders = [
  { id: 'o1', title: 'Latte & Croissant', date: '2025-09-28', amount: '$8.50' },
  { id: 'o2', title: 'Groceries (small)', date: '2025-09-25', amount: '$24.30' },
  { id: 'o3', title: 'Dinner for 2', date: '2025-08-09', amount: '$45.00' },
];

const Index = () => {
  const { data: userData, isPending: gettingProfile } = useMe();
  const { card, card2, text, text2 } = useThemeColors();

  const [editing, setEditing] = useState(false);

  // console.log("User Data:", JSON.stringify(userData, null, 2));
  if (gettingProfile) {
    return (
      <View style={tw`flex-1 justify-center items-center ${card}`}>
        <ActivityIndicator size="large" color={RoleBaseThemeColor('primary')} />
        <ThemedText style={tw`mt-2`}>Loading profile...</ThemedText>
      </View>
    );
  }
  
  return (
    <MainPageProvider>
      <>
        <ThemedView style={tw`px-4 py-4 rounded-xl flex-col `}>
          <View style={tw`flex-row items-center`}> 
            <Avatar size={96} />

            <View style={tw`flex-1 ml-3`}>
              <ProfileDetails 
                username={userData?.user?.name} 
                email={userData?.user?.email} 
                role={userData?.user?.role} 
                totalOrders={12} 
                mobile={userData?.user?.mobile}
                mobileVerified={userData?.user?.mobileVerified}
                emailVerified={userData?.user?.emailVerified}
              />
            </View>
          </View>
            <View>
            <TouchableOpacity style={tw`p-2 ${card2} rounded-md`} onPress={() => setEditing(true)} disabled={gettingProfile}>
              <ThemedText style={tw`text-center`} type="defaultSemiBold">
                Edit Profile
              </ThemedText>
            </TouchableOpacity>
          </View>
        </ThemedView>
      </>

      <EditProfileModal
        visible={editing}
        onClose={() => setEditing(false)}
        initial={{ id: userData?.user?.id, name: userData?.user?.name, email: userData?.user?.email, mobile: userData?.user?.mobile }}
      />

      <ThemedView style={tw`flex-1 p-4 mt-3`}>
        <OrdersList data={sampleOrders} />
      </ThemedView>
    </MainPageProvider>
  );
};

export default Index;