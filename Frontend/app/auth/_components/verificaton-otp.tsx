// @ts-nocheck
import api from '@/components/api/api'
import { RoleBaseThemeColor } from '@/components/color/theme-color'
import CustomTextInput from '@/components/ui/InputText'
import OTPInput from '@/components/ui/otp-input'
import { useMutation } from '@tanstack/react-query'
import React from 'react'
import { Controller, useForm } from 'react-hook-form'
import { KeyboardAvoidingView, Platform, ScrollView, Text, ToastAndroid, TouchableOpacity, View } from 'react-native'
import tw from 'twrnc'

const VerificatonOtp = () => {
      const {control, handleSubmit, formState: { errors },
      } = useForm({
         defaultValues: {
            mobile: '7838557666',
            otp: '',
         },
      })

      const { mutate: VerifyOpt, isPending: loading } = useMutation({
         mutationFn: async (data) => {
            console.log(JSON.stringify(data, null, 2))
            const response = await api.post('/auth/verify-otp', data)
            return response?.data
         },
         onSuccess: (data) => {
            console.log(data)
            ToastAndroid.show('OTP verification successful', ToastAndroid.SHORT)
            // router.replace("/")
         },
         onError: (error) => {
            console.log(error?.response?.data || error.message)
            ToastAndroid.show(error?.response?.data?.error || 'Something went wrong', ToastAndroid.LONG)
         },
      })


      const HandleOtpSubmit = async (data: any) => {
         await VerifyOpt(data)
         // Add your OTP submission logic here
      }
   
   return (
      <KeyboardAvoidingView
         style={tw`flex-1`}
         behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
         keyboardVerticalOffset={80}
      >
         <ScrollView
            contentContainerStyle={tw`flex-grow justify-center px-4`}
            keyboardShouldPersistTaps="handled"
            bounces={false}
         >
            <Controller
               control={control}
               name="mobile"
               rules={{ required: 'Mobile number is required' }}
               render={({ field: { onChange, onBlur, value } }) => (
                  <CustomTextInput
                     label="Email or Mobile"
                     value={value}
                     onChangeText={onChange}
                     onBlur={onBlur}
                     placeholder="Enter your email or mobile number"
                     keyboardType="email-address"
                  />
               )}
            />

            <Controller
               control={control}
               name="otp"
               rules={{ required: 'OTP is required' }}
               render={({ field: { onChange, onBlur, value } }) => (
                  <OTPInput
                     length={6}
                     className={`border-2`}
                     onOTPComplete={(otp) => onChange(otp)}
                  />
               )}
            />
            {errors.otp && <Text>{errors.otp.message}</Text>}
            <View style={tw`mt-12 items-center`}>
               <TouchableOpacity
                  style={tw`bg-[${RoleBaseThemeColor('primary')}] py-4 px-14 rounded-xl`}
                  onPress={handleSubmit(HandleOtpSubmit)}
                  disabled={loading}
                  activeOpacity={0.8}
               >
                  <Text style={tw`text-white text-lg font-semibold`}>
                     {loading ? 'Verifying...' : 'Verify OTP'}
                  </Text>
               </TouchableOpacity>
            </View>
         </ScrollView>
      </KeyboardAvoidingView>
   )
}

export default VerificatonOtp