import React from 'react';
import { Text, TouchableOpacity, View } from 'react-native';
import tw from 'twrnc';

const PromoCard = () => {
  return (
    <TouchableOpacity style={tw`bg-gradient-to-r from-green-100 to-green-200 rounded-3xl p-6 mb-6 overflow-hidden relative`}>
      <View style={tw`flex-row justify-between items-center`}>
        <View style={tw`flex-1`}>
          <View style={tw`flex-row items-center mb-2`}>
            <View style={tw`w-6 h-6 bg-gray-800 rounded mr-2 items-center justify-center`}>
              <View style={tw`w-3 h-3 bg-white rounded`} />
            </View>
            <Text style={tw`text-gray-700 font-medium`}>Happy Weekend</Text>
          </View>
          
          <Text style={tw`text-3xl font-bold text-gray-800 mb-1`}>25% OFF</Text>
          <Text style={tw`text-gray-600 text-sm`}>*on All Menus</Text>
        </View>
        
        <View style={tw`w-32 h-24 relative`}>
          <View style={tw`absolute inset-0 bg-orange-200 rounded-2xl transform rotate-12`} />
          <View style={tw`absolute inset-0 items-center justify-center`}>
            <Text style={tw`text-4xl`}>🥗</Text>
          </View>
        </View>
      </View>
    </TouchableOpacity>
  );
};

export default PromoCard;