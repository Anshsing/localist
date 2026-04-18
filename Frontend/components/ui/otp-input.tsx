// @ts-nocheck
import React, { useRef, useState } from 'react';
import { StyleSheet, TextInput, View } from 'react-native';

import tw from 'twrnc';
import { RoleBaseThemeColor, useThemeColors } from '../color/theme-color';

const OTPInput = ({ length = 6, onOTPComplete, className }) => {
  const [otp, setOtp] = useState(new Array(length).fill(''));
  const inputRefs = useRef([]);
  const { bg, card2, text, border } = useThemeColors()

  const handleChangeText = (text, index) => {
    const newOtp = [...otp];
    newOtp[index] = text;

    setOtp(newOtp);

    // Move focus to next input
    if (text && index < length - 1) {
      inputRefs.current[index + 1].focus();
    }

    // Call onOTPComplete callback when OTP is fully entered
    if (newOtp.join('').length === length) {
      onOTPComplete(newOtp.join(''));
    }
  };

  const handleKeyPress = (e, index) => {
    if (e.nativeEvent.key === 'Backspace' && otp[index] === '' && index > 0) {
      inputRefs.current[index - 1].focus();
    }
  };

  return (
    <View style={styles.container}>
      {otp.map((digit, index) => (
        <TextInput
            style={tw`m-2  border border-[${RoleBaseThemeColor('primary')}] rounded-md w-12 h-12 text-center text-lg ${className} ${text} bg-[${card2}]`}
            key={index}
            value={digit}
            onChangeText={(text) => handleChangeText(text, index)}
            onKeyPress={(e) => handleKeyPress(e, index)}
            ref={(ref) => (inputRefs.current[index] = ref)}
            // style={styles.input}
            keyboardType="number-pad"
            maxLength={1}
        />
      ))}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    backgroundColor: 'transparent',
   //  justifyContent: 'space-between',
  },
  input: {
    width: 50,
    height: 50,
    color: 'white',
    textAlign: 'center',
    fontSize: 18,
  },
});

export default OTPInput;