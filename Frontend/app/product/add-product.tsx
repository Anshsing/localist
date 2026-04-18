// @ts-nocheck
import { RoleBaseThemeColor, useThemeColors } from '@/components/color/theme-color'
import DashHeader from '@/components/dashboard/dash-header'
import MainPageProvider from '@/components/providers/main-page-provider'
import ImagePickerInput from '@/components/ui/custom-image-picker'
import CustomSelect from '@/components/ui/custom-select'
import CustomTextInput from '@/components/ui/InputText'
import { useAddProduct } from '@/libs/shop/product-mutation'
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

const sizeOptions = [
  { label: 'S', value: 'S' },
  { label: 'M', value: 'M' },
  { label: 'L', value: 'L' },
  { label: 'XL', value: 'XL' },
];

const genderOptions = [
  { label: 'Men', value: 'Men' },
  { label: 'Women', value: 'Women' },
  { label: 'Unisex', value: 'Unisex' },
];

const Register = () => {
  const { bg, card2, text, border } = useThemeColors();
  const { mutateAsync: AddProduct, isPending: loading, data: responseData } = useAddProduct();
  const mode = useColorScheme();
  const isDark = mode === 'dark';

  const [submitError, setSubmitError] = React.useState('');
  const [submitSuccess, setSubmitSuccess] = React.useState('');

  const { control, handleSubmit, setValue, reset, formState: { errors } } = useForm({
    defaultValues: {
      productName: '',
      price: '',
      size: '',
      gender: '',
      images: null,
      availableCount: '',
    }
  });

  const onSubmit = async (data) => {
    setSubmitError('');
    setSubmitSuccess('');
    try {
      const formData = new FormData();
      const payload = {
        productName: data.productName,
        price: Number(data.price),
        size: data.size,
        gender: data.gender,
        availableCount: Number(data.availableCount),
      };
      formData.append('productData', JSON.stringify(payload));
      if (data.images && typeof data.images === 'object' && data.images.uri) {
        formData.append('images', {
          uri: data.images.uri,
          name: data.images.fileName || 'shop.jpg',
          type: data.images.type || 'image/jpeg',
        });
      } else if (typeof data.images === 'string') {
        // fallback if only uri string
        formData.append('images', {
          uri: data.images,
          name: 'shop.jpg',
          type: 'image/jpeg',
        });
      } else if (Array.isArray(data.images)) {
        data.images.forEach((img, index) => {
          formData.append('images', {
            uri: img,
            name: img.fileName || `shop_${index}.jpg`,
            type: img.type || 'image/jpeg',
          });
        });
      }
      await AddProduct(formData);
      setSubmitSuccess('Product added successfully!');
      reset({
        productName: '',
        price: '',
        size: '',
        gender: '',
        images: null,
        availableCount: '',
      });
    } catch (err) {
      setSubmitError('Failed to add product. Please try again.');
      // Optionally log error
      console.log('Add product error:', err);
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
            <Text style={tw`${text} text-4xl font-bold`}>Add Product</Text>
          </View>

          {/* Form Area */}
          <View style={tw`${bg} flex-1 px-5 pt-8 pb-16`}>
            <View style={tw`gap-9`}>

              {/* Product Image */}
              <Controller
                control={control}
                name="images"
                rules={{ required: 'Product image is required' }}
                render={({ field: { value, onChange } }) => (
                  <ImagePickerInput
                    label="Product Photo"
                    value={value}
                    multiple={true}
                    onChange={onChange}
                    editable={true}
                  />
                )}
              />
              {errors.images && <Text style={tw`text-red-500`}>{errors.images.message}</Text>}

              {/* Product Name */}
              <Controller
                control={control}
                name="productName"
                rules={{ required: 'Product name is required' }}
                render={({ field: { value, onChange } }) => (
                  <CustomTextInput
                    label="Product Name"
                    value={value}
                    onChangeText={onChange}
                    placeholder="Enter your product name"
                  />
                )}
              />
              {errors.productName && <Text style={tw`text-red-500`}>{errors.productName.message}</Text>}

              {/* Price */}
              <Controller
                control={control}
                name="price"
                rules={{
                  required: 'Price is required',
                  pattern: { value: /^[0-9]+$/, message: 'Price must be a number' }
                }}
                render={({ field: { value, onChange } }) => (
                  <CustomTextInput
                    label="Price"
                    value={value}
                    onChangeText={onChange}
                    placeholder="Enter price"
                    keyboardType="numeric"
                  />
                )}
              />
              {errors.price && <Text style={tw`text-red-500`}>{errors.price.message}</Text>}

              {/* Size */}
              <Controller
                control={control}
                name="size"
                rules={{ required: 'Size is required' }}
                render={({ field: { value, onChange } }) => (
                  <CustomSelect
                    options={sizeOptions}
                    label="Size"
                    value={value}
                  //   multiselect ={true}
                    onChange={onChange}
                    placeholder="Select size"
                  />
                )}
              />
              {errors.size && <Text style={tw`text-red-500`}>{errors.size.message}</Text>}

              {/* Gender */}
              <Controller
                control={control}
                name="gender"
                rules={{ required: 'Gender is required' }}
                render={({ field: { value, onChange } }) => (
                  <CustomSelect
                    options={genderOptions}
                    label="Gender"
                    value={value}
                    onChange={onChange}
                    placeholder="Select gender"
                  />
                )}
              />
              {errors.gender && <Text style={tw`text-red-500`}>{errors.gender.message}</Text>}

              {/* Available Count */}
              <Controller
                control={control}
                name="availableCount"
                rules={{
                  required: 'Available count is required',
                  pattern: { value: /^[0-9]+$/, message: 'Available count must be a number' }
                }}
                render={({ field: { value, onChange } }) => (
                  <CustomTextInput
                    label="Available Count"
                    value={value}
                    onChangeText={onChange}
                    placeholder="Enter available count"
                    keyboardType="numeric"
                  />
                )}
              />
              {errors.availableCount && <Text style={tw`text-red-500`}>{errors.availableCount.message}</Text>}

            </View>

            {/* Submit Button */}
            {/* Feedback Messages */}
            {submitSuccess ? (
              <Text style={tw`text-green-600 text-center mb-2`}>{submitSuccess}</Text>
            ) : null}
            {submitError ? (
              <Text style={tw`text-red-500 text-center mb-2`}>{submitError}</Text>
            ) : null}

            <View style={tw`mt-12 items-center`}>
              <TouchableOpacity
                style={tw`bg-[${RoleBaseThemeColor('primary')}] py-4 px-14 rounded-xl ${loading ? 'opacity-60' : ''}`}
                onPress={handleSubmit(onSubmit)}
                disabled={loading}
              >
                <Text style={tw`text-white font-semibold text-base`}>
                  {loading ? 'Adding...' : 'Add Product'}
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