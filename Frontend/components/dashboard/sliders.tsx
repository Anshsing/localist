// @ts-nocheck
import React, { useEffect, useRef, useState } from 'react'
import {
   FlatList,
   Image,
   Text,
   useColorScheme,
   useWindowDimensions,
   View,
} from 'react-native'
import tw from 'twrnc'
import { useThemeColors } from '../color/theme-color'

const sliderArr = [
   {
      title: 'Summer Sale',
      description: 'Up to 50% off on selected items',
      image: require('../../assets/images/sliders/slider1.jpg'),
   },
   {
      title: 'New Arrivals',
      description: 'Check out the latest trends',
      image: require('../../assets/images/sliders/slider1.jpg'),
   },
   {
      title: 'Clearance Sale',
      description: 'Grab the best deals before they are gone',
      image: require('../../assets/images/sliders/slider1.jpg'),
   },
]

const Sliders = () => {
   const mode = useColorScheme()
   const { width: screenWidth } = useWindowDimensions()
   const { bg, card, text, text2 } = useThemeColors()

   const CARD_WIDTH = screenWidth * 0.8
   const CARD_MARGIN = screenWidth * 0.025
   const INTERVAL = 3000 // 3 seconds

   const flatListRef = useRef(null)
   const [currentIndex, setCurrentIndex] = useState(1)

   useEffect(() => {
      const intervalId = setInterval(() => {
         const nextIndex = (currentIndex + 1) % sliderArr.length
         flatListRef.current?.scrollToIndex({ index: nextIndex, animated: true })
         setCurrentIndex(nextIndex)
      }, INTERVAL)

      return () => clearInterval(intervalId)
   }, [currentIndex])

   return (
      <View style={tw`w-full mb-8`}>
         <FlatList
            ref={flatListRef}
            data={sliderArr}
            keyExtractor={(item) => item.title}
            horizontal
            showsHorizontalScrollIndicator={false}
            snapToInterval={CARD_WIDTH + CARD_MARGIN * 2}
            decelerationRate="fast"
            initialScrollIndex={1}
            getItemLayout={(data, index) => ({
               length: CARD_WIDTH + CARD_MARGIN * 2,
               offset: (CARD_WIDTH + CARD_MARGIN * 2) * index,
               index,
            })}
            contentContainerStyle={{
               paddingHorizontal: CARD_MARGIN,
            }}
            renderItem={({ item }) => (
               <View
                  style={[
                     tw`${card} rounded-2xl shadow-md`,
                     {
                        width: CARD_WIDTH,
                        marginHorizontal: CARD_MARGIN,
                     },
                  ]}
               >
                  <Image
                     source={item.image}
                     style={tw`w-full h-60 rounded-lg`}
                     resizeMode="cover"
                  />
                  <View style={tw`absolute bottom-5 left-4`}>
                     <Text style={tw`${text} text-2xl font-semibold mb-1`}>
                        {item.title}
                     </Text>
                     <Text style={tw`${text} text-sm`}>{item.description}</Text>
                  </View>
               </View>
            )}
         />
      </View>
   )
}

export default Sliders
