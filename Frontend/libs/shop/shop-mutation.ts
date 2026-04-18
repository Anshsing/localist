// @ts-nocheck
import { ImageApi } from "@/components/api/api";
import { useMutation } from "@tanstack/react-query";
import { ToastAndroid } from "react-native";


export const useAddShopMutation = () => {
   const mutate = useMutation({
      mutationFn: async (data) => {
         const response = await ImageApi.post("/shop/add", data)
         return response?.data
      },
      onSuccess: (data) => {
         console.log("Shop added successfully:", data)
         // Invalidate or refetch queries if needed
         ToastAndroid.show("Shop added successfully", ToastAndroid.SHORT);
      }
      , onError: (error) => {
         console.log("Error adding shop:", JSON.stringify(error.response?.data) || error?.message)
         // Show a toast or alert with the error message
         ToastAndroid.show(error.response?.data?.message || error?.message, ToastAndroid.SHORT);
      },
   })
   return mutate
}