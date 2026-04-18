// @ts-nocheck
import { Ionicons } from '@expo/vector-icons';
import React, { useState } from 'react';
import {
  Animated,
  FlatList,
  Modal,
  Text,
  TouchableOpacity,
  TouchableWithoutFeedback,
  useColorScheme,
  View,
} from 'react-native';
import tw from 'twrnc';
import { useThemeColors } from '../color/theme-color';

interface Option<T> {
  label: string;
  value: T;
}

interface CustomSelectProps<T> {
  options: Option<T>[];
  value: T | T[] | null;
  onChange: (value: T | T[]) => void;
  placeholder?: string;
  disabled?: boolean;
  label?: string;
  multiselect?: boolean;
}

function CustomSelect<T>({
  options,
  value,
  onChange,
  placeholder = 'Select an option',
  disabled = false,
  label,
  multiselect = false,
}: CustomSelectProps<T>) {
  const { bg, card, card2, text, border } = useThemeColors();
  const [modalVisible, setModalVisible] = useState(false);
  const [slideAnim] = useState(new Animated.Value(0));
  const [isAnimating, setIsAnimating] = useState(false);
  const mode = useColorScheme();
  const isDark = mode === 'dark';


  // For multiselect, value is T[]
  const selectedOptions: Option<T>[] = multiselect && Array.isArray(value)
    ? options.filter((opt) => (value as T[]).includes(opt.value))
    : [];
  const selectedOption = !multiselect ? options.find((opt) => opt.value === value) : undefined;

  const openModal = () => {
    if (disabled || isAnimating) return;

    setModalVisible(true);
    setIsAnimating(true);
    Animated.timing(slideAnim, {
      toValue: 1,
      duration: 300,
      useNativeDriver: true,
    }).start(() => setIsAnimating(false));
  };

  const closeModal = () => {
    if (isAnimating) return;

    setIsAnimating(true);
    Animated.timing(slideAnim, {
      toValue: 0,
      duration: 300,
      useNativeDriver: true,
    }).start(() => {
      setModalVisible(false);
      setIsAnimating(false);
    });
  };


  const handleSelect = (option: Option<T>) => {
    if (multiselect) {
      let newValue: T[] = Array.isArray(value) ? [...value] : [];
      const idx = newValue.findIndex((v) => v === option.value);
      if (idx > -1) {
        newValue.splice(idx, 1); // Deselect
      } else {
        newValue.push(option.value); // Select
      }
      onChange(newValue);
    } else {
      onChange(option.value);
      closeModal();
    }
  };

  return (
    <View style={tw`w-full`}> 
      {label && (
        <Text style={tw`mb-2 text-sm font-medium ${text}`}>
          {label}
        </Text>
      )}
      <TouchableOpacity
        onPress={openModal}
        style={tw.style(
          `px-4 py-3 rounded-lg border ${border} flex-row justify-between items-center`,
          card,
          disabled ? 'opacity-50' : ''
        )}
        activeOpacity={0.8}
        disabled={disabled}
        accessibilityRole="button"
        accessibilityLabel={placeholder}
      >
        <Text
          style={tw.style(
            `${text} text-base border ${isDark ? 'border-gray-800' : 'border-gray-100'}`,
            (!selectedOption && (!multiselect || selectedOptions.length === 0)) ? `text-gray-500` : ''
          )}
        >
          {multiselect
            ? (selectedOptions.length > 0
                ? selectedOptions.map((opt) => opt.label).join(', ')
                : placeholder)
            : (selectedOption ? selectedOption.label : placeholder)
          }
        </Text>
        <Ionicons
          name="chevron-down"
          size={18}
          color={tw.color('gray-500')}
        />
      </TouchableOpacity>

      <Modal
         transparent
         visible={modalVisible}
         animationType="none"
         onRequestClose={closeModal}
      >
        <TouchableWithoutFeedback onPress={closeModal}>
          <View style={tw`flex-1 bg-black bg-opacity-40`}>
            <Animated.View
              style={[
                tw`absolute bottom-0 left-0 right-0 rounded-t-xl p-2 pb-6 ${card}`,
                {
                  transform: [
                    {
                      translateY: slideAnim.interpolate({
                        inputRange: [0, 1],
                        outputRange: [600, 0],
                      }),
                    },
                  ],
                },
              ]}
            >
               <View style={tw`py-4 px-5 `}>
                  <Text style={tw`${text} text-lg font-medium text-center`}>
                     {placeholder}
                  </Text>
                  <TouchableOpacity
                     style={tw`absolute right-4 top-4`}
                     onPress={closeModal}
                  >
                     <Ionicons name="close" size={22} color={tw.color('gray-500')} />
                  </TouchableOpacity>
               </View>

               <FlatList
                  data={options}
                  keyExtractor={(item) => item.value?.toString()}
                  style={tw`max-h-80`}
                  renderItem={({ item }) => {
                    const isSelected = multiselect
                      ? Array.isArray(value) && value.includes(item.value)
                      : item.value === value;
                    return (
                      <TouchableOpacity
                        style={tw.style(
                          `py-4 px-5 border-b ${border}`,
                          isSelected && card
                        )}
                        onPress={() => handleSelect(item)}
                      >
                        <View style={tw`flex-row justify-between items-center`}>
                          <Text style={tw`${text} text-base border ${isDark ? 'border-gray-800' : 'border-gray-100'}`}>{item.label}</Text>
                          {isSelected && (
                            <Ionicons name={multiselect ? 'checkbox' : 'checkmark'} size={18} color={tw.color(text)} />
                          )}
                        </View>
                      </TouchableOpacity>
                    );
                  }}
               />
               {multiselect && (
                 <TouchableOpacity
                   style={tw`mt-4 bg-blue-500 py-3 rounded-lg items-center`}
                   onPress={closeModal}
                 >
                   <Text style={tw`text-white font-semibold`}>Done</Text>
                 </TouchableOpacity>
               )}
            </Animated.View>
          </View>
        </TouchableWithoutFeedback>
      </Modal>
    </View>
  );
}

export default CustomSelect;
