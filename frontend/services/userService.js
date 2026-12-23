import { create } from 'zustand';
import axios from 'axios';
import { Alert } from "react-native";
import AsyncStorage from '@react-native-async-storage/async-storage';
import { refreshToken } from './authService';

const ROOT_URL = 'https://www.project-bartero.com/';

const useStore = create((set, get) => ({
  users: [],
  user: null,
  username: "",
  password: "",
  email: "",
  name: "",
  age: "",
  street: "",
  city: "",
  state: "",
  zip_code: "",
  preferences: "",
  offers: "",
  profile_pic: "",
  trades: [],
  matches: [],
  error: null,
  radius: 10,

  matches: {
    data: {
      offer_specific_matches: {
        offers: [],
        hide: [],
      },
      general_preference_matches: {
        offers: [],
        hide: [],
      },
      closet_users: [],
    },
  },

  resetError: () => {
    set({ error: null });
  },

  fetchWithToken: async (url, method, data = null) => {
    try {
      let token = await AsyncStorage.getItem("authToken");

      if (!token) {
        throw new Error("No token found. Please log in again.");
      }

      const config = {
        method,
        url: `${ROOT_URL}${url}`,
        headers: { Authorization: `Bearer ${token}` },
      };

      if (method.toUpperCase() === "GET" && data) {
        config.params = data;  // Pass query params for GET requests
      } else if (data) {
        config.data = data;    // Pass body for POST/PUT requests
      }

      const response = await axios(config);
      return response;
    } catch (error) {
      if (error.response && error.response.status === 401) {
   

        const newToken = await refreshToken();
        if (newToken) {
   

          const retryConfig = {
            method,
            url: `${ROOT_URL}${url}`,
            headers: { Authorization: `Bearer ${newToken}` },
          };

          if (method.toUpperCase() === "GET" && data) {
            retryConfig.params = data;
          } else if (data) {
            retryConfig.data = data;
          }

          const retryResponse = await axios(retryConfig);
          return retryResponse;
        } else {
          Alert.alert("Session Expired", "Please log in again.");
          throw new Error("Session expired");
        }
      } else {
        throw error;
      }
    }
  },

  fetchAllUsers: async () => {
    try {

      const response = await get().fetchWithToken("/users/get", "GET");
      set({ users: response.data });
    } catch (error) {
      set({ error: error.message });
      console.error("Error fetching all users:", error.message);
    }
  },

  fetchUserByUsername: async (username) => {
    try {

      const response = await get().fetchWithToken("/users/get", 'GET', { username });
      const user = response.data?.[0] || null; // take first user from returned array
      return user; 
    } catch (error) {
      set({ error: error.message });
      console.error('Error fetching user by username:', error.message);
      return null;
    }
  },

  createUser: async (formData) => {
    try {
    
      const response = await get().fetchWithToken("/users/create_profile", "POST", formData);


      if (response.ok) {
        Alert.alert("Success", response.data.message);
      } else {
        Alert.alert("Error", response.data.error);
      }

      set({ user: response.data });
    } catch (error) {
      set({ error: error.message });
      console.error('Error creating new user profile:', error.message);
    }
  },

  
  updateUser: async (updates) => {
    try {
      const response = await get().fetchWithToken("/users/edit_profile", 'PATCH', updates);
      // After successful update, fetch the updated user data
      const username = await AsyncStorage.getItem("username");
      if (username) {
        const updatedUser = await get().fetchUserByUsername(username);
        if (updatedUser) {
          set({ user: updatedUser });
        }
      }
    } catch (error) {
      set({ error: error.message });
      console.error('Error updating user:', error.message);
    }
  },

  updateImage: async (updates) => {
    try {
      const response = await get().fetchWithToken("/users/update_profile_pic", 'PATCH', updates);
    } catch (error) {
      set({ error: error.message });
      console.error('Error updating image:', error.message);
    }
  },

  updateResume: async (updates) => {
    try {
      const formData = new FormData();
      formData.append('file', {
        uri: updates.file.uri,
        name: updates.file.name,
        type: updates.file.mimeType,
      });
  
      const response = await get().fetchWithToken(
        "/users/update_resume",
        'PATCH',
        formData,
        { 'Content-Type': 'multipart/form-data' } // Required for FormData
      );
  
      return response.data.image_url;
    } catch (error) {
      set({ error: error.message });
      console.error('Error updating resume:', error.message);
      return null; 
    }
  },
  
  fetchAllUsers: async () => {
    try {
      const response = await axios.get(`${ROOT_URL}/users/get`);
      set({ users: response.data });

    } catch (error) {
      set({ error: error.message });
      console.error('Error fetching all users:', error.message);
    }
  },

  createUser: async (formData) => {
    try {

      let response = await fetch(
        `${ROOT_URL}/users/create_profile`,
        {
          method: "POST",
          body: formData,
        }
      );

      let json = await response.json();
      
      if (response.ok) {
        Alert.alert("Success", json.message);
      } else {
        Alert.alert("Error", json.error);
      }
      set({ user: response.data });
    } catch (error) {

      Alert.alert("Error", error.message);
      set({ error: error.message });
      console.error('error creating new user profile:', error.message);
    }
  },

  deleteUser: async (logout) => {
    try {
      const response = await get().fetchWithToken("/users/delete", 'DELETE');
      logout(); 

    } catch (error) {
      set({ error: error.message });
      console.error('Error deleting user:', error.message);
    }
  },


  fetchCurrentUser: async () => {
    try {
   
  
      const token = await AsyncStorage.getItem("authToken");
  
      if (!token) {
        throw new Error("No access token found");
      }
  
      const response = await axios.get(`${ROOT_URL}/users/get_username`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

  
      set({ currentUser: response.data["username"] });
      set({ username: response.data["username"] });
    } catch (error) {
      set({ error: error.message });
      console.error('error fetching current user:', error.message);
    }
  },

  fetchCurrentUser1: async () => {
    try {

  
      const token = await AsyncStorage.getItem("authToken");
  
      if (!token) {
        throw new Error("No access token found");
      }
  
      const response = await axios.get(`${ROOT_URL}/users/get_username`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });
  
      const userData = response.data; 
  
      set({
        user: {
          username: userData["username"],
          first_name: userData["first_name"] || "",
          last_name: userData["last_name"] || "",
          email: userData["email"] || "",
          profile_pic: userData["profile_pic"] || "",
        },
        currentUser: userData["username"],
        username: userData["username"],
      });
    } catch (error) {
      set({ error: error.message });
      console.error('error fetching current user:', error.message);
    }
  },
  
  fetchUserById: async (username) => {
    try {

      const token = await AsyncStorage.getItem("authToken");
      if (!token) {
        throw new Error("No access token found");
      }
      const response = await axios.get(`${ROOT_URL}/users/get?username=${username}`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      set({ user: response.data[0] });
    } catch (error) {
      set({ error: error.message })
      console.error('error fetching user by id:', error.message);
    }
  },

  fetchOfferByIdRaw: async (offerId) => {
    try {
      const response = await axios.get(`${ROOT_URL}/offers/get_by_id/${offerId}`);
      return response.data;
    } catch (error) {
      console.error(`Failed to fetch offer ${offerId}:`, error.message);
      return null;
    }
  },

  fetchHideMatch: async (username, offerId) => {
  const token = await AsyncStorage.getItem("authToken");

  if (!token) {
    throw new Error("No access token found");
  }

  try {

    const response = await axios.post(
      `${ROOT_URL}/match/hide_matches`,
      {
        offer_id: offerId,
      },
      {
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
      }
    );

    return response.data;
  } catch (error) {
    if (error.response) {
      console.error("FE Error response status:", error.response.status);
      console.error("FE Error response data:", error.response.data);
      console.error("FE Error response headers:", error.response.headers);
    } else {
      console.error("FE Error hiding match:", error.message);
    }
    return null;
  }
},
 
  fetchOfferSpecificMatches: async (username) => {

    const token = await AsyncStorage.getItem("authToken");

    if (!token) {
      throw new Error("No access token found");
    }
  
    try {
      const response = await axios.post(
        `${ROOT_URL}/match/run_match/${username}`,
      );
      
      const offerMatches = response.data || [];
  
      set({ matches: offerMatches });
      return offerMatches;
    } catch (error) {
      set({ error: error.message});
      console.error("Error fetching offer-specific matches:", error.message);
      return null;
    }
  },


  refreshMatches: async () => {
  const token = await AsyncStorage.getItem("authToken");

  if (!token) {
    throw new Error("No access token found");
  }

  try {

    const response = await axios.post(
      `${ROOT_URL}/match/refresh_matches`,
      {},
      {
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
      }
    );


    return response.data;
  } catch (error) {
    if (error.response) {
      console.error("Error response status:", error.response.status);
      console.error("Error response data:", error.response.data);
    } else {
      console.error("Error refreshing matches:", error.message);
    }
    throw error;
  }
},

  
  updateUserPreferredDistance: async (radius) => {
    try {
      // Ensure radius is a number and within reasonable bounds
      const radiusValue = Number(radius);
      if (isNaN(radiusValue) || radiusValue < 0) {
        throw new Error("Invalid radius value");
      }

      const payload = {
        radius: radiusValue
      };
      
      const response = await get().fetchWithToken("/match/update_radius", "POST", payload);

      if (response.status === 200) {
        set({ radius: radiusValue });
        return true;
      } else {
        throw new Error("Failed to update radius");
      }
    } catch (error) {
      console.error("Error updating radius:", error);
      set({ error: error.message });
      throw error;
    }
  },

  fetchUserPreferredDistance: async () => {
    try {
      const response = await get().fetchWithToken("/match/get_radius", "GET");

      if (response.status === 200) {
        // Only update radius if it's not already set
        const currentRadius = get().radius;
        if (currentRadius === 10) { // Only update if it's the default value
          set({ radius: response.data.radius });
        }
        return response.data.radius;
      } else {
        console.error('Unexpected response status:', response.status);
        return null;
      }
    } catch (error) {
      console.log("Error details:", {
        message: error.message,
        response: error.response?.data,
        status: error.response?.status
      });
      
      let errorMessage = error.message;
      try {
        if (error.response?.data && typeof error.response.data === 'string') {
          const errorData = JSON.parse(error.response.data);
          errorMessage = errorData.message || error.message;
        }
      } catch (e) {

      }
      
      set({ error: errorMessage });
      console.error('Error fetching user preferred distance:', errorMessage);
      return null;
    }
  },

  updateUserRating: async (username, newRating) => {
    try {
      const token = await AsyncStorage.getItem("authToken");
      if (!token) {
        throw new Error("No access token found");
      }
  
      const response = await fetch(`${ROOT_URL}/users/review/${username}`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ new_rating: newRating }),
      });
  
      let json = await response.json();

  
      if (response.ok) {
        Alert.alert("Success", json.message);
      } else {
        Alert.alert("Error", json.error);
      }

      await useStore.getState().fetchUserById(username);
  
    } catch (error) {
 
      Alert.alert("Error", error.message);
      set({ error: error.message });
      console.error('Error updating user rating:', error.message);
    }
  },  

}));

export default useStore;