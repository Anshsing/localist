import { Ionicons } from '@expo/vector-icons';
import React, { useState } from 'react';
import {
  Text,
  TextInput,
  TextInputProps,
  TouchableOpacity,
  View,
} from 'react-native';
import tw from 'twrnc';
import { RoleBaseThemeColor, useThemeColors } from '../color/theme-color'; // Adjust path if needed

interface CustomTextInputProps extends TextInputProps {
  label?: string;
  error?: string;
  secureText?: boolean;
  value: string;
  onChangeText: (text: string) => void;
  placeholder?: string;
  editable?: boolean;
  errMsg?: string;
}

const CustomTextInput: React.FC<CustomTextInputProps> = ({
  label,
  error,
  secureText = false,
  value,
  onChangeText,
  placeholder,
  editable = true,
  errMsg='',
  ...rest
}) => {
  const [isFocused, setIsFocused] = useState(false);
  const [isPasswordVisible, setIsPasswordVisible] = useState(false);

  const { card, card2, text, text2, border } = useThemeColors();

  return (
    <View style={tw`w-full`}>
      {label && (
        <Text style={tw`mb-2 text-sm font-medium ${text}`}>
          {label}
        </Text>
      )}

      <View
        style={tw.style(
          `flex-row items-center border rounded-lg px-3 py-3 ${card} ${errMsg && 'border-red-500'}`,
          isFocused && `border-[${RoleBaseThemeColor("secondary")}] border-opacity-40`,
          error && 'border-red-500',
          !editable && `${card2} opacity-60`,
          !isFocused && !error && border
        )}
      >
        <TextInput
          style={tw`flex-1 text-base ${text} py-1`}
          value={value}
          onChangeText={onChangeText}
          placeholder={placeholder}
          placeholderTextColor="#999"
          secureTextEntry={secureText && !isPasswordVisible}
          onFocus={() => setIsFocused(true)}
          onBlur={() => setIsFocused(false)}
          editable={editable}
          {...rest}
        />

        {secureText && (
          <TouchableOpacity
            onPress={() => setIsPasswordVisible(prev => !prev)}
            style={tw`ml-2`}
            hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
          >
            <Ionicons
              name={isPasswordVisible ? 'eye-off' : 'eye'}
              size={20}
              color="#777"
            />
          </TouchableOpacity>
        )}
      </View>
      {errMsg ? (
        <Text style={tw`text-red-500 text-xs mt-1`}>
          {errMsg}
        </Text>
      ) : null}

      {error && (
        <Text style={tw`text-red-500 text-xs mt-1`}>
          {error}
        </Text>
      )}
    </View>
  );
};

export default CustomTextInput;
