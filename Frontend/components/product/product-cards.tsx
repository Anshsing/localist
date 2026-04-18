// @ts-nocheck
import { addToCart } from '@/redux/slices/cart-slices'
import React from 'react'
import { Image, Text, TouchableOpacity, useColorScheme, View } from 'react-native'
import { useDispatch } from 'react-redux'
import tw from 'twrnc'
import { RoleBaseThemeColor, useThemeColors } from '../color/theme-color'

const ProductCards = ({title, productArr}) => {
   const mode = useColorScheme();
   const isDark = mode === 'dark';
   const isLight = mode === 'light';
   const dispatch = useDispatch();
   
   
   const { bg, card, text, text2, card2 } = useThemeColors();

   const HandleAddToCart = (product) => {
      dispatch(addToCart(product));
   }

   return (
      <View style={tw`mb-6`}>
         <Text style={tw`text-xl font-bold ${text} mb-4`}>{title}</Text>

         <View style={tw`flex flex-col gap-4`}>
            {productArr?.map((ele,i) => (
               <View key={i} style={tw`${card} shadow-sm relative ${!isDark && 'border'} border-gray-100 rounded-2xl overflow-hidden`}>
                  <View style={tw`p-4 w-[90%]`}>
                     <View style={tw`flex-row w-[85%] items-center mr-18 rounded-md`}>
                        <View style={tw`flex-row`}>
                           <Image source={ele?.image} style={tw`w-full h-28 bg-blue-100 rounded-lg mr-2`} />
                        </View>
                        
                        {/* <View style={tw`flex-1 items-center`}>
                           <Text style={tw`text-gray-700 font-semibold`}>+5</Text>
                           <Text style={tw`text-gray-500 text-xs`}>More</Text>
                        </View> */}
                     </View>

                     <View style={tw`flex-row justify-between items-start mt-3 relative`}>
                        <View style={tw`flex-1`} >
                           <Text numberOfLines={1} style={tw`text-[${RoleBaseThemeColor('text-primary')}] font-semibold mb-1`}>{ele?.title}</Text>
                           <Text numberOfLines={1} style={tw`${text2} text-sm`}>{ele?.description}</Text>
                        </View>
                        <View style={tw`flex-row items-center`}>
                           <TouchableOpacity style={tw`ml-4 bg-[${RoleBaseThemeColor("primary")}] py-3 px-6 rounded-[12px]`} onPress={() => HandleAddToCart(ele)}>
                              <Text style={tw`text-white`}>Reserve</Text>
                           </TouchableOpacity>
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
            ))}
         </View>
      </View>
   )
}

export default ProductCards