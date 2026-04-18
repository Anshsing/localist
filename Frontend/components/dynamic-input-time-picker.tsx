import { MaterialIcons } from '@expo/vector-icons'
import DateTimePicker from '@react-native-community/datetimepicker'
import React, { useState } from 'react'
import { Platform, Text, TouchableOpacity, View } from 'react-native'
import tw from 'twrnc'
import { RoleBaseThemeColor, ThemeColors, useThemeColors } from './color/theme-color'

interface DynamicInputTimePickerProps {
   value?: string
   onTimeChange: (time: string) => void
   placeholder?: string
   format24Hour?: boolean
   label?: string
   disabled?: boolean
   style?: object
   textStyle?: object
   error?: boolean
   isFocused?: boolean
   placeholderTextColor?: string
}

const DynamicInputTimePicker: React.FC<DynamicInputTimePickerProps> = ({
   value,
   onTimeChange,
   label = "Select time",
   placeholder = "Select time",
   format24Hour = false,
   disabled = false,
   style,
   textStyle,
   error,
   isFocused,
   placeholderTextColor
}) => {
   const [showPicker, setShowPicker] = useState(false)
   const [selectedDate, setSelectedDate] = useState(new Date())
   // const themeColors = useThemeColors()
   const { card, card2, text, text2, border } = useThemeColors();

   // Parse existing value if available
   React.useEffect(() => {
      if (value) {
         const timeRegex = /(\d{1,2}):(\d{2})(?:\s*(AM|PM))?/i
         const match = value.match(timeRegex)
         if (match) {
            let hours = parseInt(match[1], 10)
            const minutes = parseInt(match[2], 10)
            const period = match[3]

            if (!format24Hour && period) {
               if (period.toUpperCase() === 'PM' && hours !== 12) {
                  hours += 12
               } else if (period.toUpperCase() === 'AM' && hours === 12) {
                  hours = 0
               }
            }

            const date = new Date()
            date.setHours(hours, minutes, 0, 0)
            setSelectedDate(date)
         }
      }
   }, [value, format24Hour])

   const formatTime = (date: Date): string => {
      const hours = date.getHours()
      const minutes = date.getMinutes()
      
      if (format24Hour) {
         return `${hours.toString().padStart(2, '0')}:${minutes.toString().padStart(2, '0')}`
      } else {
         const period = hours >= 12 ? 'PM' : 'AM'
         const displayHours = hours === 0 ? 12 : hours > 12 ? hours - 12 : hours
         return `${displayHours}:${minutes.toString().padStart(2, '0')} ${period}`
      }
   }

   const handleTimeChange = (event: any, selectedTime?: Date) => {
      
      if (Platform.OS === 'android') {
         setShowPicker(false)
      }
      
      if (selectedTime) {
         setSelectedDate(selectedTime)
         const timeString = formatTime(selectedTime)
         onTimeChange(timeString)
      } else if (Platform.OS === 'android') {
         // User cancelled on Android
         setShowPicker(false)
      }
   }

   const handleIOSConfirm = () => {
      const timeString = formatTime(selectedDate)
      onTimeChange(timeString)
      setShowPicker(false)
   }

      const getBorderColor = () => {
         if (error) return ThemeColors.danger;
         if (isFocused) return RoleBaseThemeColor("secondary") || ThemeColors.org;
         return ThemeColors.light;
      };

   return (
      <View style={[tw`my-2`, style]}>
         {label && <Text style={[tw`mb-2 text-lg font-bold ${text2}`]}>{label}</Text>}
         
         <TouchableOpacity
            onPress={() => !disabled && setShowPicker(true)}
            style={[
               tw`flex-row items-center justify-between rounded-lg px-3 py-4 ${card}`,
               disabled && tw`opacity-60`
            ]}
            disabled={disabled}
         >
            <Text
               style={[
                  tw`text-base ${text2}`,
                  // { color: value ? ThemeColors.card1 : (placeholderTextColor || ThemeColors.lighttxt) },
                  textStyle,
               ]}
            >
               {value || placeholder}
            </Text>
            <MaterialIcons 
               size={24}
               name='keyboard-arrow-down'
               style={[tw`${text2}`]}
            />
         </TouchableOpacity>
         
         {showPicker && (
            <>
               {Platform.OS === 'ios' && (
                  <View style={[
                     tw`absolute top-14 left-0 right-0 rounded-xl z-50`,
                     { borderColor: getBorderColor() },
                     { 
                        backgroundColor: ThemeColors.bg,
                        elevation: 8,
                        shadowOffset: { width: 0, height: 4 },
                        shadowOpacity: 0.25,
                        shadowRadius: 8,
                     }
                  ]}>
                     <View style={[
                        tw`flex-row justify-between items-center px-4 py-3 border-b`,
                        { borderBottomColor: ThemeColors.light }
                     ]}>
                        <TouchableOpacity 
                           onPress={() => setShowPicker(false)}
                           style={tw`py-2 px-3`}
                        >
                           <Text style={[tw`text-base font-semibold`, { color: ThemeColors.danger }]}>
                              Cancel
                           </Text>
                        </TouchableOpacity>
                        <TouchableOpacity 
                           onPress={handleIOSConfirm}
                           style={tw`py-2 px-3`}
                        >
                           <Text style={[tw`text-base font-semibold`, { color: ThemeColors.org }]}>
                              Done
                           </Text>
                        </TouchableOpacity>
                     </View>
                     <DateTimePicker
                        value={selectedDate}
                        mode="time"
                        is24Hour={format24Hour}
                        display="spinner"
                        onChange={handleTimeChange}
                        textColor={ThemeColors.card1}
                     />
                  </View>
               )}
               
               {Platform.OS === 'android' && (
                  <DateTimePicker
                     value={selectedDate}
                     mode="time"
                     is24Hour={format24Hour}
                     display="spinner"
                     onChange={handleTimeChange}
                  />
               )}
            </>
         )}
      </View>
   )
}

export default DynamicInputTimePicker