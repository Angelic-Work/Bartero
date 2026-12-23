import { Text, Image, View, TouchableOpacity } from "react-native";
import splashIcon from "../../../assets/graphics/splash-icon.png";
import { Colors } from "@/constants/colors";
import { useRouter } from "expo-router";
import React, { useState, useEffect } from "react";
import { FontSizes, FontWeights, Spacing, Border } from "@/constants/theme";
import useStore from "@/services/userService";
import tradeService from "@/services/tradeService";

export default function DonationsCard({ user }) {
  const router = useRouter();
  const fetchUserByUsername = useStore((state) => state.fetchUserByUsername);
  const fetchOfferById = tradeService((state) => state.fetchOfferById);
  const [partner, setPartner] = useState(null);

  useEffect(() => {
    const fetchData = async () => {
      if (user?.offer.offer_id && user?.username) {
        try {
          await fetchOfferById(user.offer.offer_id);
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

  const offer = user?.offer || {};
  const username = user?.username || "Unknown User";

  const handlePress = () => {
    const offerId = offer?.offer_id
  
    if (!offerId) {
      console.warn("Offer ID is missing!");
      return;
    }
  
    router.push({
      pathname: "/productposts",
      params: {
        offer_id: offerId,
        partner: partner ? JSON.stringify(partner) : "{}",
      },
    });
  };  



  return (
    <TouchableOpacity onPress={handlePress} style={styles.card}>
    <Image
      source={
        offer?.info?.img_urls?.length > 0
          ? { uri: offer.info.img_urls[0] }
          : splashIcon
      }
      style={styles.image}
      resizeMode="cover" 
    />

      <View style={styles.textContainer}>
        <Text style={styles.title}>{offer?.info?.title || "Untitled"}</Text>
        <Text style={styles.username}>{username}</Text>
      </View>
    </TouchableOpacity>
  );
}

const styles = {
  card: {
    width: 175,
    marginRight: Spacing.medium,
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
  },
  title: {
    fontSize: FontSizes.medium,
    fontWeight: FontWeights.bold,
    color: Colors.light.darkPurple,
    marginBottom: Spacing.xsmall,
  },
  username: {
    fontSize: FontSizes.xsmall,
    color: Colors.textSecondary,
  },
};
