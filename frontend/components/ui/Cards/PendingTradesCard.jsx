import React, { useEffect, useState } from "react";
import {
  View,
  Text,
  FlatList,
  TouchableOpacity,
  StyleSheet,
  ActivityIndicator,
  Alert,
} from "react-native";
import { useNavigation } from "@react-navigation/native";
import { Colors } from "@/constants/colors";
import { FontSizes, FontWeights, Spacing } from "@/constants/theme";
import tradeService from "@/services/tradeService";
import { useRouter } from "expo-router";
import useStore from "@/services/userService";
import transactionService from "@/services/transactionService";
import chatService from "@/services/chatService";
import socketService from "@/services/socketService";

export default function PendingTradesCard({ trades, username }) {
  const navigation = useNavigation();
  const [tradesWithOffers, setTradesWithOffers] = useState([]);
  const { fetchOfferName } = tradeService();
  const router = useRouter();
  const fetchUserByUsername = useStore((state) => state.fetchUserByUsername);
  const deleteTransaction = transactionService((state) => state.deleteTransaction);
  const { editOffer } = tradeService();
  const sendMessage = chatService((state) => state.sendMessage);

  useEffect(() => {
    const loadOfferTitles = async () => {
      const updatedTrades = await Promise.all(
        trades.map(async (trade) => {
          const titleA = trade.offer_id_A
            ? await fetchOfferName(trade.offer_id_A)
            : "Accepting as donation";
          const titleB = trade.offer_id_B
            ? await fetchOfferName(trade.offer_id_B)
            : "Accepting as donation";
  
          return {
            ...trade,
            offer_title_A: titleA,
            offer_title_B: titleB,
          };
        })
      );
      setTradesWithOffers(updatedTrades.reverse()); 
    };
  
    if (trades.length > 0) {
      loadOfferTitles();
    }
  }, [trades]);
  

  const getNextStep = (stage) => {
    switch (stage) {
      case 0:
        return "Awaiting acceptance";
      case 1:
        return "Trade Meetup";
      case 2:
        return "Review";
      case 3:
        return "Await Completion";
      default:
        return "Unknown";
    }
  };

  const renderTradeCard = ({ item }) => {
    const date = new Date(item.timestamp);
    const formattedDate = `${(date.getMonth() + 1)
      .toString()
      .padStart(2, "0")}/${date.getDate().toString().padStart(2, "0")}/${date
      .getFullYear()
      .toString()
      .slice(-2)}`;

    const is_A = username === item.user_A;
    const userAccepted = is_A ? item.is_accepted_A : item.is_accepted_B;
    const userStage = is_A ? item.stage_A : item.stage_B;
    const id = is_A ? item.offer_id_B : item.offer_id_A;
    const other_id = is_A ? item.offer_id_A : item.offer_id_B;
    const partnerUsername = is_A ? item.user_B : item.user_A;

    const leftUsername = username;
    const rightUsername = partnerUsername;
    const leftTitle = is_A ? item.offer_title_A : item.offer_title_B;
    const rightTitle = is_A ? item.offer_title_B : item.offer_title_A;

    const handleCancel = async () => {
      try {
        await deleteTransaction(item._id);
        const data = new FormData();
        data.append("status", "active");
        await editOffer(item.offer_id_A, data);
        await editOffer(item.offer_id_B, data);
        setTradesWithOffers((prevTrades) =>
          prevTrades.filter((trade) => trade._id !== item._id)
        );
        await sendMessage(leftUsername, rightUsername, `${leftUsername} has canceled this request`);
        socketService.initialize(leftUsername);
        const convoId = [leftUsername, rightUsername].sort().join('_');
        socketService.joinRoom(convoId);
        socketService.emit("message", {
          room: convoId,
          sender: leftUsername,
          message: `${leftUsername} has canceled this request`,
        });
      } catch (error) {
      }
    };
    

    const handlePress = () => {
      if (userAccepted) {
        Alert.alert(
          "Trade Options",
          "You already accepted. Do you want to cancel this trade?",
          [
            { text: "No", style: "cancel" },
            {
              text: "Yes, Cancel",
              onPress: () => handleCancel(),
              style: "destructive",
            },
          ]
        );
      } else {
        console.log(id);
        router.push({
          pathname: "/accept-reject",
          params: {
            offer_id: id,
            other_id: other_id,
            username: partnerUsername,
            transaction: JSON.stringify(item),
            is_A: is_A,
          },
        });
      }
    };
    

    return (
      <TouchableOpacity style={styles.card} onPress={handlePress}>
        <Text style={styles.rightArrow}>›</Text>
        <View style={styles.usersRow}>
          <View style={styles.userColumn}>
            <Text style={styles.username}>{leftUsername}</Text>
            <Text style={styles.offerTitle}>{leftTitle}</Text>
          </View>
          <View style={styles.userColumnRight}>
            <Text style={styles.usernameRight}>{rightUsername}</Text>
            <Text style={styles.offerTitleRight}>{rightTitle}</Text>
          </View>
        </View>

        <View style={styles.bottomLeft}>
          <Text style={styles.nextStepLabel}>Next Step:</Text>
          <Text style={styles.nextStepValue}>Awaiting acceptance</Text>
        </View>
      </TouchableOpacity>
    );
  };
  return (
    <FlatList
      data={tradesWithOffers}
      keyExtractor={(item) => item._id}
      renderItem={renderTradeCard}
      ItemSeparatorComponent={() => <View style={{ height: Spacing.md }} />} // spacing between cards
      style={{ gap: 20 }}
    />
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: "rgba(224, 201, 248, 0.2)",
    borderRadius: 10,
    padding: 15,
    borderWidth: 1,
    borderColor: Colors.light.gray,
    position: "relative",
  },
  usersRow: {
    flexDirection: "row",
    alignItems: "flex-start",
    justifyContent: "space-between",
  },
  userColumn: {
    flex: 3,
    alignItems: "flex-start",
  },
  userColumnRight: {
    flex: 3,
    alignItems: "flex-end",
  },
  username: {
    fontSize: FontSizes.md,
    fontWeight: FontWeights.medium,
    color: Colors.dark,
  },
  usernameRight: {
    fontSize: FontSizes.md,
    fontWeight: FontWeights.medium,
    color: Colors.dark,
    textAlign: "right",
  },
  offerTitle: {
    fontSize: 12,
    color: Colors.primary,
    marginTop: 4,
  },
  offerTitleRight: {
    fontSize: 12,
    color: Colors.primary,
    marginTop: 4,
    textAlign: "right",
  },
  dateText: {
    fontSize: 12,
    color: "black",
  },
  bottomRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginTop: 30,
  },
  bottomLeft: {
    alignItems: "flex-start",
  },
  nextStepLabel: {
    fontSize: FontSizes.md,
    fontWeight: FontWeights.medium,
    color: Colors.gray,
    marginTop: 15
  },
  nextStepValue: {
    fontSize: 12,
    color: Colors.primary,
    marginTop: 2,
  },
  rightArrow: {
    position: "absolute",
    right: 10,
    bottom: 10,
    fontSize: 20,
    color: Colors.gray,
  },
  distanceContainer: {
    backgroundColor: Colors.primary,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 15,
  },
  distanceText: {
    color: "white",
    fontSize: 12,
    fontWeight: FontWeights.medium,
  },
});
