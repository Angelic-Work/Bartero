import React, { useState, useEffect, useCallback } from "react";
import {
  View,
  FlatList,
  StyleSheet,
  Text,
  LayoutAnimation,
  Platform,
  UIManager,
  Image,
} from "react-native";
import ChatCard from "@/components/ui/Cards/ChatCard";
import useChatStore from "@/services/chatService";
import useStore from "@/services/userService";
import { useNavigation, useFocusEffect } from "@react-navigation/native";
import socketService from "@/services/socketService";

export default function MessagesScreen() {
  const navigation = useNavigation();
  const [chats, setChats] = useState([]);
  const [loading, setLoading] = useState(true);
  const user = useStore((state) => state.user);

  const fetchLastMessagesForUser = useChatStore(
    (state) => state.fetchLastMessagesForUser
  );
  const markRead = useChatStore((state) => state.markRead);
  const fetchUnreadCount = useChatStore((state) => state.fetchUnreadCount);
  const setUnreadCount = useChatStore((state) => state.setUnreadCount);
  const incrementUnreadCount = useChatStore((state) => state.incrementUnreadCount);

  // Enable LayoutAnimation on Android
  useEffect(() => {
    if (
      Platform.OS === "android" &&
      UIManager.setLayoutAnimationEnabledExperimental
    ) {
      UIManager.setLayoutAnimationEnabledExperimental(true);
    }
  }, []);

  // Setup socket connection & listeners
  useEffect(() => {
    if (!user?.username) return;

    socketService.initialize(user.username);

    // Load chats and join rooms on connect
    const setupChats = async () => {
      try {
        const chatList = await fetchLastMessagesForUser();
        if (chatList) {
          setChats(chatList);
          chatList.forEach((chat) => {
            socketService.joinRoom(chat.conversation_id);
          });
        }
      } catch (error) {
        console.error("Failed to fetch chats on socket connect:", error);
      }
    };

    setupChats();

    // Listen for new messages
    const onMessage = (newMessage) => {
      if (newMessage.sender !== user.username) {
        incrementUnreadCount();
      }

      LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
      setChats((prevChats) => {
        const updatedChats = [...prevChats];
        const index = updatedChats.findIndex(
          (chat) => chat.conversation_id === newMessage.room
        );

        if (index !== -1) {
          const chatToUpdate = updatedChats[index];
          const updatedChat = {
            ...chatToUpdate,
            last_message: newMessage.text,
            last_message_time: newMessage.timestamp,
          };

          // Remove from old position
          updatedChats.splice(index, 1);
          // Place updated chat at the top
          return [updatedChat, ...updatedChats];
        } else {
          // New conversation, reload full list
          fetchLastMessagesForUser().then((newList) => {
            if (newList) {
              LayoutAnimation.configureNext(
                LayoutAnimation.Presets.easeInEaseOut
              );
              setChats(newList);
            }
          });
          return updatedChats;
        }
      });
    };
    socketService.off("message");
    socketService.on("message", onMessage);

    return () => {
      // Leave rooms
      chats.forEach((chat) => {
        socketService.leaveRoom(chat.conversation_id);
      });
      socketService.disconnect();
    };
  }, [user.username]);

  // Load chats from backend
  const loadChats = async () => {
    setLoading(true);
    try {
      const chatList = await fetchLastMessagesForUser();
      setChats(chatList || []);
    } catch (error) {
      console.error("Failed to load chats:", error);
    } finally {
      setLoading(false);
    }
  };

  // Refresh chats when screen is focused
  useFocusEffect(
    useCallback(() => {
      loadChats();
    }, [])
  );

  const handleChatPress = async (chat) => {
    await markRead(chat.conversation_id);
    const newCount = await fetchUnreadCount();
    setUnreadCount(newCount);

    navigation.push("singlechat", {
      conversationId: chat.conversation_id,
      recipientUsername:
        chat.sender === user.username ? chat.reciever : chat.sender,
    });
  };

  return (
    <View style={styles.container}>
      <Text style={styles.header}>Messages</Text>
      {loading ? (
        <Text>Loading chats...</Text>
      ) : (
        <FlatList
          data={chats}
          keyExtractor={(item) => item.conversation_id}
          renderItem={({ item }) => (
            <ChatCard
              chat={item}
              username={user.username}
              onPress={handleChatPress}
            />
          )}
          ListEmptyComponent={
            <View style={styles.emptyContainer}>
              <Image
                source={require("@/assets/graphics/logo.png")}
                style={styles.emptyImage}
                resizeMode="contain"
              />
              <Text style={styles.emptyText}>No conversations found.</Text>
            </View>
          }
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    marginTop: 80,
    flex: 1,
    paddingHorizontal: 12,
  },
  header: {
    fontSize: 28,
    fontWeight: "bold",
    marginBottom: 16,
    color: "#333",
  },
  emptyContainer: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    marginTop: 50,
  },
  emptyImage: {
    width: 120,
    height: 120,
    marginBottom: 20,
  },
  emptyText: {
    fontSize: 18,
    color: "#666",
  },
});
