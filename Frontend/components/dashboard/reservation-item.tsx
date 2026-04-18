import { ThemedText } from '@/components/ThemedText';
import React, { useEffect, useMemo, useState } from 'react';
import { Image, TouchableOpacity, View } from 'react-native';
import tw from 'twrnc';
import { useThemeColors } from '../color/theme-color';

interface ReservationItemProps {
  customerName: string;
  time: string; // fallback display (e.g., "6:00 PM")
  avatarUri?: string;
  status?: 'booked' | 'available' | 'sold';
  endsAt?: string; // ISO timestamp for countdown
  onPress?: () => void;
}

function formatRemaining(ms: number) {
  if (ms <= 0) return '00:00:00';
  const total = Math.floor(ms / 1000);
  const hours = Math.floor(total / 3600)
    .toString()
    .padStart(2, '0');
  const minutes = Math.floor((total % 3600) / 60)
    .toString()
    .padStart(2, '0');
  const seconds = Math.floor(total % 60)
    .toString()
    .padStart(2, '0');
  return `${hours}:${minutes}:${seconds}`;
}

const ReservationItem: React.FC<ReservationItemProps> = ({
  customerName,
  time,
  avatarUri,
  status = 'booked',
  endsAt,
  onPress,
}) => {
  const { card, card2, text, text2, border } = useThemeColors();

  const endsAtTs = useMemo(() => {
    if (!endsAt) return null;
    const t = Date.parse(endsAt);
    return Number.isFinite(t) ? t : null;
  }, [endsAt]);

  const [remaining, setRemaining] = useState(() => {
    if (!endsAtTs) return null;
    return formatRemaining(Math.max(0, endsAtTs - Date.now()));
  });

  useEffect(() => {
    if (!endsAtTs) return;
    const id = setInterval(() => {
      const ms = Math.max(0, endsAtTs - Date.now());
      setRemaining(formatRemaining(ms));
    }, 1000);
    return () => clearInterval(id);
  }, [endsAtTs]);

  const pill = (
    <View style={tw`bg-white rounded-full overflow-hidden flex-row items-center border`}> 
      <TouchableOpacity activeOpacity={0.8} style={tw`px-3 py-2 bg-red-50`}> 
        <ThemedText style={tw`text-sm text-red-600 font-semibold`}>Sold</ThemedText>
      </TouchableOpacity>
      <TouchableOpacity activeOpacity={0.8} style={tw`px-3 py-2 bg-green-50`}> 
        <ThemedText style={tw`text-sm text-green-600 font-semibold`}>Unsold</ThemedText>
      </TouchableOpacity>
    </View>
  );

  return (
    <TouchableOpacity
      onPress={onPress}
      style={[tw`${card2} rounded-xl p-4 mb-4`, tw`${border}`]}
      activeOpacity={0.85}
    >
      {/* Top row: name and scheduled time */}
      <View style={tw`flex-row justify-between items-start`}> 
        <ThemedText type="defaultSemiBold" style={tw`text-lg`}>{customerName}</ThemedText>
        <ThemedText type="defaultSemiBold" style={tw`text-lg`}>{time}</ThemedText>
      </View>

      {/* Middle content */}
      <View style={tw`flex-row items-center justify-between mt-3`}> 
        <View style={tw`flex-row items-center`}> 
          <Image
            source={avatarUri ? { uri: avatarUri } : require('@/assets/images/products/product1.png')}
            style={tw`w-50 h-30 rounded-2xl mr-3`}
            resizeMode="cover"
          />
        </View>

        <View style={tw`items-center gap-3`}> 
          <View>
            <View style={tw`flex-row items-center`}>{pill}</View>
          </View>
          <View style={tw`items-center`}>
            <ThemedText style={tw`text-sm font-semibold`}>Status: <ThemedText style={tw`text-green-600`}>{status === 'booked' ? 'Booked' : status}</ThemedText></ThemedText>
            <ThemedText style={tw`text-sm mt-2`}>Time Remaining:</ThemedText>
            <ThemedText style={tw`text-red-600 font-semibold mt-1`}>{remaining ?? time}</ThemedText>
          </View>
        </View>
      </View>
    </TouchableOpacity>
  );
};

export default ReservationItem;
