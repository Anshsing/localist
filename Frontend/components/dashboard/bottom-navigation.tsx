// @ts-nocheck
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import React from 'react';
import { Text, TouchableOpacity, useColorScheme, View } from 'react-native';
import { useSelector } from 'react-redux';
import tw from 'twrnc';
import { RoleBaseThemeColor, useThemeColors } from '../color/theme-color';

const BottomNavigation = ({ children, onVisitCart }) => {
  const cart = useSelector((state) => state.cart.cartdata);
  const cartLength = Array.isArray(cart) ? cart.length : 0;

  const mode = useColorScheme();
  const isDark = mode === 'dark';
  const { card2 } = useThemeColors();

  const router = useRouter();

  const navItems = [
    { key: 'home', icon: 'home', active: true },
    { key: 'categories', icon: 'grid-outline', active: false, onPress: () => router.push('/place-reservation') },
    { key: 'wishlist', icon: 'heart-outline', active: false, onPress: () => router.push('/product/add-product') },
    { key: 'profile', icon: 'person-outline', active: false, onPress: () => router.push('/shop/register-shop') },
    { key: 'shop-dashboard', icon: 'person-outline', active: false, onPress: () => router.push('/shop/shop-dashboard') },
  ];

  return (
    <View style={tw`flex-1`}>
      {children}

      {/* Floating Visit Cart Button */}
      {cartLength > 0 && (
        <TouchableOpacity
          activeOpacity={0.8}
          onPress={() => (onVisitCart ? onVisitCart() : console.log('Visit Cart'))}
          style={[
            tw`absolute bottom-7 self-center bg-[${RoleBaseThemeColor('secondary')}] p-4 rounded-full z-50`,
            { shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.3, shadowRadius: 3 },
          ]}
        >
          <Ionicons name="cart" size={32} color="white" />
          {cartLength > 0 && (
            <View style={tw`absolute top-0 right-0 bg-red-500 rounded-full h-4 w-4 justify-center items-center`}>
              <Text style={tw`text-white text-xs`}>{cartLength}</Text>
            </View>
          )}
        </TouchableOpacity>
      )}

      {/* Bottom Nav Bar */}
      <View style={tw`${card2} ${!isDark && 'border-t border-gray-100'}`}>
        <View style={tw`flex-row justify-around items-center py-2 px-6`}>
          {navItems.map((item, idx) => (
            <TouchableOpacity key={item.key} style={tw`p-2`} onPress={item.onPress}>
              <Ionicons
                name={item.icon}
                size={24}
                color={item.active ? RoleBaseThemeColor('primary') : '#9ca3af'}
              />
            </TouchableOpacity>
          ))}
        </View>
      </View>
    </View>
  );
};

export default BottomNavigation;
