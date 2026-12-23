import AsyncStorage from '@react-native-async-storage/async-storage';
import axios from 'axios';


const LOGIN_URL = 'https://www.project-bartero.com/users/login'; 
const BASE_URL = 'https://www.project-bartero.com/users'; 
const REFRESH_URL = 'https://www.project-bartero.com/users/refresh'

export const loginUser = async (username, password) => {
  try {
      const response = await fetch(LOGIN_URL, {
          method: 'POST',
          headers: {
              'Content-Type': 'application/json',
          },
          body: JSON.stringify({ username, password }),
      });

      const data = await response.json();
      if (!response.ok) {
          return { error: "Invalid login" };
      }

      return data;
  } catch (error) {
      throw error;
  }
};


export const logoutUser = async () => {
  const accessToken = await AsyncStorage.getItem("authToken");
  const refreshToken = await AsyncStorage.getItem("refreshToken");

  const logout = async (token, url) => {
    if (!token) return;
    try {
      const res = await fetch(url, {
        method: 'POST',
        headers: { Authorization: `Bearer ${token}` },
      });
      console.log(`Logged out from ${url} with status ${res.status}`);
    } catch (error) {
      console.error(`Error logging out token at ${url}:`, error.message);
    }
  };

  await Promise.all([
    logout(accessToken, `${BASE_URL}/logout`),
    logout(refreshToken, `${BASE_URL}/logout_refresh`),
  ]);

  await AsyncStorage.multiRemove(["authToken", "refreshToken"]);
};

export const refreshToken = async () => {
    try {
      const storedRefreshToken = await AsyncStorage.getItem("refreshToken");
      if (!storedRefreshToken) {
        console.log("No refresh token found, logging out...");
        return null;
      }
  
      const response = await axios.post(REFRESH_URL, {}, {
        headers: { Authorization: `Bearer ${storedRefreshToken}` },
      });
  
      const newAccessToken = response.data.access_token;
      await AsyncStorage.setItem("authToken", newAccessToken);
      return newAccessToken;
    } catch (error) {
      console.error("Failed to refresh token:", error);
      return null;
    }
  };
  