// @ts-nocheck

import api from "@/components/api/api";
import { setUserData } from "@/redux/slices/user-slices";
import { useQuery } from "@tanstack/react-query";
import { useDispatch } from "react-redux";

export const useMe = () => {
   const dispatch = useDispatch()
   return useQuery({
      queryKey: ["use-me"],
      queryFn: async () => {
         const response = await api.get("/user/me");
         // dispatch(setUser(response.data?.data));
         return response.data;
      },
      staleTime: 5 * 60 * 1000, // Cache for 5 minutes
      retry: 2, // Retry twice on failure
      onSuccess: (data) => {
         dispatch(setUserData(data?.data));
      }
   });
};