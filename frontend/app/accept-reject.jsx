import { Dimensions, Text, Image, View, SafeAreaView, TouchableOpacity, ScrollView } from "react-native";
import { Colors } from "@/constants/colors";
import { FontSizes, FontWeights, Spacing, Border } from "@/constants/theme";
import { Ionicons } from "@expo/vector-icons";
import splashIcon from "../assets/graphics/splash-icon.png";
import useStore from "@/services/userService";
import { useRouter, useLocalSearchParams } from "expo-router";
import PrimaryButton from "@/components/ui/Buttons/PrimaryButton";
import { useEffect, useState } from "react";
import tradeService from "@/services/tradeService";
import userService from "@/services/userService";
import chatService from "@/services/chatService";
import Carousel from 'react-native-reanimated-carousel';
import { useNavigation, useRoute } from '@react-navigation/native';
import MakeOfferModal from "@/components/ui/Modals/MakeOfferModal";
import transactionService from "@/services/transactionService";
import { DescriptionText } from "@/components/DescriptionText";
import socketService from "../services/socketService";

import dayjs from "dayjs";
import relativeTime from "dayjs/plugin/relativeTime";
import AsyncStorage from '@react-native-async-storage/async-storage';
dayjs.extend(relativeTime);

export default function ProductPostScreen() {
  const router = useRouter();
  const { width } = Dimensions.get('window');
  const { offer_id, other_id, username, transaction, is_A } = useLocalSearchParams();
  const trans = JSON.parse(transaction);
  const isA = is_A === "true"; 

  const editTransaction = transactionService((state) => state.editTransaction);
  const navigation = useNavigation();


  const fetchOfferById = tradeService((state) => state.fetchOfferById);
  const fetchUserByUsername = useStore((state) => state.fetchUserByUsername);

  const [user, setUser] = useState(null);
  const [currentIndex, setCurrentIndex] = useState(0);
  const sendMessage = chatService((state) => state.sendMessage);
  const selected_offer = tradeService((state) => state.selected_offer);
  const { editOffer } = tradeService();

  useEffect(() => {
    const fetchData = async () => {
      if (offer_id) {
        const offer = await fetchOfferById(offer_id);
        tradeService.getState().setSelectedOffer(offer); 
      }
    };
    fetchData();
  }, [offer_id]);
  
  const handleAccept = async () => {
    const storedUsername = await AsyncStorage.getItem("username");
    const data = new FormData();
    data.append("status", "in-progress");
    await editOffer(other_id, data);
    await editTransaction(transaction.id, {"is_accepted_A": false, "is_accepted_B": false});
    await sendMessage(storedUsername, username, `${storedUsername} has accepted your request`);
    socketService.initialize(storedUsername);
    const convoId = [storedUsername, username].sort().join('_');
    socketService.joinRoom(convoId);
    socketService.emit("message", {
      room: convoId,
      sender: storedUsername,
      message: `${storedUsername} has accepted your request`,
    });
    await editTransaction(trans._id, {"is_accepted_A": true, "is_accepted_B": true});
    navigation.navigate("accept", {
      recipientUsername: username,
    });
  };

  const handleReject = async () => {
    const storedUsername = await AsyncStorage.getItem("username");
    const data = new FormData();
    data.append("status", "active");
    await editOffer(offer_id, data);
    await editTransaction(JSON.parse(transaction)._id, {"is_accepted_A": false, "is_accepted_B": false});
    await sendMessage(storedUsername, username, `${storedUsername} has rejected your request`);
    socketService.initialize(storedUsername);
    const convoId = [storedUsername, username].sort().join('_');
    socketService.joinRoom(convoId);
    socketService.emit("message", {
      room: convoId,
      sender: storedUsername,
      message: `${storedUsername} has rejected your request`,
    });
    navigation.push("(tabs)", { screen: "trades" });
  };

  const handleChat = () => {
    navigation.push("singlechat", {recipientUsername: username});

  };
  useEffect(() => {
    if (offer_id) {
      fetchOfferById(offer_id);
    } else {
      console.warn("No offer ID provided in params.");
    }
  }, [offer_id]);

  useEffect(() => {
    const getPartner = async () => {
      try {
        const user = await fetchUserByUsername(username);
        setUser(user);
      } catch (error) {
        console.error("Failed to fetch partner:", error);
      }
    };
    getPartner();
  }, [username]);

  
  if (!selected_offer) {
    return (
      <SafeAreaView style={styles.screenContainer}>
        <Text>Loading offer...</Text>
      </SafeAreaView>
    );
  }

  return (
    <ScrollView style={styles.screenContainer}>
      {offer_id ? (
        <View style={styles.cardContainer}>
          <View style={styles.header}>
            <TouchableOpacity onPress={() => router.back()}>
              <Ionicons name="chevron-back" size={24} color="black" />
            </TouchableOpacity>
          </View>
  
          {/* Main Image */}
          {selected_offer?.offer.info?.img_urls?.length > 1 ? (
            <Carousel
              width={width}
              loop={false}
              height={300}
              data={selected_offer.offer.info.img_urls}
              scrollAnimationDuration={100}
              onSnapToItem={index => setCurrentIndex(index)}
              renderItem={({ item }) => (
                <Image source={{ uri: item }} style={styles.image} />
              )}
            />
          ) : (
            <Image
              source={{ uri: selected_offer.offer?.info?.img_urls?.[0] }}
              style={styles.image}
            />
          )}
  
          {/* Carousel Dots */}
          <View style={styles.carouselDots}>
            {selected_offer.offer?.info?.img_urls?.length > 1 && (
              <View style={styles.carouselDots}>
                {selected_offer.offer.info.img_urls.map((_, index) => (
                  <View
                    key={index}
                    style={[
                      styles.dot,
                      currentIndex === index ? styles.activeDot : styles.inactiveDot,
                    ]}
                  />
                ))}
              </View>
            )}
          </View>
  
          {/* Profile + Rating */}
          <View style={styles.profileSection}>
            <Image
              source={
                user?.profile_pic
                  ? { uri: user?.profile_pic }
                  : splashIcon
              }
              style={styles.avatar}
            />
            <View style={{ marginLeft: Spacing.small }}>
              <Text style={styles.name}>
                {user
                  ? `${user?.first_name} ${user?.last_name}`
                  : "Unknown User"}
              </Text>
              <View style={styles.stars}>
                {[...Array(5)].map((_, index) => (
                  <Ionicons
                    key={index}
                    name="star"
                    size={20}
                    color={
                      index < Math.round(user?.rating || 0)
                        ? Colors.light.darkPurple
                        : Colors.light.lightPurple
                    }
                  />
                ))}
              </View>
            </View>
          </View>
  
          {/* Offer Content */}
          <View style={styles.section}>
            <Text style={styles.title}>
              {selected_offer.offer?.info?.title || "No title available"}
            </Text>
            <Text style={styles.subtitle}>
              Listed {selected_offer.offer?.date ? dayjs(selected_offer.offer.date).fromNow() : "just now"}
            </Text>
  
            {/* Conditional content based on offer_type */}
            {selected_offer.offer?.offer_type === "service" ? (
              <>
                <Text style={styles.sectionTitle}>Experience</Text>
                <Text style={styles.sectionText}>
                  {selected_offer.offer?.criteria?.experience || "Not specified"}
                </Text>
  
                <Text style={styles.sectionTitle}>Proficiency level</Text>
                <Text style={styles.sectionText}>
                  {selected_offer.offer?.criteria?.proficiency || "Not specified"}
                </Text>
  
                <Text style={styles.sectionTitle}>Description</Text>
                <Text style={styles.sectionText}>
                  {selected_offer.offer?.info?.offer_desc || "No description provided."}
                </Text>
              </>
            ) : selected_offer.offer?.offer_type === "good" ? (
              <>
                <Text style={styles.sectionTitle}>Quantity</Text>
                <Text style={styles.sectionText}>
                  {selected_offer.offer?.info?.quantity ?? "Not specified"}
                </Text>
  
                <Text style={styles.sectionTitle}>Category</Text>
                <Text style={styles.sectionText}>
                  {selected_offer.offer?.info?.categories || "Not specified"}
                </Text>
  
                <Text style={styles.sectionTitle}>Description</Text>
                <Text style={styles.sectionText}>
                  {selected_offer.offer?.info?.offer_desc || "No description provided."}
                </Text>
              </>
            ) : (
              <Text style={styles.sectionText}>Unknown offer type.</Text>
            )}
          </View>
        </View>
      ) : (
        <View style={styles.screenContainer}>
          <View style={styles.header}>
            <TouchableOpacity onPress={() => router.back()}>
              <Ionicons name="chevron-back" size={24} color="black" />
            </TouchableOpacity>
          </View>
          <Image
              source={require("@/assets/graphics/bartero.png")}
              style={styles.placeholderImage}
            />
          <DescriptionText style={{padding: 20}} type="title">Do you want to make a donation to the below user?</DescriptionText>
          <View style={styles.profileSection}>
            <Image
              source={
                user?.profile_pic
                  ? { uri: user?.profile_pic }
                  : splashIcon
              }
              style={styles.avatar}
            />
            <View style={{ marginLeft: Spacing.small }}>
              <Text style={styles.name}>
                {user
                  ? `${user?.first_name} ${user?.last_name}`
                  : "Unknown User"}
              </Text>
              <View style={styles.stars}>
                {[...Array(5)].map((_, index) => (
                  <Ionicons
                    key={index}
                    name="star"
                    size={20}
                    color={
                      index < Math.round(user?.rating || 0)
                        ? Colors.light.darkPurple
                        : Colors.light.lightPurple
                    }
                  />
                ))}
              </View>
            </View>
          </View>
        </View>
      )}
  
        <>
          <PrimaryButton onPress={handleAccept} title="Accept" />
          <PrimaryButton onPress={handleReject} title="Reject" />
          <PrimaryButton style={{ marginBottom: 50 }} onPress={handleChat} title="Go to chat" />
        </>
    </ScrollView>
  );
}

const styles = {

  fixedButton: {
    position: "absolute",
    bottom: 20,
    left: 20,
    right: 20,
    zIndex: 10,
  },
  
  screenContainer: {
    flex: 1,
    backgroundColor: "#fff",
  },

  scrollContent: {
    backgroundColor: "#fff",
  },

  cardContainer: {
    backgroundColor: "#fff",
    borderRadius: Border.regular,
  },

  header: {
    marginTop: 50,
    flexDirection: "row",
    alignItems: "center",
    padding: Spacing.medium,
  },
  placeholderImage: {
    width: 300,
    height: 150,
    resizeMode: "contain",
    alignSelf: "center",
  },

  image: {
    width: "90%",
    height: 300,
    borderRadius: Border.regular,
    resizeMode: "cover",
    alignSelf: "center",
  },

  carouselDots: {
    flexDirection: "row",
    justifyContent: "center",
    marginTop: 8,
  },

  dot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: "#ccc",
    marginHorizontal: 4,
  },

  activeDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: "#ccc",
    marginHorizontal: 4,
    backgroundColor: "black",
  },
  inactiveDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: "#ccc",
    marginHorizontal: 4,
    backgroundColor: '#ccc',
  },
  profileSection: {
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

  stars: {
    flexDirection: "row",
    marginTop: 4,
  },

  section: {
    paddingHorizontal: Spacing.medium,
    marginBottom: Spacing.medium,
  },

  title: {
    fontSize: FontSizes.large,
    fontWeight: FontWeights.bold,
    marginBottom: 4,
  },

  subtitle: {
    fontSize: FontSizes.small,
    color: "#777",
    fontStyle: "italic",
  },

  sectionTitle: {
    fontSize: FontSizes.small,
    fontWeight: FontWeights.bold,
    marginTop: Spacing.small,
  },

  sectionText: {
    fontSize: FontSizes.small,
    marginBottom: Spacing.xsmall,
  },
};
