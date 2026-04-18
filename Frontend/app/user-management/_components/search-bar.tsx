import InputText from '@/components/ui/InputText';
import React from 'react';
import { View } from 'react-native';
import tw from 'twrnc';

type Props = {
  value: string;
  onChange: (v: string) => void;
  placeholder?: string;
};

const SearchBar: React.FC<Props> = ({ value, onChange, placeholder = 'Search User...' }) => {
  return (
    <View style={tw`mb-4`}> 
      <InputText value={value} onChangeText={onChange} placeholder={placeholder} />
    </View>
  );
};

export default SearchBar;
