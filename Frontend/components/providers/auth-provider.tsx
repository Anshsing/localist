// @ts-nocheck
import { useAuthentication } from "@/libs/mutations/auth/auth-mutation";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { useRouter } from "expo-router";
import { createContext, useCallback, useContext, useEffect, useState } from "react";
import { ToastAndroid } from "react-native";
import { useThemeColors } from "../color/theme-color";

const GlobalContext = createContext();
export const useGlobalContext = () => useContext(GlobalContext);



const SaveTokenToStorage = async (token) => {
  try {
    await AsyncStorage.setItem("localist_auth_token", token);
  } catch (error) {
    console.error("Error saving token:", error);
  }
};


const AuthProvider = ({ children }) => {
  const [token, setToken] = useState(null);
  const [loading, setLoading] = useState(true);
  const router = useRouter();
  const { bg, text } = useThemeColors();

  // Load token from AsyncStorage when the app starts
  useEffect(() => {
    const loadToken = async () => {
      try {
        await new Promise((resolve) => setTimeout(resolve, 500)); // Delay for storage readiness
        const storedToken = await AsyncStorage.getItem("localist_auth_token");
        if (storedToken) {
          setToken(storedToken);
        } else {
          setToken(null);
          router.replace("/auth/login");
        }
      } catch (error) {
        setToken(null);
        console.error("Error loading token:", error);
      } finally {
        setLoading(false);
      }
    };
    loadToken();
  }, [router]);

  // Use react-query mutation for login, handle token in onSuccess
  const { mutate: LoginUser, isPending: isLoggingIn } = useAuthentication();

  const login = useCallback((mydata) => {
    setLoading(true);
    LoginUser(mydata, {
      onSuccess: async (data) => {
        // Expecting token in data.token (auttoken)
        const autToken = data?.token;
        if (autToken) {
          setToken(autToken);
          await SaveTokenToStorage(autToken);
          ToastAndroid.show("Login successful!", ToastAndroid.SHORT);
          router.replace("/");
        } else {
          ToastAndroid.show("No token received", ToastAndroid.LONG);
        }
        setLoading(false);
      },
      onError: (error) => {
        const errorMessage = error?.response?.data?.message || error.message || "Something went wrong!";
        ToastAndroid.show(errorMessage, ToastAndroid.LONG);
        setLoading(false);
      },
    });
  }, [LoginUser, router]);

  const logout = useCallback(async () => {
    try {
      setToken(null);
      await AsyncStorage.removeItem("localist_auth_token");
      router.replace("/auth/login");
    } catch (error) {
      console.error("Error during logout:", error?.response?.data?.message || error.message);
    } finally {
      setLoading(false);
    }
  }, [router]);


  const IsLogin = useCallback(() => !!token, [token]);

  // console.log("AuthProvider token:", IsLogin() ? "User is logged in" : "User is not logged in");

  return (
    <GlobalContext.Provider value={{ token, login, logout, loading, IsLogin: IsLogin() }}>
      {children}
    </GlobalContext.Provider>
  );
};

export default AuthProvider;
