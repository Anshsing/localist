// @ts-nocheck
import React from 'react';
import { Text, useColorScheme, View } from 'react-native';
import tw from 'twrnc';
import { RoleBaseThemeColor, useThemeColors } from '../color/theme-color';


const PreviousOrder = () => {
  // const currentLocation = useSelector(state => state.location.currentLocation);
  const mode = useColorScheme();
  const isDark = mode === 'dark';
  const isLight = mode === 'light';
  
  const { bg, card, text, text2, card2 } = useThemeColors();


  // console.log(JSON.stringify(currentLocation, null, 2));

  return (
    <View style={tw`my-6`}>
      <Text style={tw`text-xl font-bold ${text} mb-4`}>Previous Order</Text>
      
      <View style={tw`${card} shadow-sm relative ${!isDark && 'border'} border-gray-100 rounded-2xl overflow-hidden`}>
        <View style={tw`p-4`}>
          <View style={tw`flex-row justify-between items-start mb-3 relative`}>
            <View>
              <Text style={tw`text-teal-600 font-semibold mb-1`}>Laxman Textiles</Text>
              <Text style={tw`${text2} text-sm`}>On Wed, 27 Jul 2022</Text>
            </View>
          </View>
          
          <View style={tw`flex-row items-center justify-between p-3 w-[85%] rounded-md ${card2}`}>
            <View style={tw`flex-row mr-4`}>
              <View style={tw`w-12 h-12 bg-blue-100 rounded-lg mr-2 items-center justify-center`}>
                <Text style={tw`text-blue-600 text-lg`}>👔</Text>
              </View>
              <View style={tw`w-12 h-12 bg-red-100 rounded-lg mr-2 items-center justify-center`}>
                <Text style={tw`text-red-600 text-lg`}>🧴</Text>
              </View>
            </View>
            
            <View style={tw`p-3 items-center`}>
              <Text style={tw`text-gray-700 font-semibold`}>+5</Text>
              <Text style={tw`text-gray-500 text-xs`}>More</Text>
            </View>
          </View>
        </View>

        <View
                  style={[
                  tw`absolute right-0 justify-center items-center h-full`,
                  { backgroundColor: RoleBaseThemeColor('danger'), width: 40 } // control width here
                  ]}
               >
                  <Text
                  style={[
                     tw`text-white text-xs font-extrabold`,
                     {
                        transform: [{ rotate: '-90deg' }],
                        position: 'absolute',
                        width: 200, // adjust as needed for longer text
                        textAlign: 'center',
                     }
                  ]}
               >
                  Reserve & Get Flat 10% OFF
               </Text>
            </View>
        
      </View>
    </View>
  );
};

export default PreviousOrder;