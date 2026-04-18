// @ts-nocheck
import { useColorScheme, View } from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'

import { StatusBar } from 'expo-status-bar'
import tw from 'twrnc'
import { useThemeColors } from '../color/theme-color'

const MainPageProvider = ( { children, bgcolor='#f5f5f5' } ) => {

   const { bg, card, card2 } = useThemeColors()
   const mode = useColorScheme();

   const isDark = mode === 'dark'
   
   return (
      <SafeAreaView style={tw`flex-1`}>
         <View style={tw`${bg} h-[100%] px-2`}>
            { children }
         </View>
         <StatusBar style="auto" 
            backgroundColor={!isDark && '#fff'} 
         />
      </SafeAreaView>
   )
}

export default MainPageProvider