// @ts-nocheck
import { RoleBaseThemeColor, useThemeColors } from '@/components/color/theme-color'
import DashHeader from '@/components/dashboard/dash-header'
import MainPageProvider from '@/components/providers/main-page-provider'
import ControlledCheckbox from '@/components/ui/custom-checkbox'
import CustomSelect from '@/components/ui/custom-select'
import CustomTextInput from '@/components/ui/InputText'
import { useUserRegistration } from '@/libs/mutations/auth/auth-mutation'
import React from 'react'
import { Controller, useForm } from 'react-hook-form'
import {
   KeyboardAvoidingView,
   Platform,
   ScrollView,
   Text,
   TouchableOpacity,
   useColorScheme,
   View
} from 'react-native'
import tw from 'twrnc'

const Register = () => {
   const { mutate: RegisterUser, isPending: loading, data: responseData } = useUserRegistration()
   const { bg, card2, text, border } = useThemeColors()
   const mode = useColorScheme();


   const isDark = mode === 'dark'

   const {
      control,
      handleSubmit,
      formState: { errors },
      watch
   } = useForm({
      defaultValues: {
         name: '',
         mobile: '',
         role: 'user',
         email: '',
         password: '',
         confirmPassword: '',
         agreeToTerms: false,
      },
   })

   const onSubmit = async (data: any) => {
      console.log('Register pressed with:', data)
      await RegisterUser(data) // Uncomment to call mutation
   }
   console.log(JSON.stringify(responseData, null, 2))

   // const Amenities = [
   //   { label: 'WiFi', value: 'wifi' },
   //   { label: 'Parking', value: 'parking' },
   //   { label: 'AC', value: 'ac' },
   //   { label: 'Outdoor Seating', value: 'outdoor_seating' },
   // ];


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
               <Text style={tw`${text} text-4xl font-bold`}>Signup</Text>
            </View>

            {/* Form Area */}
            <View style={tw`${bg} flex-1 px-5 pt-8 pb-16`}>
               <View style={tw`gap-9`}>
                  {/* Name */}
                  <Controller
                     control={control}
                     name="name"
                     rules={{ required: 'Name is required' }}
                     render={({ field: { onChange, onBlur, value } }) => (
                        <CustomTextInput
                           label="Name"
                           value={value}
                           onChangeText={onChange}
                           onBlur={onBlur}
                           placeholder="Enter your name"
                        />
                     )}
                  />
                  {/* Mobile No */}
                  <Controller
                     control={control}
                     name="mobile"
                     rules={{ required: 'Mobile number is required', minLength: { value: 10, message: 'Mobile number must be at least 10 digits' } }}
                     render={({ field: { onChange, onBlur, value } }) => (
                        <CustomTextInput
                           label="Mobile No"
                           value={value}
                           onChangeText={onChange}
                           onBlur={onBlur}
                           placeholder="Enter your mobile number"
                           keyboardType="phone-pad"
                           errMsg={errors.mobile ? errors.mobile.message : ''}
                        />
                     )}
                  />

                  {/* Email */}
                  <Controller
                     control={control}
                     name="email"
                     rules={{ required: 'Email is required', pattern: { value: /^\S+@\S+$/i, message: 'Invalid email address' } }}
                     render={({ field: { onChange, onBlur, value } }) => (
                        <CustomTextInput
                           label="Email"
                           value={value}
                           onChangeText={onChange}
                           onBlur={onBlur}
                           placeholder="Enter your email"
                           keyboardType="email-address"
                           errMsg={errors.email ? errors.email.message : ''}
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
                              { label: 'Admin', value: 'admin' },
                              { label: 'Vendor', value: 'vendor' },
                           ]}
                           label="Role"
                           value={value}
                           onChange={onChange}
                           placeholder="Role"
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
                           onChangeText={onChange}
                           onBlur={onBlur}
                           placeholder="Enter your password"
                           secureText={true}
                           errMsg={errors.password ? errors.password.message : ''}
                        />
                     )}
                  />
                  {/* Confirm Password */}
                  <Controller
                     control={control}
                     name="confirmPassword"
                     rules={{ required: 'Confirm password is required' }}
                     render={({ field: { onChange, onBlur, value } }) => (
                        <CustomTextInput
                           label="Confirm Password"
                           value={value}
                           onChangeText={onChange}
                           onBlur={onBlur}
                           placeholder="Enter your password"
                           secureText={true}
                           errMsg={errors.confirmPassword ? errors.confirmPassword.message : ''}
                        />
                     )}
                  />
                  {/* Agree to terms */}
                  <Controller
                     control={control}
                     name="agreeToTerms"
                     render={({ field: { onChange, value } }) => (
                        <View style={tw`flex-row items-center`}>
                           <ControlledCheckbox
                              value={value}
                              onChange={onChange}
                              size={20}
                              title="I agree to the terms and conditions"
                           />
                        </View>
                     )}
                  />

               </View>

               {/* Submit Button (bottom-aligned visually) */}
               <View style={tw`mt-12 items-center`}>
                  <TouchableOpacity
                     style={tw`bg-[${RoleBaseThemeColor('primary')}] py-4 px-14 rounded-xl`}
                     onPress={handleSubmit(onSubmit)}
                     disabled={loading}
                  >
                     <Text style={tw`${text} font-semibold text-base`}>
                        {loading ? 'Signing up...' : 'Signup'}
                     </Text>
                  </TouchableOpacity>
               </View>
            </View>
         </ScrollView>
      </KeyboardAvoidingView>
    </MainPageProvider>
  )
}

export default Register
