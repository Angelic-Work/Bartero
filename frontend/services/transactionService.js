import { create } from 'zustand';
import axios from 'axios';
import AsyncStorage from '@react-native-async-storage/async-storage';

const ROOT_URL = 'https://www.project-bartero.com/';

const transactionService = create((set, get) => ({
  trades: [],
  active_offers: null,
  in_progress_trades: null,
  past_trades: null, 
  past_offers: null,
  pending_trades: null,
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

  fetchTradesInProgress: async () => {
    try {
      const response = await get().fetchWithToken("/transaction/in_progress", "GET");

      if (response.data.message) {
        set({ in_progress_trades: [] });
      } else {
        set({ in_progress_trades: response.data });
      }
    } catch (error) {
      console.error('Error fetching in-progress trades:', error.message);
      set({ error: error.message });
    }
  },

  editTransaction: async (id, updates) => {
    try {
      const token = await AsyncStorage.getItem('accessToken');
      if(id){
        const response = await axios.patch(
          `${ROOT_URL}/transaction/edit/${id}`, updates
        );
      }
    } catch (error) {
      console.error('Error fetching in-progress trades:', error.message);
    }
  }, 

  createTransaction: async (updates) => {
    try {
      const response = await get().fetchWithToken("/transaction/create_transaction", "POST", updates);
    } catch (error) {
      console.error('Error fetching in-progress trades:', error.message);
    }
  }, 

  fetchPastTrades: async (username) => {
    try {

      const response = await get().fetchWithToken("/transaction/past", "GET");

      if (response.data.message) {
        set({ past_trades: [] });
      } else {
        set({ past_trades: response.data });
      }
    } catch (error) {
      console.error('Error fetching past trades:', error.message);
      set({ error: error.message });
    }
  },

  fetchPendingTrades: async () => {
    try {

      const response = await get().fetchWithToken("/transaction/pending", "GET");
      const data = Array.isArray(response.data) ? response.data[0] : response.data;

      if (data.message) {
        set({ pending_trades: [] });
      } else {
        set({ pending_trades: response.data });
      }
    } catch (error) {
      console.error('Error fetching past trades:', error.message);
      set({ error: error.message });
    }
  },

  updateReview: async (id, updates) => {
    try {

      let token = await AsyncStorage.getItem("authToken");

      if (!token) {
        throw new Error("No token found. Please log in again.");
      }

      let response = await axios({
        method: "POST",
        url: `${ROOT_URL}/transaction/review/${id}`,
        headers: { Authorization: `Bearer ${token}` },
        data: updates,
      });

    } catch (error) {
      console.error("Error posting review:", error.message);
      set({ error: error.message });
    }
  },

  deleteTransaction: async (id) => {
    try {
      console.log("DELETING");
      await get().fetchWithToken(`/transaction/delete/${id}`, "DELETE");
    } catch (error) {
      console.error('Error deleting offer', error.message);
    }
  }, 

  vacation: async () => {
    try {
      const response = await get().fetchWithToken(`/transaction/vacation_allowed`, "GET");
      console.log(response.data);
      return response.data;
    } catch (error) {
      console.error('Error editing offer', error.message);
    }
  }, 
  

}));

export default transactionService;
