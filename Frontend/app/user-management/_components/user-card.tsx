import { ThemedText } from '@/components/ThemedText';
import { useThemeColors } from '@/components/color/theme-color';
import React from 'react';
import { TouchableOpacity, View } from 'react-native';
import tw from 'twrnc';

type Props = {
  name: string;
  uid: string;
  avatar?: string;
  onBlockUser?: () => void;
  onBlockReservation?: () => void;
};

const UserCard: React.FC<Props> = ({ name, uid, avatar, onBlockUser, onBlockReservation }) => {
  const { card2, border , card} = useThemeColors();

  return (
    <View style={[tw`${card} rounded-xl p-4 mb-4`, tw`${border}`]}> 
      <View style={tw`flex-col gap-3 items-start justify-between`}> 
        <View style={tw`flex-row gap-4 items-center`}> 
          {/* <Image source={avatar ? { uri: avatar } : require('@/assets/images/products/product1.png')} style={tw`w-12 h-12 rounded-md mr-3`} /> */}
            <ThemedText style={tw`font-semibold`}>{name}</ThemedText>
            <ThemedText style={tw`text-sm text-gray-500`}>#{uid}</ThemedText>
        </View>

        <View style={tw`flex-row`}> 
          <TouchableOpacity onPress={onBlockUser} style={tw`bg-teal-400 px-4 py-2 rounded-full mr-2`}>
            <ThemedText style={tw`text-white`}>Block User</ThemedText>
          </TouchableOpacity>

          <TouchableOpacity onPress={onBlockReservation} style={tw`bg-teal-400 px-4 py-2 rounded-full`}>
            <ThemedText style={tw`text-white`}>Block Reservation</ThemedText>
          </TouchableOpacity>
        </View>
      </View>
    </View>
  );
};

export default UserCard;
