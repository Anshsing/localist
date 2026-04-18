import { Ionicons } from '@expo/vector-icons';
import React, { forwardRef, useState } from 'react';
import {
   Text,
   TextInput,
   TextInputProps,
   TextStyle,
   TouchableOpacity,
   View,
   ViewStyle,
} from 'react-native';
import tw from 'twrnc';
import { RoleBaseThemeColor, ThemeColors, useThemeColors } from '../color/theme-color';

interface CustomTextarea extends TextInputProps {
  label?: string;
  error?: string;
  helperText?: string;
  secureText?: boolean;
  containerStyle?: ViewStyle;
  inputStyle?: TextStyle;
  labelStyle?: TextStyle;
  showCharacterCount?: boolean;
  maxCharacters?: number;
  minHeight?: number;
  maxHeight?: number;
  required?: boolean;
  leftIcon?: string;
  rightIcon?: string;
  onRightIconPress?: () => void;
  resize?: 'none' | 'vertical' | 'horizontal' | 'both';
}

const CustomTextarea = forwardRef<TextInput, CustomTextarea>(({
  label,
  error,
  helperText,
  secureText = false,
  value = '',
  onChangeText,
  placeholder,
  editable = true,
  containerStyle,
  inputStyle,
  labelStyle,
  showCharacterCount = false,
  maxCharacters,
  minHeight = 96,
  maxHeight = 200,
  required = false,
  leftIcon,
  rightIcon,
  onRightIconPress,
  resize = 'vertical',
  ...rest
}, ref) => {
  const [isFocused, setIsFocused] = useState(false);
  const [isPasswordVisible, setIsPasswordVisible] = useState(false);
  const [textHeight, setTextHeight] = useState(minHeight);

  const { card, card2, text, text2, border } = useThemeColors();

  // Character count
  const characterCount = value?.length || 0;
  const isOverLimit = maxCharacters ? characterCount > maxCharacters : false;

  // Handle text height for auto-resize
  const handleContentSizeChange = (event: any) => {
    if (resize === 'vertical' || resize === 'both') {
      const newHeight = Math.max(minHeight, Math.min(maxHeight, event.nativeEvent.contentSize.height));
      setTextHeight(newHeight);
    }
  };

  // Enhanced onChangeText with character limit
  const handleTextChange = (text: string) => {
    if (maxCharacters && text.length > maxCharacters) {
      return; // Prevent typing beyond limit
    }
    onChangeText?.(text);
  };

  // Get border color based on state
  const getBorderColor = () => {
    if (error) return ThemeColors.danger;
    if (isFocused) return RoleBaseThemeColor("secondary") || ThemeColors.org;
    return ThemeColors.light;
  };

  return (
    <View style={[tw`w-full`, containerStyle]}>
      {/* Label with required indicator */}
      {label && (
         <View style={tw`flex-row items-center mb-2`}>
            <Text style={[tw`text-sm font-medium ${text}`, labelStyle]}>
               {label}
            </Text>
            {required && (
               <Text style={[tw`text-sm ml-1`, { color: ThemeColors.danger }]}>
                  *
               </Text>
            )}
         </View>
      )}

      {/* Input Container */}
      <View
         style={tw.style(
            `flex-row border rounded-lg px-3 py-3 ${card}`,
            { borderColor: getBorderColor() },
            !editable && `${card2} opacity-60`
         )}
      >
        {/* Left Icon */}
        {leftIcon && (
          <View style={tw`mr-3 justify-start pt-1`}>
            <Ionicons
              name={leftIcon as any}
              size={20}
              color={isFocused ? RoleBaseThemeColor("secondary") || ThemeColors.org : ThemeColors.lighttxt}
            />
          </View>
        )}

        {/* Text Input */}
        <TextInput
            ref={ref}
            style={[
               tw`flex-1 text-base ${text} py-1`,
               {
                  height: resize === 'none' ? minHeight : textHeight,
                  textAlignVertical: 'top',
               },
               inputStyle
            ]}
            value={value}
            onChangeText={handleTextChange}
            placeholder={placeholder}
            placeholderTextColor={ThemeColors.lighttxt}
            secureTextEntry={secureText && !isPasswordVisible}
            onFocus={() => setIsFocused(true)}
            onBlur={() => setIsFocused(false)}
            editable={editable}
            multiline={true}
            scrollEnabled={resize === 'vertical' || resize === 'both'}
            onContentSizeChange={handleContentSizeChange}
            accessibilityLabel={label}
            accessibilityHint={helperText || placeholder}
            {...rest}
        />

        {/* Right Icons */}
        <View style={tw`ml-2 justify-start pt-1`}>
          {/* Password visibility toggle */}
          {secureText && (
            <TouchableOpacity
              onPress={() => setIsPasswordVisible(prev => !prev)}
              style={tw`p-1 mb-1`}
              hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
              accessibilityRole="button"
              accessibilityLabel={isPasswordVisible ? "Hide password" : "Show password"}
            >
              <Ionicons
                name={isPasswordVisible ? 'eye-off' : 'eye'}
                size={20}
                color={ThemeColors.lighttxt}
              />
            </TouchableOpacity>
          )}

          {/* Custom Right Icon */}
          {rightIcon && (
            <TouchableOpacity
              onPress={onRightIconPress}
              style={tw`p-1`}
              hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
              accessibilityRole="button"
              accessibilityLabel="Action button"
            >
              <Ionicons
                name={rightIcon as any}
                size={20}
                color={isFocused ? RoleBaseThemeColor("secondary") || ThemeColors.org : ThemeColors.lighttxt}
              />
            </TouchableOpacity>
          )}
        </View>
      </View>

      {/* Bottom Section: Helper Text, Error, Character Count */}
      <View style={tw`flex-row justify-between items-center mt-1`}>
        <View style={tw`flex-1`}>
          {error ? (
            <Text style={[tw`text-xs`, { color: ThemeColors.danger }]}>
              {error}
            </Text>
          ) : helperText ? (
            <Text style={[tw`text-xs`, { color: ThemeColors.lighttxt }]}>
              {helperText}
            </Text>
          ) : null}
        </View>

        {/* Character Count */}
        {showCharacterCount && (
          <Text style={[
            tw`text-xs ml-2`,
            { 
              color: isOverLimit 
                ? ThemeColors.danger 
                : maxCharacters && characterCount > maxCharacters * 0.8 
                  ? ThemeColors.warning 
                  : ThemeColors.lighttxt 
            }
          ]}>
            {characterCount}{maxCharacters ? `/${maxCharacters}` : ''}
          </Text>
        )}
      </View>
    </View>
  );
});

// Set display name for debugging
CustomTextarea.displayName = 'CustomTextarea';

export default CustomTextarea;
