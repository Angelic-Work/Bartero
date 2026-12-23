// services/chatService.js
import { create } from 'zustand';
import axios from 'axios';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { refreshToken } from './authService';

const ROOT_URL = 'https://www.project-bartero.com/';



const useChatStore = create((set, get) => ({
  messages: [],
  unreadCount: 0,

  setUnreadCount: (count) => set({ unreadCount: count }),

  fetchUnreadCount: async () => {
    try {
      const response = await get().fetchWithToken("/chat/count_unread", "GET");
      const count = response.data.count;
      set({ unreadCount: count });
    } catch (error) {
      set({ unreadCount: 0 });
      console.error("fetch unread error:", error.message);
      throw error;
    }
  },

  incrementUnreadCount: () => 
    set((state) => {
      console.log("INCREMENT");
      return { unreadCount: state.unreadCount + 1 };
    }),

  decrementUnreadCount: (amount = 1) =>
    set((state) => ({
      unreadCount: Math.max(0, state.unreadCount - amount),
  })),

  fetchWithToken: async (url, method, data = null) => {
    try {
      let token = await AsyncStorage.getItem("authToken");

      if (!token) {
        throw new Error("No token found. Please log in again.");
      }

      const isFormData = data instanceof FormData;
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

  fetchMessages: async (conversationId) => {
    try {
      const response = await axios.get(`${ROOT_URL}/chat/get_convo/${conversationId}`);
      return response.data || [];
    } catch (error) {
      console.error("fetchMessages error:", error.message);
      throw error;
    }
  },

  sendMessage: async (sender, reciever, message) => {
    try {
      if (!sender || !reciever || !message) {
        console.error("Missing sender, receiver, or message");
        return;
      }
  
      const token = await AsyncStorage.getItem("authToken");
      if (!token) {
        throw new Error("No authentication token found");
      }
  
      const payload = new URLSearchParams({ sender, reciever, message });
  
      const response = await axios.post(
        `${ROOT_URL}/chat/send_msg`,
        payload,                    
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );
      
      return response.data;
  
    } catch (error) {
      const serverMessage = error.response?.data || error.message;
      console.error("sendMessage error:", serverMessage);
      throw new Error(serverMessage);
    }
  },
  
startConvoBySendingMsg: async (sender, reciever) => {
  const token = await AsyncStorage.getItem("authToken");
  if (!token) throw new Error("No access token found");

  const convo_id = [sender, reciever].sort().join("_");

  try {
    const response = await axios.get(`${ROOT_URL}/chat/get_convo/${convo_id}`);
    const existingMessages = response.data;

    if (existingMessages.length > 0) {
      return convo_id;
    }
  } catch (error) {
  }



  try {
    await axios.post(`${ROOT_URL}/chat/send_msg/`, {
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "multipart/form-data",
      },
    });

    return convo_id;
  } catch (error) {
    console.error("Error starting conversation:", error.message);
    return null;
  }
}, 
fetchLastMessage: async (conversationId) => {
  try {
    const response = await axios.get(`${ROOT_URL}/chat/get_last_msg/${conversationId}`);
    return response.data[0];
  } catch (error) {
    console.error("Error fetching last message:", error.message);
    return null;
  }
},

fetchLastMessagesForUser: async () => {
  try {
    const response = await get().fetchWithToken("/chat/chat_list", "GET");
    return response.data;
  } catch (error) {
    console.error("Error fetching last messages for user:", error.message);
    return null;
  }
}, 
markRead: async (conversationId) => {
  try {
    const response = await get().fetchWithToken(`/chat/mark_read/${conversationId}`, "POST");
    return response.data;
  } catch (error) {
    console.error("Error marking messages as read:", error.message);
    return null;
  }
}
  
}));

export default useChatStore;