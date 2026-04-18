// @ts-nocheck
import api from "@/components/api/api"
import { useMutation } from "@tanstack/react-query"
import { useRouter } from "expo-router"
import { ToastAndroid } from "react-native"

export const useUserRegistration = ()=>{
   const router = useRouter()
   const mutate = useMutation({
      mutationFn : async(data)=>{
         console.log(JSON.stringify(data, null, 2))
         var response;
         if(data.role === 'shopowner'){
            console.log("Hittin shop owner ")
            response = await api.post("/auth/shopowner/register",data)
         }else{
            console.log("Hittin user ")
            response = await api.post("/auth/user/register",data)
         }
         return response?.data;
      },onSuccess:(data)=>{
         console.log(data)
         ToastAndroid.show("Registration successful",ToastAndroid.SHORT)
         // router.push("/")
      },onError:(error)=>{
         console.log(error)
         ToastAndroid.show(error?.response?.data?.error || "Something went wrong",ToastAndroid.LONG)
      }
   })
   return mutate ;
}


export const useAuthentication = () => {
   const router = useRouter()
   const mutate = useMutation({
      mutationFn: async (data) => {
         // console.log(JSON.stringify(data, null, 2))
         var response;
         if(data.role === 'shopowner'){
            console.log("Hittin shop owner ")
            response = await api.post("/auth/shopowner/login",data)
         }else{
            console.log("Hittin user ")
            response = await api.post("/auth/user/login",data)
         }
         return response?.data
      }, 
      onSuccess: (data) => {
         console.log(data)
         ToastAndroid.show("Login successful", ToastAndroid.SHORT)
         router.replace("/")
      }, 
      onError: (error) => {
         console.log(error?.response?.data || error.message)
         ToastAndroid.show(error?.response?.data?.error || "Something went wrong", ToastAndroid.LONG)
      }
   })
   return mutate;
}