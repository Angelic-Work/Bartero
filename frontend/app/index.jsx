import { useEffect } from "react";
import { useRouter } from "expo-router";
import AsyncStorage from "@react-native-async-storage/async-storage";

export default function Index() {
  const router = useRouter();
  
  useEffect(() => {
    const checkLogin = async () => {
      try {
        const token = await AsyncStorage.getItem("authToken");
        router.replace(token ? "/(tabs)" : "/welcome");
      } catch (error) {
        console.error("Error retrieving auth token:", error);
      }
    };
    checkLogin();
  }, []);

  return null;
}
