import React, { useEffect, useState, useRef } from "react";
import { InteractionManager } from "react-native";
import {
  Text,
  Image,
  View,
  TextInput,
  TouchableOpacity,
  SafeAreaView,
  FlatList,
  KeyboardAvoidingView,
  Platform,
} from "react-native";
import { Ionicons, Feather } from "@expo/vector-icons";
import { useNavigation, useRoute } from "@react-navigation/native";
import socketService from "../services/socketService";
import { Keyboard } from "react-native";
import useStore from "@/services/userService";
import useChatStore from "@/services/chatService";
import { Colors } from "@/constants/colors";
import { FontSizes, FontWeights, Spacing, Border } from "@/constants/theme";
import splashIcon from "../assets/graphics/splash-icon.png";
import ChatAcceptButton from "@/components/ui/Buttons/ChatAcceptButton";
import ChatDeclineButton from "@/components/ui/Buttons/ChatDeclineButton";
import TradeIntiationModal from "@/components/ui/Modals/TradeIntiationModal";

export default function SingleChatScreen() {
  const navigation = useNavigation();
  const route = useRoute();
  const { recipientUsername } = route.params;

  const currentUser = useStore((state) => state.currentUser);
  const sender = typeof currentUser === "string" ? currentUser : currentUser?.username;

  const [recipientUser, setRecipientUser] = useState(null);
  const recipient = recipientUser?.username || recipientUsername;

  const fetchMessages = useChatStore((state) => state.fetchMessages);
  const sendMsgAPI = useChatStore((state) => state.sendMessage);
  const fetchCurrentUser = useStore((state) => state.fetchCurrentUser);
  const markAsRead = useChatStore((state) => state.markRead);

  const [messages, setMessages] = useState([]);
  const [inputText, setInputText] = useState("");
  const [userLoaded, setUserLoaded] = useState(false);
  const [conversationId, setConversationId] = useState(null);

  const flatListRef = useRef(null);

  useEffect(() => {
    const fetchRecipientUser = async () => {
      const fetchUserByUsername = useStore.getState().fetchUserByUsername;
      if (fetchUserByUsername && recipientUsername) {
        const user = await fetchUserByUsername(recipientUsername);
        setRecipientUser(user);
      } else {
        setRecipientUser(null);
      }
    };

    fetchRecipientUser();
  }, [recipientUsername]);

  useEffect(() => {
    if (messages.length > 0 && sender && conversationId) {
      markAsRead(conversationId, sender);
    }
  }, [messages]);

  useEffect(() => {
    const keyboardDidShowListener = Keyboard.addListener("keyboardDidShow", () => {
      InteractionManager.runAfterInteractions(() => {
        flatListRef.current?.scrollToEnd({ animated: true });
      });
    });

    return () => {
      keyboardDidShowListener.remove();
    };
  }, []);

  useEffect(() => {
    if (sender && recipient && sender !== recipient) {
      const idList = [sender, recipient].sort();
      const convoId = `${idList[0]}_${idList[1]}`;
      setConversationId(convoId);
    }
  }, [sender, recipient]);

  useEffect(() => {
    const loadUser = async () => {
      await fetchCurrentUser();
      setUserLoaded(true);
    };
    loadUser();
  }, []);

  useEffect(() => {
    if (userLoaded && conversationId) {
      fetchMessages(conversationId).then((msgs) => {
        const sorted = msgs.sort((a, b) => new Date(a.timestamp) - new Date(b.timestamp));
        setMessages(sorted);
      });
    }
  }, [userLoaded, conversationId]);

  useEffect(() => {
    if (!conversationId || !sender) return;

    socketService.initialize(sender);
    socketService.joinRoom(conversationId);

    const handleMessage = (data) => {
      if (typeof data === "object" && data.message) {
        setMessages((prev) => [...prev, data]);
      } else if (typeof data === "string") {
        setMessages((prev) => [...prev, { sender: "system", message: data }]);
      }
    };
    socketService.off("message");
    socketService.on("message", handleMessage);

    return () => {
      socketService.leaveRoom(conversationId);
    };
  }, [conversationId, sender]);

  useEffect(() => {
    if (messages.length > 0 && flatListRef.current) {
      flatListRef.current.scrollToEnd({ animated: true });
    }
  }, [messages]);

  const handleSendMessage = async () => {
    if (!sender || !recipient || !inputText.trim()) return;

    try {
      await sendMsgAPI(sender, recipient, inputText);

      socketService.emit("message", {
        room: conversationId,
        sender,
        message: inputText,
      });

      setInputText("");
    } catch (error) {
      console.error("Error sending message:", error.message);
    }
  };

  const renderMessage = ({ item }) => {
    if (!item.message || item.message.trim() === "") {
      return null;
    }

    const isSender = item.sender === sender;
    const isSystem = item.sender === "system";

    return (
      <View
        style={{
          alignSelf: isSystem ? "center" : isSender ? "flex-end" : "flex-start",
          backgroundColor: isSender
            ? Colors.light.lightPurple
            : isSystem
            ? "#ddd"
            : "#eee",
          padding: 10,
          marginVertical: 4,
          borderRadius: 10,
          width: 300,
          minHeight: 50,
        }}
      >
        <Text style={{ color: "#000", fontStyle: isSystem ? "italic" : "normal" }}>
          {item.message}
        </Text>
      </View>
    );
  };

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: "#fff" }}>
      <KeyboardAvoidingView
        behavior={Platform.OS === "ios" ? "padding" : undefined}
        style={{ flex: 1 }}
        keyboardVerticalOffset={0}
      >
        {/* Header */}
        <View style={{ flexDirection: "row", alignItems: "center", padding: Spacing.medium }}>
          <TouchableOpacity onPress={() => navigation.push("(tabs)", { screen: "messages" })}>
            <Ionicons name="chevron-back" size={24} color="black" />
          </TouchableOpacity>
          <Image
            source={recipientUser?.profile_pic ? { uri: recipientUser.profile_pic } : splashIcon}
            style={{ width: 40, height: 40, borderRadius: 20, marginLeft: 10 }}
          />
          <View style={{ flex: 1, marginLeft: 10 }}>
            <Text style={{ fontSize: 16, fontWeight: "bold" }}>
              {recipientUser?.username}
            </Text>
          </View>
        </View>

        {/* Messages */}
        <FlatList
          ref={flatListRef}
          data={messages}
          keyExtractor={(item, index) => index.toString()}
          renderItem={renderMessage}
          contentContainerStyle={{ padding: Spacing.medium, paddingBottom: 60 }}
          style={{ flex: 1 }}
        />

        {/* Input Bar */}
        <View
          style={{
            flexDirection: "row",
            alignItems: "center",
            padding: Spacing.medium,
            borderTopWidth: 1,
            borderColor: "#ccc",
          }}
        >
          <TextInput
            value={inputText}
            onChangeText={setInputText}
            onFocus={() => {
              InteractionManager.runAfterInteractions(() => {
                flatListRef.current?.scrollToEnd({ animated: true });
              });
            }}
            style={{
              flex: 1,
              height: 40,
              borderColor: "#ccc",
              borderWidth: 1,
              borderRadius: 20,
              paddingHorizontal: 10,
              marginRight: 10,
            }}
            placeholder="message"
            placeholderTextColor="#999"
          />
          <TouchableOpacity onPress={handleSendMessage}>
            <Feather name="send" size={22} color={Colors.light.darkPurple} />
          </TouchableOpacity>
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}


const styles = {
  container: {
    flex: 1,
    backgroundColor: "#fff",
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    padding: Spacing.medium,
  },
  avatar: {
    width: 48,
    height: 48,
    borderRadius: 24,
  },
  name: {
    fontSize: FontSizes.medium,
    fontWeight: FontWeights.bold,
  },
  status: {
    fontSize: FontSizes.small,
    color: "gray",
  },
  inputContainer: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: Spacing.medium,
    paddingVertical: 10,
    borderTopWidth: 1,
    borderTopColor: "#ddd",
    backgroundColor: Colors.light.lightPurple,
  },
  input: {
    flex: 1,
    height: 40,
    backgroundColor: "#fff",
    borderRadius: Border.regular,
    paddingHorizontal: 10,
    marginRight: 10,
    borderWidth: 1,
    borderColor: Colors.light.lightPurple,
  },
};
