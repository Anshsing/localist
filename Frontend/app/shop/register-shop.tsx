// @ts-nocheck
import { RoleBaseThemeColor, useThemeColors } from '@/components/color/theme-color'
import DashHeader from '@/components/dashboard/dash-header'
import MainPageProvider from '@/components/providers/main-page-provider'
import ImagePickerInput from '@/components/ui/custom-image-picker'
import CustomSelect from '@/components/ui/custom-select'
import CustomTextInput from '@/components/ui/InputText'
import { useAddShopMutation } from '@/libs/shop/shop-mutation'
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
import { useSelector } from 'react-redux'
import tw from 'twrnc'

const categoryOptions = [
  { label: 'Men', value: 'Men' },
  { label: 'Women', value: 'Women' },
  { label: 'Kids', value: 'Kids' },
  { label: 'Unisex', value: 'Unisex' },
];

const Register = () => {
  const currentLocation = useSelector(state => state.location.currentLocation);

  const { bg, card2, text, border } = useThemeColors()
  const mode = useColorScheme();
  const { mutateAsync: AddShop, isPending: loading, data: responseData } = useAddShopMutation()
  const isDark = mode === 'dark'

  const { control, handleSubmit, setValue, watch, formState: { errors}, reset: resetForm } = useForm({
    defaultValues: {
      shopName: '',
      description: '',
      categories: [],
      amenities: {
        trialRoom: false,
        drinkingWater: false,
        ac: false,
        parking: false,
      },
      opening: '',
      closing: '',
      address: '',
      images: null,
      location: { coordinates: [currentLocation?.currentLocation?.latitude || 0, currentLocation?.currentLocation?.longitude || 0] },
    }
  });

   const onSubmit = async (data) => {
      // Prepare shop data payload
      const payload = {
         shopName: data.shopName,
         description: [data.description],
         categories: [data.categories],
         amenities: {
         trialRoom: data.amenities.trialRoom,
         drinkingWater: data.amenities.drinkingWater,
         ac: data.amenities.ac,
         parking: data.amenities.parking,
         },
         opening: data.opening,
         closing: data.closing,
         address: data.address,
         location: {
         coordinates: [
            currentLocation?.currentLocation?.latitude || 0,
            currentLocation?.currentLocation?.longitude || 0
         ]
         }
      };
      const formData = new FormData();
      formData.append('shopData', JSON.stringify(payload));
      // If image is an object with uri, name, type (Expo style)
      if (data.images && typeof data.images === 'object' && data.images.uri) {
         formData.append('images', {
         uri: data.images.uri,
         name: data.images.fileName || 'shop.jpg',
         type: data.images.type || 'image/jpeg',
         });
      } 
      else if (typeof data.images === 'string') {
         // fallback if only uri string
         formData.append('images', {
         uri: data.images,
         name: 'shop.jpg',
         type: 'image/jpeg',
         });
      }
      else if( Array.isArray(data.images)){
         data.images.forEach((img, index) => {
         formData.append('images', {
         uri: img,
         name: img.fileName || `shop_${index}.jpg`,
         type: img.type || 'image/jpeg',
         });
         })
      }
         
      console.log('Register Shop With', JSON.stringify(payload, null , 2))
      // console all formdata 
      console.log(JSON.stringify(formData.getAll('shopData'), null , 2))
      console.log(JSON.stringify(formData.getAll('images'), null , 2))
         
      try{
         await AddShop(formData);
         resetForm({
            shopName: '',
            description: '',
            categories: [],
            amenities: {},
            opening: '',
            closing: '',
            address: '',
            images: null,
            location: { coordinates: [0, 0] },
         });
      }catch(err){
         console.log('Error registering shop:', err);
      }
   };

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
            <Text style={tw`${text} text-4xl font-bold`}>Register Shop</Text>
          </View>

          {/* Form Area */}
          <View style={tw`${bg} flex-1 px-5 pt-8 pb-16`}>
            <View style={tw`gap-9`}>

              {/* Shop Image */}
              <Controller
                control={control}
                name="images"
                rules={{ required: 'Shop image is required' }}
                render={({ field: { value, onChange } }) => (
                  <ImagePickerInput
                    label="Shop Image"
                    value={value}
                    multiple={true}
                    onChange={onChange}
                    editable={true}
                  />
                )}
              />
              {errors.images && <Text style={tw`text-red-500`}>{errors.images.message}</Text>}

              {/* Shop Name */}
              <Controller
                control={control}
                name="shopName"
                rules={{ required: 'Shop name is required' }}
                render={({ field: { value, onChange } }) => (
                  <CustomTextInput
                    label="Shop Name"
                    value={value}
                    onChangeText={onChange}
                    placeholder="Enter your shop name"
                  />
                )}
              />
              {errors.shopName && <Text style={tw`text-red-500`}>{errors.shopName.message}</Text>}

              {/* Description */}
              <Controller
                control={control}
                name="description"
                rules={{ required: 'Description is required' }}
                render={({ field: { value, onChange } }) => (
                  <CustomTextInput
                    label="Description"
                    value={value}
                    onChangeText={onChange}
                    placeholder="Enter shop description"
                  />
                )}
              />
              {errors.description && <Text style={tw`text-red-500`}>{errors.description.message}</Text>}

              {/* Categories (multi-select) */}
              <Controller
                control={control}
                name="categories"
                rules={{ required: 'Select at least one category' }}
                render={({ field: { value, onChange } }) => (
                  <CustomSelect
                    options={categoryOptions}
                    label="Categories"
                    value={value}
                    onChange={onChange}
                    placeholder="Select categories"
                    multiple
                  />
                )}
              />
              {errors.categories && <Text style={tw`text-red-500`}>{errors.categories.message}</Text>}

              {/* Amenities - trialRoom, drinkingWater, ac, parking */}
              <View style={tw`mt-1 mb-3 flex flex-row flex-wrap gap-3`}>
               <Controller
                  control={control}
                  name="amenities.trialRoom"
                  render={({ field: { value, onChange } }) => (
                     <TouchableOpacity
                     style={tw`flex-row items-center mb-2`}
                     onPress={() => onChange(!value)}
                     >
                     <View style={tw`w-6 h-6 border-2 ${border} rounded-md mr-3 items-center justify-center ${value ? `bg-[${RoleBaseThemeColor('primary')}]` : ''}`}>
                        {value && <Text style={tw`text-white font-bold`}>✓</Text>}
                     </View>
                     <Text style={tw`${text}`}>Trial Room Available</Text>
                     </TouchableOpacity>
                  )}
               />
               <Controller
                  control={control}
                  name="amenities.drinkingWater"
                  render={({ field: { value, onChange } }) => (
                     <TouchableOpacity
                     style={tw`flex-row items-center mb-2`}
                     onPress={() => onChange(!value)}
                     >
                     <View style={tw`w-6 h-6 border-2 ${border} rounded-md mr-3 items-center justify-center ${value ? `bg-[${RoleBaseThemeColor('primary')}]` : ''}`}>
                        {value && <Text style={tw`text-white font-bold`}>✓</Text>}
                     </View>
                     <Text style={tw`${text}`}>Drinking Water Available</Text>
                     </TouchableOpacity>
                  )}
               />
               <Controller
                  control={control}
                  name="amenities.ac"
                  render={({ field: { value, onChange } }) => (
                     <TouchableOpacity
                     style={tw`flex-row items-center mb-2`}
                     onPress={() => onChange(!value)}
                     >
                     <View style={tw`w-6 h-6 border-2 ${border} rounded-md mr-3 items-center justify-center ${value ? `bg-[${RoleBaseThemeColor('primary')}]` : ''}`}>
                        {value && <Text style={tw`text-white font-bold`}>✓</Text>}
                     </View>
                     <Text style={tw`${text}`}>AC Available</Text>
                     </TouchableOpacity>
                  )}
               />
               <Controller
                  control={control}
                  name="amenities.parking"
                  render={({ field: { value, onChange } }) => (
                     <TouchableOpacity
                     style={tw`flex-row items-center mb-2`}
                     onPress={() => onChange(!value)}
                     >
                     <View style={tw`w-6 h-6 border-2 ${border} rounded-md mr-3 items-center justify-center ${value ? `bg-[${RoleBaseThemeColor('primary')}]` : ''}`}>
                        {value && <Text style={tw`text-white font-bold`}>✓</Text>}
                     </View>
                     <Text style={tw`${text}`}>Parking Available</Text>
                     </TouchableOpacity>
                  )}
               />
              </View>

              {/* Opening Time */}
              <Controller
                control={control}
                name="opening"
                rules={{ required: 'Opening time is required' }}
                render={({ field: { value, onChange } }) => (
                  <CustomTextInput
                    label="Opening Time"
                    value={value}
                    onChangeText={onChange}
                    placeholder="e.g. 10 am"
                  />
                )}
              />
              {errors.opening && <Text style={tw`text-red-500`}>{errors.opening.message}</Text>}

              {/* Closing Time */}
              <Controller
                control={control}
                name="closing"
                rules={{ required: 'Closing time is required' }}
                render={({ field: { value, onChange } }) => (
                  <CustomTextInput
                    label="Closing Time"
                    value={value}
                    onChangeText={onChange}
                    placeholder="e.g. 10 pm"
                  />
                )}
              />
              {errors.closing && <Text style={tw`text-red-500`}>{errors.closing.message}</Text>}

              {/* Address */}
              <Controller
                control={control}
                name="address"
                rules={{ required: 'Address is required' }}
                render={({ field: { value, onChange } }) => (
                  <CustomTextInput
                    label="Address"
                    value={value}
                    onChangeText={onChange}
                    placeholder="Enter shop address"
                  />
                )}
              />
              {errors.address && <Text style={tw`text-red-500`}>{errors.address.message}</Text>}

              {/* Location Coordinates */}
              {(errors.location?.coordinates?.[0] || errors.location?.coordinates?.[1]) && (
                <Text style={tw`text-red-500`}>
                  {errors.location?.coordinates?.[0]?.message || errors.location?.coordinates?.[1]?.message}
                </Text>
              )}

            </View>

            {/* Submit Button */}
            <View style={tw`mt-12 items-center`}>
              <TouchableOpacity
                style={tw`bg-[${RoleBaseThemeColor('primary')}] py-4 px-14 rounded-xl`}
                onPress={handleSubmit(onSubmit)}
                disabled={loading}
              >
                <Text style={tw`text-white font-semibold text-base`}>
                  {loading ? 'Registering...' : 'Register'}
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
