// @ts-nocheck
import { ImageApi } from "@/components/api/api"
import { useMutation } from "@tanstack/react-query"


export const useAddProduct = () => {
   const mutate = useMutation({
      mutationFn: async (data) => {
         const response = await ImageApi.post("/products/add", data)
         return response?.data
      },
      onSuccess: (data) => {
         console.log("Product added successfully:", data)
         // Invalidate or refetch queries if needed
      }, 
      onError: (error) => {
         console.log("Error adding product:", JSON.stringify(error))
         const message = error instanceof Error ? error?.error : (error || "Failed to add product")
         // Show a toast or alert with the error message
      },
   })
   return mutate
}