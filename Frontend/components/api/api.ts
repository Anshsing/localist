// @ts-nocheck
import AsyncStorage from "@react-native-async-storage/async-storage";
import axios from "axios";

const getToken = async () => {
  // Use the correct key and parse the token if stored as JSON
  const stored = await AsyncStorage.getItem("localist_auth_token");
  if (!stored) return null;
  try {
    // If stored as JSON: { token: "..." }
    const parsed = JSON.parse(stored);
    return parsed.token || null;
  } catch {
    // If stored as plain string
    return stored;
  }
};
let baseUrl = "https://localist-7bau.onrender.com/api/"



const api = axios.create({
  baseURL: baseUrl, // Replace with your actual base URL
  // headers: {
  //   "Content-Type": "application/json",
  // },
});

export const ImageApi = axios.create({
  baseURL: baseUrl,
  headers: {
    "Content-Type": "multipart/form-data",
  },
});



// Add a request interceptor to include the token in the Authorization header
// api.interceptors.request.use(
//   async (config) => {
//     const token = await getToken();
//     // console.log('my token :::::::::' , token)
    
//     if (token) {
//       config.headers["Authorization"] = `Bearer ${token}`; // Ensure it's Bearer <token>
//     }
//     return config;
//   },
//   (error) => {
//     return Promise.reject(error);
//   }
// );

api.interceptors.request.use(
  async (config) => {
    const token = await getToken(); // Always get the latest token
    // console.log('my token :::::::::', token);
    if (token) {
      config.headers["Authorization"] = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);


ImageApi.interceptors.request.use(
  async (config) => {
    const token = await getToken();
    if (token) {
      config.headers["Authorization"] = `Bearer ${token}`; // Ensure it's Bearer <token>
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

export default api;