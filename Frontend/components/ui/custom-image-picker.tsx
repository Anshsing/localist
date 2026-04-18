// components/ui/ImagePickerInput.tsx
import { Ionicons } from '@expo/vector-icons';
import * as ImagePicker from 'expo-image-picker';
import React from 'react';
import { Alert, Image, ScrollView, Text, TouchableOpacity, useColorScheme, View } from 'react-native';
import tw from 'twrnc';
import { useThemeColors } from '../color/theme-color';

interface ImagePickerInputProps {
   label?: string;
   value: string | string[] | null; // single URI or array of URIs
   onChange: (uri: string | string[] | null) => void;
   error?: string;
   editable?: boolean;
   allowsEditing?: boolean;
   multiple?: boolean; // new prop to enable multiple selection
}

const ImagePickerInput = ({
   label,
   value,
   onChange,
   error,
   editable = true,
   allowsEditing = false,
   multiple = false,
}: ImagePickerInputProps) => {
   const { card2, text } = useThemeColors();
   const isDark = useColorScheme() === 'dark';

   const pickImage = async () => {
      if (!editable) return;

      const permissionResult = await ImagePicker.requestMediaLibraryPermissionsAsync();
      if (!permissionResult.granted) {
         Alert.alert('Permission required', 'Permission to access media is required.');
         return;
      }

      const result = await ImagePicker.launchImageLibraryAsync({
         mediaTypes: ImagePicker.MediaTypeOptions.Images,
         quality: 0.7,
         allowsEditing: allowsEditing && !multiple, // disable editing for multiple selection
         allowsMultipleSelection: multiple,
      });

      if (!result.canceled) {
         if (multiple) {
            const uris = result.assets.map(asset => asset.uri);
            onChange(uris);
         } else {
            onChange(result.assets[0].uri);
         }
      }
   };

   const removeImage = (indexToRemove: number) => {
      if (multiple && Array.isArray(value)) {
         const newImages = value.filter((_, index) => index !== indexToRemove);
         onChange(newImages.length > 0 ? newImages : null);
      } else {
         onChange(null);
      }
   };

   const renderSingleImage = () => (
      <TouchableOpacity
         activeOpacity={0.7}
         onPress={pickImage}
         style={tw`w-full h-40 rounded-xl justify-center items-center ${card2} ${
            !editable ? 'opacity-60' : ''
         } ${error ? 'border border-red-500' : ''}`}
      >
         {value ? (
            <>
               <Image
                  source={{ uri: value as string }}
                  style={tw`w-full h-full rounded-xl`}
                  resizeMode="cover"
               />
               <View style={tw`absolute bottom-2 right-2 bg-gray-800 rounded-md px-2 py-1`}>
                  <Text style={tw`text-xs text-white`}>Preview</Text>
               </View>
               <TouchableOpacity
                  onPress={() => removeImage(0)}
                  style={tw`absolute top-2 right-2 bg-red-500 rounded-full w-6 h-6 justify-center items-center`}
               >
                  <Ionicons name="close" size={16} color="white" />
               </TouchableOpacity>
            </>
         ) : (
            <View style={tw`items-center justify-center `}>
               <Ionicons name="image-outline" size={40} color="#999" />
               <Text style={tw`text-sm ${text} mt-2`}>Select an image</Text>
            </View>
         )}
      </TouchableOpacity>
   );

   const renderMultipleImages = () => (
      <View style={tw`w-full`}>
         
         <TouchableOpacity
            activeOpacity={0.7}
            onPress={pickImage}
            style={tw`w-full h-24 rounded-xl justify-center items-center ${card2} ${
               !editable ? 'opacity-60' : ''
            } ${error ? 'border border-red-500' : 'border-2 border-dashed border-gray-300'}`}
         >
            <View style={tw`items-center justify-center w-full`}>
               <Ionicons name="add" size={24} color="#999" />
               <Text style={tw`text-xs ${text} mt-1 w-full text-center`}>
                  {Array.isArray(value) && value.length > 0 ? 'Add more images' : 'Select images'}
               </Text>
            </View>
         </TouchableOpacity>
         
         <ScrollView horizontal showsHorizontalScrollIndicator={false} style={tw`mt-4`}>
            <View style={tw`flex-row`}>
               {Array.isArray(value) && value.map((uri, index) => (
                  <View key={index} style={tw`relative mr-2`}>
                     <Image
                        source={{ uri }}
                        style={tw`w-24 h-24 rounded-xl`}
                        resizeMode="cover"
                     />
                     <TouchableOpacity
                        onPress={() => removeImage(index)}
                        style={tw`absolute -top-1 -right-1 bg-red-500 rounded-full w-5 h-5 justify-center items-center`}
                     >
                        <Ionicons name="close" size={12} color="white" />
                     </TouchableOpacity>
                  </View>
               ))}
            </View>
         </ScrollView>
      </View>
   );

   return (
      <View style={tw`w-full`}>
         {label && <Text style={tw`text-sm font-medium mb-2 ${text}`}>{label}</Text>}
         
         {multiple ? renderMultipleImages() : renderSingleImage()}

         {error && <Text style={tw`text-xs text-red-500 mt-1`}>{error}</Text>}
      </View>
   );
};

export default ImagePickerInput;
