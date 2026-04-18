// @ts-nocheck
import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import React from "react";
import { Text, TouchableOpacity } from "react-native";
import tw from "twrnc";
import { RoleBaseThemeColor } from "./color/theme-color";


const BackHeader = ({
  title = "",
  titleStyle = {},
  iconColor = "white",
  iconSize = 25,
  path = "/",
}) => {
  const router = useRouter();

  const handleGoBack = () => {
    if (path) {
      router.replace(path);
    } else {
      router.replace('/');
      // router.back();
    }
  };

  return (
    <TouchableOpacity onPress={handleGoBack} style={[tw`flex-row w-full items-center p-2`, { backgroundColor: RoleBaseThemeColor('primary') } ]} activeOpacity={0.8}>
      <Ionicons name="chevron-back-sharp" size={iconSize} color={iconColor} />
      <Text style={[tw`text-lg text-white ml-2 w-[90%]`, titleStyle]}>{title}</Text>
    </TouchableOpacity>
  );
};

export default BackHeader;