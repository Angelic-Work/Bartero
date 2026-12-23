import { Dimensions, Text, Image, View, SafeAreaView, TouchableOpacity } from "react-native";
import { Colors } from "@/constants/colors";
import { FontSizes, FontWeights, Spacing, Border } from "@/constants/theme";
import { Ionicons } from "@expo/vector-icons";
import splashIcon from "../assets/graphics/splash-icon.png";
import { useRouter, useLocalSearchParams } from "expo-router";
import PrimaryButton from "@/components/ui/Buttons/PrimaryButton";
import { useEffect, useState } from "react";
import tradeService from "@/services/tradeService";
import userService from "@/services/userService";
import chatService from "@/services/chatService";
import Carousel from 'react-native-reanimated-carousel';
import { useNavigation, useRoute } from '@react-navigation/native';
import MakeOfferModal from "@/components/ui/Modals/MakeOfferModal";
import useStore from "@/services/userService";
import transactionService from "@/services/transactionService";
import socketService from "../services/socketService";

import dayjs from "dayjs";
import relativeTime from "dayjs/plugin/relativeTime";
import AsyncStorage from '@react-native-async-storage/async-storage';
dayjs.extend(relativeTime);

export default function ProductPostScreen() {
  
  const router = useRouter();
  const navigation = useNavigation();
  const { width } = Dimensions.get('window');
  const { offer_id, partner } = useLocalSearchParams();
  const user = JSON.parse(partner);

  const fetchOfferById = tradeService((state) => state.fetchOfferById);
  const offerData = tradeService((state) => state.selected_offer);

  const [modalVisible, setModalVisible] = useState(false);
  const offer = offerData?.offer;
  const username = offerData?.username;
  const [currentIndex, setCurrentIndex] = useState(0);
  const sendMessage = chatService((state) => state.sendMessage);

  const handleNavigateToAccept = () => {
    setModalVisible(false);
    router.push({
      pathname: "/accept",
      params: { recipientUsername: username },
    });
  };

  const handleProfile = () => {
    navigation.push('profile-preview', {
      user: user
    });
  };


  const handleChat = () => {
    navigation.push("singlechat", {recipientUsername: username});

  };

  const handlePress = async () => {
    if(offer.is_donation){
      const storedUsername = await AsyncStorage.getItem("username");
      const response = await sendMessage(
        storedUsername,
        user.username,
        `${storedUsername} is interested in your donation`
      );
      socketService.initialize(storedUsername);
      const convoId = [storedUsername, user.username].sort().join('_');
      socketService.joinRoom(convoId);
      socketService.emit("message", {
        room: convoId,
        sender: storedUsername,
        message: `${storedUsername} is interested in your donation`,
      });
      const updates = {
        convo_id: response.message,
        users: [
          {
            username: storedUsername,
            offer_id: null, 
            acceptance: true,
          },
          {
            username: user.username,
            offer_id: offer.offer_id,
            acceptance: false,
          },
        ],
      };
      await transactionService.getState().createTransaction(updates);
      handleNavigateToAccept();
    } else {
      setModalVisible(true);
    }
  };

  useEffect(() => {
    if (offer_id) {
      fetchOfferById(offer_id);
    } else {
      console.warn("No offer ID provided in params.");
    }
  }, [offer_id]);

  

  return (
 <SafeAreaView style={styles.screenContainer}>
    <View style={styles.cardContainer}>        
    <View style={styles.header}>
          <TouchableOpacity onPress={() => router.back()}>
            <Ionicons name="chevron-back" size={24} color="black" />
          </TouchableOpacity>
        </View>

        {/* Main Image */}
        {offer?.info?.img_urls?.length > 1 ? (
          <Carousel
            width={width}
            loop={false}
            height={300}
            data={offer.info.img_urls}
            scrollAnimationDuration={100}
            onSnapToItem={index => setCurrentIndex(index)}
            renderItem={({ item }) => (
              <Image source={{ uri: item }} style={styles.image} />
            )}
          />
        ) : (
          <Image
            source={{ uri: offer?.info?.img_urls?.[0] }}
            style={styles.image}
          />
        )}


        {offer?.info?.img_urls?.length > 1 && (
          <View style={styles.carouselDots}>
            {offer.info.img_urls.map((_, index) => (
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

        {/* Profile + Rating */}
        <TouchableOpacity onPress={handleProfile}>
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
                {user ? `${username}` : "Unknown User"}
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
        </TouchableOpacity>


  {/* Offer Content */}
      <View style={styles.section}>
  <Text style={styles.title}>{offer?.info?.title || "No title available"}</Text>
  <Text style={styles.subtitle}>
  Listed {offer?.date ? dayjs(offer.date).fromNow() : "just now"}
  </Text>



  {/* Conditional content based on offer_type */}
  {offer?.offer_type === "service" ? (
    <>
      <Text style={styles.sectionTitle}>Experience</Text>
      <Text style={styles.sectionText}>
        {offer?.criteria?.experience || "Not specified"}
      </Text>

      <Text style={styles.sectionTitle}>Proficiency level</Text>
      <Text style={styles.sectionText}>
        {offer?.criteria?.proficiency || "Not specified"}
      </Text>

      <Text style={styles.sectionTitle}>Description</Text>
      <Text style={styles.sectionText}>
        {offer?.info?.offer_desc || "No description provided."}
      </Text>
    </>
  ) : offer?.offer_type === "good" ? (
    <>
      <Text style={styles.sectionTitle}>Quantity</Text>
      <Text style={styles.sectionText}>
        {offer?.info?.quantity ?? "Not specified"}
      </Text>

      <Text style={styles.sectionTitle}>Category</Text>
      <Text style={styles.sectionText}>
        {offer?.info?.categories || "Not specified"}
      </Text>

      <Text style={styles.sectionTitle}>Description</Text>
      <Text style={styles.sectionText}>
        {offer?.info?.offer_desc || "No description provided."}
      </Text>
    </>
  ) : (
    <Text style={styles.sectionText}>Unknown offer type.</Text>
  )}
</View>
</View>
  <View style={styles.buttonContainer}>
    <PrimaryButton title="Start a chat" onPress={handleChat} />
    <View style={{ height: 10 }} />
    <PrimaryButton title="Initiate a trade" onPress={handlePress} />
  </View>
    <MakeOfferModal onNew={() => {setModalVisible(false); navigation.push('create-listing', { fromOffer: true })}} onTradeSuccess={handleNavigateToAccept} visible={modalVisible} partnerID={offer_id} partnerName={username} onClose={() => setModalVisible(false)} />
  </SafeAreaView>
  );
}

const styles = {
  buttonContainer: {
    position: "absolute",
    bottom: 20,
    left: 20,
    right: 20,
    zIndex: 10,
    flexDirection: "column",
  },
  screenContainer: {
    flex: 1,
    backgroundColor: "#fff",
  },

  scrollContent: {
    paddingBottom: 40, 
    backgroundColor: "#fff",
  },

  cardContainer: {
    backgroundColor: "#fff",
    borderRadius: Border.regular,
  },

  header: {
    flexDirection: "row",
    alignItems: "center",
    padding: Spacing.medium,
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
