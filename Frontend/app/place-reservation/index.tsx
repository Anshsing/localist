// @ts-nocheck
import { RoleBaseThemeColor, useThemeColors } from '@/components/color/theme-color';
import DashHeader from '@/components/dashboard/dash-header';
import DynamicInputTimePicker from '@/components/dynamic-input-time-picker';
import MainPageProvider from '@/components/providers/main-page-provider';
import CustomTextarea from '@/components/ui/Textarea';
import React from 'react';
import { KeyboardAvoidingView, Platform, ScrollView, Text, TouchableOpacity, useColorScheme, View } from 'react-native';
import tw from 'twrnc';

const Index = () => {
      const [selectedTime, setSelectedTime] = React.useState<string | undefined>(undefined);
      const { bg, card2, text, border, text2 } = useThemeColors()
      const [textarea, setTextarea] = React.useState('');
      const mode = useColorScheme();
      const isDark = mode === 'dark'
   
   return (
      <MainPageProvider bgcolor={bg}>
         {/* <LocationHeader /> */}
         <DashHeader />
         
         <KeyboardAvoidingView
            style={tw`flex-1`}
            behavior={Platform.OS === 'ios' ? 'padding' : undefined}
            keyboardVerticalOffset={80}
         >
               <ScrollView
                  contentContainerStyle={tw`flex-grow`}
                  keyboardShouldPersistTaps="handled"
                  bounces={false}
               >
                  {/* Header Area */}
                  <View style={tw`py-5 ${bg} rounded-t-3xl`}>
                     <Text style={tw`${text} text-4xl font-extrabold`}>Place Reservation</Text>
                  </View>

                  <View style={tw`mt-12`}>

                     <CustomTextarea
                        label="Special Requests"
                        placeholder="Enter any special requests"
                        value={textarea}
                        labelStyle={tw`text-lg font-bold ${text}`}
                        onChangeText={setTextarea}
                     />
                     <DynamicInputTimePicker
                        onTimeChange={(time) => setSelectedTime(time)}
                        value={selectedTime}
                        label='Time'
                     />
                  </View>

                  <View style={tw`mt-12 items-center`}>
                  <TouchableOpacity
                     style={tw`bg-[${RoleBaseThemeColor('primary')}] py-4 px-14 rounded-xl`}
                     onPress={() => {}}
                  >
                     <Text style={tw`text-white font-semibold text-base`}>Reserve</Text>
                  </TouchableOpacity>
               </View>

               </ScrollView>
            </KeyboardAvoidingView>
      </MainPageProvider>
   )
}

export default Index