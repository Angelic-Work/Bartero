import React, { useState, useEffect } from "react";
import {
  View,
  ActivityIndicator,
  Text,
  StyleSheet,
  Modal,
  TouchableOpacity,
  Image,
  ScrollView,
  Alert,
  KeyboardAvoidingView,
  Platform,
} from "react-native";
import { DescriptionText } from "@/components/DescriptionText";
import { FontSizes, FontWeights, Spacing, Border } from "@/constants/theme";
import tradeService from "@/services/tradeService";
import useStore from "@/services/userService";
import PrimaryButton from "../Buttons/PrimaryButton";
import chatService from "@/services/chatService";
import transactionService from "@/services/transactionService";
import { useNavigation, useRoute } from '@react-navigation/native';
import socketService from "../../../services/socketService";

export default function MakeOfferModal({
  visible,
  onClose,
  partnerName,
  partnerID,
  onTradeSuccess,
  onNew, 
}) {
  const user = useStore((state) => state.user);
  const [currentOffers, setCurrentOffers] = useState([]);
  const [selectedOffer, setSelectedOffer] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const sendMessage = chatService((state) => state.sendMessage);
  const { editOffer } = tradeService();
  const fetchUserActiveOffers = tradeService.getState().fetchUserActiveOffers;
  const active_offers = tradeService((state) => state.active_offers);
  const navigation = useNavigation();

  useEffect(() => {
    async function fetchOffers() {
      if (!user?.username) return;
      setLoading(true);
      setError(null);
      try {
        await fetchUserActiveOffers(user.username);
      } catch (err) {
        console.error("Failed to fetch active offers:", err);
        setError("Failed to load offers.");
      } finally {
        setLoading(false);
      }
    }

    fetchOffers();
  }, [visible, user]);

  useEffect(() => {
    if (active_offers && Array.isArray(active_offers)) {
      const nonDonationOffers = active_offers.filter(offer => !offer.is_donation);
      setCurrentOffers(nonDonationOffers);
    } else {
      setCurrentOffers([]); 
    }
  }, [active_offers]);

  const handleTrade = async () => {
    if (!selectedOffer) {
      Alert.alert("You must pick something to exchange!");
      return;
    }
    const data = new FormData();
    data.append("status", "in-progress");
    await editOffer(selectedOffer, data);
    const response = await sendMessage(
      user.username,
      partnerName,
      `${user.username} wants to trade with you`
    );
    socketService.initialize(user.username);
    const convoId = [user.username, partnerName].sort().join('_');
    socketService.joinRoom(convoId);
    socketService.emit("message", {
      room: convoId,
      sender: user.username,
      message: `${user.username} wants to trade with you`,
    });
    console.log(convoId, user.username);
    const updates = {
      convo_id: response.message,
      users: [
        {
          username: user.username,
          offer_id: selectedOffer,
          acceptance: true,
        },
        {
          username: partnerName,
          offer_id: partnerID,
          acceptance: false,
        },
      ],
    };
    await transactionService.getState().createTransaction(updates);
    onTradeSuccess();
  };

  const handlePress = (offer) => {
    setSelectedOffer(offer.offer_id);
  };

  return (
    <Modal visible={visible} animationType="slide" transparent={true} onRequestClose={onClose}>
      <View style={styles.modalBackground}>
        <KeyboardAvoidingView
          style={styles.keyboardAvoiding}
          behavior={Platform.OS === "ios" ? "padding" : undefined}
        >
          <View style={styles.container}>
            {/* Close Button */}
            <TouchableOpacity style={styles.closeButton} onPress={onClose}>
              <Text style={styles.closeButtonText}>×</Text>
            </TouchableOpacity>

            {/* Scrollable Content */}
            <ScrollView
              contentContainerStyle={styles.scrollContent}
              keyboardShouldPersistTaps="handled"
            >
              <DescriptionText type="title" style={styles.title}>
                What do you want to offer?
              </DescriptionText>

              {loading && <ActivityIndicator size="large" style={styles.loading} />}
              {error && <Text style={styles.error}>{error}</Text>}

              <View style={styles.cardsWrapper}>
                {currentOffers && currentOffers.length > 0 ? (
                  currentOffers.map((offer) => (
                    <TouchableOpacity
                      key={offer.id || offer.offer_id}
                      onPress={() => handlePress(offer)}
                      style={[
                        styles.card,
                        selectedOffer === offer.offer_id && styles.selectedCard,
                      ]}
                    >
                      <Image
                        source={
                          Array.isArray(offer?.info?.img_urls) && offer.info.img_urls.length > 0
                            ? { uri: offer.info.img_urls[0] }
                            : require("@/assets/graphics/splash-icon.png")
                        }
                        style={styles.image}
                      />
                      <View style={styles.textContainer}>
                        <Text style={styles.itemTitle}>
                          {offer?.info?.title || "Untitled"}
                        </Text>
                      </View>
                    </TouchableOpacity>
                  ))
                ) : (
                    <Text style={styles.subtitle}>No active offers</Text>
                )}
              </View>
            </ScrollView>

            {/* Fixed Bottom Button */}
              <View style={styles.bottomButton}>
              {currentOffers && currentOffers.length > 0 && 
                <PrimaryButton style={{marginBottom: 30}} onPress={handleTrade} title="Propose trade!" />
              }
                {!currentOffers || currentOffers.length === 0 && (
                  <PrimaryButton
                    style={{ marginBottom: 40 }}
                    onPress={() => onNew()}
                    title="Create an offer"
                  />
                )}
              </View>
          </View>
        </KeyboardAvoidingView>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  modalBackground: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.5)",
  },
  keyboardAvoiding: {
    flex: 1,
  },
  container: {
    flex: 1,
    backgroundColor: "#fff",
    paddingTop: 60,
  },
  closeButton: {
    position: "absolute",
    top: 50,
    right: 15,
    zIndex: 10,
    padding: 10,
  },
  closeButtonText: {
    fontSize: 30,
    fontWeight: "bold",
    color: "#333",
  },
  scrollContent: {
    paddingHorizontal: 20,
    paddingBottom: 180, // Enough space to scroll content above button
  },
  title: {
    fontSize: FontSizes.large,
    fontWeight: FontWeights.bold,
    marginBottom: 20,
    textAlign: "center",
  },
  loading: {
    marginVertical: 20,
  },
  error: {
    color: "red",
    marginVertical: 10,
    textAlign: "center",
  },
  cardsWrapper: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "space-between",
    marginBottom: 30,
  },
  card: {
    width: "48%",
    aspectRatio: 1,
    marginBottom: 10,
    backgroundColor: "#fff",
    borderRadius: Border.regular,
    overflow: "hidden",
    shadowOpacity: 0.1,
    shadowRadius: 3,
    shadowOffset: { width: 0, height: 2 },
    elevation: 2,
    justifyContent: "space-between",
  },
  selectedCard: {
    borderColor: "#E0C9F8",
    borderWidth: 5,
  },
  image: {
    width: "100%",
    height: 160,
    borderTopLeftRadius: Border.regular,
    borderTopRightRadius: Border.regular,
  },
  textContainer: {
    padding: Spacing.small,
  },
  itemTitle: {
    fontWeight: "600",
    fontSize: 16,
    textAlign: "center",
  },
  subtitle: {
    fontSize: 16,
    textAlign: "center",
    marginTop: 40,
    width: "100%",
  },
  bottomButton: {
    backgroundColor: "white",
    position: "absolute",
    bottom: 0,
    left: 20,
    right: 20,
  },
});
