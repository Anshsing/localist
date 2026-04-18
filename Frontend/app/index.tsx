// @ts-nocheck
import { RoleBaseThemeColor, useThemeColors } from '@/components/color/theme-color'
import AdminDashboard from '@/components/dashboard/admin-dashboard'
import BottomNavigation from '@/components/dashboard/bottom-navigation'
import Categories from '@/components/dashboard/categories'
import DashHeader from '@/components/dashboard/dash-header'
import LocationHeader from '@/components/dashboard/location-header'
import PreviousOrder from '@/components/dashboard/previous-order'
import SearchBar from '@/components/dashboard/search-br'
import Sliders from '@/components/dashboard/sliders'
import ProductCards from '@/components/product/product-cards'
import { useGlobalContext } from '@/components/providers/auth-provider'
import MainPageProvider from '@/components/providers/main-page-provider'
import { useMe } from '@/libs/query/use-me'
import { StatusBar } from 'expo-status-bar'
import React from 'react'
import { ActivityIndicator, ScrollView, Text, View } from 'react-native'

import tw from 'twrnc'

const Index = () => {
   const { data: userData, isPending: gettingProfile } = useMe();
   const { bg, text } = useThemeColors()
   const { login , token, loading} = useGlobalContext()

   console.log(JSON.stringify({userData}, null, 2))

   if(loading) {
      return (
         <View style={tw`flex-1 justify-center items-center ${bg}`}>
            <ActivityIndicator size="large" color={RoleBaseThemeColor('primary')} />
            <Text style={tw`${text}`}>Loading...</Text>
         </View>
      )  
   }

   const popularnearby = [
      {
         id: 1,
         title: 'Ssank innerwares',
         description: 'Abhishek mall, Bhopal',
         image: require('../assets/images/products/product1.png'),
      },
      {
         id: 2,
         title: 'Laxman Textiles',
         description: 'On Wed, 27 Jul 2022',
         image: require('../assets/images/products/product2.png'),
      },
      {
         id: 3,
         title: 'Laxman Textiles',
         description: 'On Wed, 27 Jul 2022',
         image: require('../assets/images/products/product3.png'),
      }
   ]
   
   return (
      <MainPageProvider bgcolor="">
         {/* <BackHeader title="Index" /> */}
          <View style={tw`flex-1`}>
            {userData?.role != 'admin' ? (
               <AdminDashboard />
            )
               : (
                  <BottomNavigation>
                     <View style={tw` rounded-t-3xl flex-1 overflow-hidden`}>
                        <ScrollView style={tw`flex-1`} showsVerticalScrollIndicator={false}>

                           <View style={tw``}>
                              <View style={tw`px-4`}>
                                 <DashHeader />
                                 <LocationHeader />
                                 <SearchBar />
                              </View>
                              
                              <Sliders />
                              
                              <Categories />
                              {/* <PromoCard /> */}

                              <View style={tw`mb-6 px-5 flex flex-col gap-5`}>
                                 <PreviousOrder />

                                 <ProductCards title='Previously Viewed' productArr={popularnearby} />

                                 <ProductCards title='Popular Nearby' productArr={popularnearby} />

                              </View>
                           </View>
                        </ScrollView>
                        
                        {/* <BottomNavigation /> */}
                     </View>
                  </BottomNavigation>
               )
            }
         </View>
         <StatusBar style="auto" />
      </MainPageProvider>
   )
}

export default Index