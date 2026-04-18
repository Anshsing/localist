// @ts-nocheck
import { RoleBaseThemeColor, useThemeColors } from '@/components/color/theme-color'
import DashHeader from '@/components/dashboard/dash-header'
import { useGlobalContext } from '@/components/providers/auth-provider'
import MainPageProvider from '@/components/providers/main-page-provider'
import CustomSelect from '@/components/ui/custom-select'
import CustomTextInput from '@/components/ui/InputText'
import { useRouter } from 'expo-router'
import React from 'react'
import { Controller, useForm } from 'react-hook-form'
import {
   KeyboardAvoidingView,
   Platform,
   ScrollView,
   Text,
   TouchableOpacity,
   useColorScheme,
   View,
} from 'react-native'
import tw from 'twrnc'

const Login = () => {
   
   // Remove local state, use react-hook-form
   const router = useRouter()
   const { bg, card2, text, border } = useThemeColors()
   const { login, token, loading } = useGlobalContext()
   
   const mode = useColorScheme();
   const isDark = mode === 'dark'

   const {
      control,
      handleSubmit,
      formState: { errors },
   } = useForm({
      defaultValues: {
         email: 'shopowner@gmail.com',
         role: 'admin',
         password: '123456789',
      },
   })

   const onSubmit = async (data: any) => {
      await login(data)
   }

  return (
    <MainPageProvider bgcolor={bg}>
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
            <View style={tw`p-5 ${bg} rounded-t-3xl`}>
               <Text style={tw`${text} text-4xl font-bold`}>Login</Text>
            </View>

            {/* Form Area */}
            <View style={tw`${bg} flex-1 px-5 pt-8 pb-16`}>
               <View style={tw`gap-8`}>
               
                  {/* Mobile No */}
                  <Controller
                     control={control}
                     name="email"
                     rules={{ required: 'Email is required' }}
                     render={({ field: { onChange, onBlur, value } }) => (
                        <CustomTextInput
                           label="Email or Mobile No"
                           value={value}
                           onChangeText={onChange}
                           onBlur={onBlur}
                           placeholder="Enter your email or mobile number"
                           keyboardType="email-address"
                        />
                     )}
                  />

                  {/* Role */}
                  <Controller
                     control={control}
                     name="role"
                     render={({ field: { onChange, value } }) => (
                        <CustomSelect
                           options={[
                              { label: 'User', value: 'user' },
                              { label: 'Shop Owner', value: 'shopowner' },
                              { label: 'Admin', value: 'admin' },
                           ]}
                           value={value}
                           onChange={onChange}
                           placeholder="Select your role"
                        />
                     )}
                  />

                  {/* Password */}
                  <Controller
                     control={control}
                     name="password"
                     rules={{ required: 'Password is required' }}
                     render={({ field: { onChange, onBlur, value } }) => (
                        <CustomTextInput
                           label="Password"
                           value={value}
                           secureText={true}
                           onChangeText={onChange}
                           onBlur={onBlur}
                           placeholder="Enter your password"
                        />
                     )}
                  />
               </View>

               {/* Submit Button (bottom-aligned visually) */}
               <View style={tw`mt-12 items-center`}>
                  <TouchableOpacity
                     style={tw`bg-[${RoleBaseThemeColor('primary')}] py-4 px-14 rounded-xl`}
                     onPress={handleSubmit(onSubmit)}
                     disabled={loading}
                     activeOpacity={0.8}
                  >
                     <Text style={tw`text-white text-lg font-semibold`}>
                        {loading ? 'Logging in...' : 'Login'}
                     </Text>
                  </TouchableOpacity>
               </View>
            </View>

            {/*  */}
            {/* <VerificatonOtp /> */}
            {/* register button in text */}
            <View style={tw`mt-4 items-center `}>
               <Text style={tw`${text} text-sm border ${isDark ? 'border-black' : 'border-white'}`}>
                  Don't have an account?{' '}
                  <Text style={tw`font-semibold`} onPress={() => router.push('/auth/register')}>Register</Text>
               </Text>
            </View>
         </ScrollView>
      </KeyboardAvoidingView>
    </MainPageProvider>
  )
}

export default Login
