import React, { useState, useEffect } from "react";
import { Text, Image, View, TouchableOpacity, StyleSheet } from "react-native";
import splashIcon from "../../../assets/graphics/splash-icon.png";
import { Colors } from "@/constants/colors";
import { FontSizes, FontWeights, Spacing, Border } from "@/constants/theme";
import { useRouter } from "expo-router";
import HideButton from "@/components/ui/Buttons/HideButton";
import useStore from "@/services/userService";
import tradeService from "@/services/tradeService";

export default function ProductCard({ user, onHide, distance }) {
  const router = useRouter();
  const fetchUserByUsername = useStore((state) => state.fetchUserByUsername);
  const fetchOfferById = tradeService((state) => state.fetchOfferById);
  const [partner, setPartner] = useState(null);

  useEffect(() => {
    const fetchData = async () => {
      if (user?.offer_id && user?.username) {
        try {
          await fetchOfferById(user.offer_id);
          const partnerData = await fetchUserByUsername(user.username);
          setPartner(partnerData);
        } catch (error) {
          console.error("Error fetching data:", error);
        }
      } else {
        console.warn("Missing offer_id or username in user object.");
      }
    };

    fetchData();
  }, [user]);

  const handlePress = () => {
    router.push({
      pathname: "/productposts",
      params: {
        offer_id: user?.offer_id,
        partner: partner ? JSON.stringify(partner) : "{}",
      },
    });
  };

  return (
    <View style={styles.wrapper}>
      <TouchableOpacity onPress={handlePress} style={styles.cardContainer}>
        <View style={styles.hideButtonWrapper}>
          <HideButton onPress={onHide} />
        </View>
        <Image
          source={user?.img_url ? { uri: user.img_url } : splashIcon}
          style={styles.image}
        />
        <View style={styles.textContainer}>
          <Text style={styles.itemTitle}>{user?.title || "Untitled"}</Text>
          <View
            style={{ flexDirection: "row", justifyContent: "space-between" }}
          >
            <Text style={styles.subtitle}>{user?.username || "Unknown"}</Text>
            <Text style={styles.subtitle}>
              {(distance && Math.ceil(distance * 0.621371) == 1 || Math.ceil(distance * 0.621371) == 0)
                ? Math.ceil(distance * 0.621371) + " mile away"
                : Math.ceil(distance * 0.621371) + " miles away"}
            </Text>
          </View>
        </View>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    position: "relative",
    width: 175,
    marginRight: Spacing.medium,
  },
  hideButtonWrapper: {
    position: "absolute",
    top: 5,
    right: 5,
    zIndex: 1,
  },
  cardContainer: {
    width: 175,
    backgroundColor: "#fff",
    borderRadius: Border.regular,
    overflow: "hidden",
    justifyContent: "space-between",
  },
  image: {
    width: "100%",
    height: 160,
    borderRadius: Border.regular,
  },
  textContainer: {
    padding: Spacing.small,
    backgroundColor: "#fff",
  },
  itemTitle: {
    fontSize: FontSizes.medium,
    fontWeight: FontWeights.bold,
    color: Colors.light.darkPurple,
    marginBottom: Spacing.xsmall,
  },
  subtitle: {
    fontSize: FontSizes.xsmall,
    color: Colors.textSecondary,
  },
});
