import { ThemedView } from '@/components/ThemedView';
import { useThemeColor } from '@/hooks/useThemeColor';
import React from 'react';
import { Image } from 'react-native';
import tw from 'twrnc';

type Props = {
  uri?: string;
  size?: number;
};

const Avatar: React.FC<Props> = ({ uri, size = 96 }) => {
  const bg = useThemeColor({}, 'background');

  const wrapperStyle = [
    { width: size, height: size, borderRadius: size / 2, backgroundColor: bg },
    tw`items-center justify-center overflow-hidden`,
  ];

  const imageStyle = { width: size - 8, height: size - 8, borderRadius: (size - 8) / 2 };

  return (
    <ThemedView style={wrapperStyle}>
      <Image source={uri ? { uri } : require('@/assets/images/products/product1.png')} style={imageStyle} resizeMode="cover" />
    </ThemedView>
  );
};

export default Avatar;
