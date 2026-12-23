import { Tabs } from "expo-router";
import React, {useEffect} from "react";
import { Platform, View, Text,} from "react-native";
import { HapticTab } from "@/components/HapticTab";
import TabBarBackground from "@/components/TabBarBackground";
import { Colors } from "@/constants/colors";
import { useColorScheme } from "@/hooks/useColorScheme";
import { Ionicons } from '@expo/vector-icons';
import useChatStore from "@/services/chatService";

const Badge = ({ count }) => (
  <View style={styles.badgeContainer}>
    <Text style={styles.badgeText}>{count >  100 ? "100+" : count}</Text>
  </View>
);

const styles = {
  badgeContainer: {
    position: "absolute",
    right: -6,
    top: -3,
    backgroundColor: "red",
    borderRadius: 10,
    paddingHorizontal: 5,
    minWidth: 18,
    height: 18,
    justifyContent: "center",
    alignItems: "center",
    zIndex: 1,
  },
  badgeText: {
    color: "white",
    fontSize: 10,
    fontWeight: "bold",
  },
};

export default function TabLayout() {
  const colorScheme = useColorScheme();
  const { unreadCount, fetchUnreadCount } = useChatStore();

  useEffect(() => {
    fetchUnreadCount();
  }, []);

  return (
      <Tabs
        screenOptions={{
          tabBarActiveTintColor: Colors[colorScheme ?? "light"].lightPurple,
          tabBarInactiveTintColor: Colors[colorScheme ?? "light"].white, // optional
          headerShown: false,
          tabBarButton: HapticTab,
          // Remove TabBarBackground if you want a solid color
          // tabBarBackground: TabBarBackground,
          tabBarStyle: {
            backgroundColor: "#46334f",
            borderTopWidth: 0, // optional: removes top border
            height: 70, // optional: customize height
            paddingBottom: Platform.OS === "ios" ? 20 : 10, // optional
          },
        }}
      >
      <Tabs.Screen
        name="index"
        options={{
          title: "",
          tabBarIcon: ({ focused, color, size }) => (
            <Ionicons
              name={focused ? "home" : "home-outline"} 
              size={28}
              color={color} 
            />
          ),
        }}
      />
      <Tabs.Screen
        name="trades"
        options={{
          title: "",
          tabBarIcon: ({ focused, color, size }) => (
            <Ionicons
              name={focused ? "pricetags" : "pricetags-outline"} 
              size={28}
              color={color} 
            />
          ),
        }}
      />
      <Tabs.Screen
        name="messages"
        options={{
          title: "",
          tabBarIcon: ({ focused, color, size }) => (
            <React.Fragment>
              <Ionicons
                name={focused ? "chatbubbles" : "chatbubbles-outline"}
                size={28}
                color={color}
              />
              {unreadCount > 0 && (
                <Badge count={unreadCount} />
              )}
            </React.Fragment>
          ),
        }}
      />

      <Tabs.Screen
        name="profile"
        options={{
          title: "",
          tabBarIcon: ({ focused, color, size }) => (
            <Ionicons
              name={focused ? "person" : "person-outline"} 
              size={28}
              color={color} 
            />
          ),
        }}
      />
    </Tabs>
  );
}
