import React, { useState, useEffect } from "react";
import useStore from "@/services/userService";
import { View, Text, StyleSheet, TouchableOpacity, Image } from "react-native";
import { Ionicons } from '@expo/vector-icons';
import { Colors } from "@/constants/colors";


// Fallback image for missing profile pics
const defaultProfilePic = require("@/assets/graphics/splash-icon.png");

export default function ChatCard({ chat, onPress, username }) {
  const fetchUserByUsername = useStore((state) => state.fetchUserByUsername);
  const [partner, setPartner] = useState(null);

  const partnerName = username === chat.sender ? chat.reciever : chat.sender;

  const parseBackendTimestampAsLocal = (timestamp) => {
  
    const cleanedTimestamp = timestamp.replace(/\.(\d{3})\d*/, '.$1');
  
    const utcDate = new Date(cleanedTimestamp + 'Z'); 
  
    return new Date(utcDate.getTime());
  };
  
  const formatTimestamp = (timestamp) => {
    const now = new Date();
    const date = parseBackendTimestampAsLocal(timestamp);
    const diffTime = now.getTime() - date.getTime();
    const diffDays = Math.floor(diffTime / (1000 * 60 * 60 * 24));
  
    const isSameDay =
      now.getFullYear() === date.getFullYear() &&
      now.getMonth() === date.getMonth() &&
      now.getDate() === date.getDate();
  
    if (isSameDay) {
      return `${date.getHours().toString().padStart(2, '0')}:${date
        .getMinutes()
        .toString()
        .padStart(2, '0')}`;
    } else if (diffDays === 1) {
      return "Yesterday";
    } else if (diffDays >= 2 && diffDays <= 6) {
      return date.toLocaleDateString(undefined, { weekday: "long" });
    } else {
      return date.toLocaleDateString(undefined, {
        month: "numeric",
        day: "numeric",
        year: "2-digit",
      });
    }
  };
  
  useEffect(() => {
    const getPartner = async () => {
      try {
        const user = await fetchUserByUsername(partnerName);
        setPartner(user);
      } catch (error) {
        console.error("Failed to fetch partner:", error);
      }
    };
    getPartner();
  }, [partnerName]);

  const profileSource =
    partner?.profile_pic && typeof partner.profile_pic === "string"
      ? { uri: partner.profile_pic }
      : defaultProfilePic;

  return (
    <TouchableOpacity style={styles.card} onPress={() => onPress(chat)}>
      <View style={styles.row}>
        <Image source={profileSource} style={styles.profilePic} />
        <View style={styles.content}>
          <View style={styles.header}>
            <Text style={styles.conversationId}>{partnerName}</Text>
            <View style={styles.timestampRow}>
              <Text style={styles.timestamp}>{formatTimestamp(chat.timestamp)}</Text>
              <Ionicons name="chevron-forward" size={16} color="#666" />
            </View>
          </View>
          <Text
            style={styles.message}
            numberOfLines={1}
            ellipsizeMode="tail"
          >
            {chat.latestMessage || "(No messages yet)"}
          </Text>
          {!chat.is_read && chat.sender === partnerName && (
            <Text style={styles.unread}>● New</Text>
          )}
        </View>
      </View>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  card: {
    padding: 15,
    borderBottomWidth: 1,
    marginBottom: 10,
    borderColor: Colors.light.gray,
  },
  row: {
    flexDirection: "row",
    alignItems: "flex-start",
  },
  profilePic: {
    width: 50,
    height: 50,
    borderRadius: 25,
    marginRight: 12,
  },
  content: {
    flex: 1,
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
  },
  conversationId: {
    fontWeight: "bold",
    fontSize: 16,
  },
  timestampRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4, // If unsupported, use marginLeft
  },
  timestamp: {
    fontSize: 12,
    color: "#666",
  },
  message: {
    marginTop: 6,
    fontSize: 14,
    color: "#333",
  },
  unread: {
    marginTop: 6,
    color: "#46334F",
    fontWeight: "bold",
  },
});
