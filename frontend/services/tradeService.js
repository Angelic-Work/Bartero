import { create } from 'zustand';
import axios from 'axios';
import { Alert } from "react-native";
import AsyncStorage from '@react-native-async-storage/async-storage';
import { refreshToken } from './authService';

const ROOT_URL = 'https://www.project-bartero.com/';

const tradeService = create((set, get) => ({
  trades: [],
  active_offers: null,
  in_progress_offers: null,
  past_offers: null,
  error: null,

  resetError: () => {
    set({ error: null });
  },

  fetchWithToken: async (url, method, data = null) => {
    try {
      let token = await AsyncStorage.getItem("authToken");

      if (!token) {
        throw new Error("No token found. Please log in again.");
      }

      let response = await axios({
        method: method,
        url: `${ROOT_URL}${url}`,
        headers: { Authorization: `Bearer ${token}` },
        data: data,
      });

      return response;
    } catch (error) {
      if (error.response && error.response.status === 401) {


        const newToken = await refreshToken();
        if (newToken) {


          const retryResponse = await axios({
            method: method,
            url: `${ROOT_URL}${url}`,
            headers: { Authorization: `Bearer ${newToken}` },
            data: data,
          });

          return retryResponse;
        } else {
          Alert.alert("Session Expired", "Please log in again.");
        }
      } else {
        throw error;
      }
    }
  },

  fetchOfferById: async (offerId) => {
    try {

  
      const response = await axios.get(`${ROOT_URL}/offers/get_by_id/${offerId}`);
  
      set({ selected_offer: response.data, error: null });

    } catch (error) {
      set({ error: error.message });
      console.error("Error fetching offer by ID:", error.message);
    }
  },

  fetchOfferName: async (offerId) => {
    try {
      const response = await axios.get(`${ROOT_URL}/offers/get_by_id/${offerId}`);

      return response.data.offer.info.title
    } catch (error) {
      console.error("Error fetching offer by ID:", error.message);
    }
  },

  fetchDonations: async () => {
    try {
      const response = await get().fetchWithToken("/offers/get_donations", "GET");
      set({ donations: response.data, error: null });
    } catch (error) {
      set({ error: error.message });
      console.error("Error fetching donations:", error.message);
    }
  },
  
  fetchUserActiveOffers: async (username) => {
    try {
  
      // Fetch users with token handling
      const response = await axios.get(`${ROOT_URL}/offers/get_by_user/${username}/active`);

      set({ active_offers: response.data });
    } catch (error) {
      set({ error: error.message });
      console.error("Full error fetching active offers:", error.response ? error.response.data : error);
      set({ error: error.response ? error.response.data : error.message });
    }
  },

  fetchUserInProgressOffers: async (username) => {
    try {
 

      // Fetch users with token handling
      const response = await axios.get(`${ROOT_URL}/offers/get_by_user/${username}/in-progress`);

      set({ in_progress_offers: response.data });
   
    } catch (error) {
      set({ error: error.message });
      console.error("Full error fetching in progress offers:", error.response ? error.response.data : error);
      set({ error: error.response ? error.response.data : error.message });
    }
  },

  fetchUserPastOffers: async (username) => {
    try {


      // Fetch users with token handling
      const response = await axios.get(`${ROOT_URL}/offers/get_by_user/${username}/past`);

      set({ past_offers: response.data });

    } catch (error) {
      console.error("Full error fetching past offers:", error.response ? error.response.data : error);
      set({ error: error.response ? error.response.data : error.message });
    }
  },

  editOffer: async (id, updates) => {
    try {
      if(id){
        await get().fetchWithToken(`/offers/edit_offer/${id}`, "PATCH", updates);
      } else {
        return;
      }
    } catch (error) {
      console.error('Error editing offer', error.message);
    }
  }, 
  deleteOffer: async (id) => {
    try {
      await get().fetchWithToken(`/offers/delete_offer/${id}`, "DELETE");
    } catch (error) {
      console.error('Error editing offer', error.message);
    }
  }, 
  editAll: async (updates) => {
    try {
      const response = await get().fetchWithToken(`/offers/edit_all`, "PUT", updates);
      return response.data;  // Return the JSON from backend
    } catch (error) {
      return error; 
    }
  },
  
  
}));

export default tradeService;