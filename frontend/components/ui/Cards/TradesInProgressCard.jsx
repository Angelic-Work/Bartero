import React, { useEffect, useState } from "react";
import {
  View,
  Text,
  FlatList,
  TouchableOpacity,
  StyleSheet,
  ActivityIndicator,
} from "react-native";
import { useNavigation } from "@react-navigation/native";
import { Colors } from "@/constants/colors";
import { FontSizes, FontWeights, Spacing } from "@/constants/theme";
import tradeService from "@/services/tradeService";

export default function TradesInProgress({ in_progress_trades, username }) {
  const navigation = useNavigation();
  const [tradesWithOffers, setTradesWithOffers] = useState([]);
  const { fetchOfferName } = tradeService();

  useEffect(() => {
    const loadOfferTitles = async () => {
      const updatedTrades = await Promise.all(
        in_progress_trades.map(async (trade) => {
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
  
      setTradesWithOffers(updatedTrades);
    };
  
    loadOfferTitles();
  }, [in_progress_trades]);

  const getNextStep = (stage) => {
    switch (stage) {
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
    const month = (date.getMonth() + 1).toString().padStart(2, "0");
    const day = date.getDate().toString().padStart(2, "0");
    const year = date.getFullYear().toString().slice(-2);
    const formattedDate = `${month}/${day}/${year}`;

    const is_A = username === item.user_A;
    const userStage = is_A ? item.stage_A : item.stage_B;
    const partnerStage = is_A ? item.stage_B : item.stage_A;
    const id = item._id;

    // Dynamic user placement
    const rightUser = is_A ? item.user_B : item.user_A;
    const leftUser = is_A ? item.user_A : item.user_B;
    const rightTitle = is_A ? item.offer_title_B : item.offer_title_A;
    const leftTitle = is_A ? item.offer_title_A : item.offer_title_B;

    return (
      <TouchableOpacity
        style={styles.card}
        onPress={() =>
          navigation.navigate("progress", {
            id: id,
            offerA: item.offer_id_A, 
            offerB: item.offer_id_B, 
            stage: userStage,
            partnerStage: partnerStage,
            date: formattedDate,
            name: rightUser,
            is_A: is_A,
          })
        }
      >
        {/* Right Arrow Icon */}
        <Text style={styles.rightArrow}>›</Text>

        {/* Top Row with users and arrow */}
        <View style={styles.usersRow}>
          <View style={styles.userColumn}>
            <Text style={styles.username}>{leftUser}</Text>
            <Text style={styles.offerTitle}>{leftTitle}</Text>
          </View>

          <View style={styles.userColumnRight}>
            <Text style={styles.usernameRight}>{rightUser}</Text>
            <Text style={styles.offerTitleRight}>{rightTitle}</Text>
          </View>
        </View>

        {/* Bottom Row with Next Step and Distance */}
        <View style={styles.bottomRow}>
          <View style={styles.bottomLeft}>
            <Text style={styles.nextStepLabel}>Next Step:</Text>
            <Text style={styles.nextStepValue}>{getNextStep(userStage)}</Text>
          </View>
          {item.distance && (
            <View style={styles.distanceContainer}>
              <Text style={styles.distanceText}>
                {Math.round(item.distance)} km away
              </Text>
            </View>
          )}
        </View>
      </TouchableOpacity>
    );
  };

  return (
    <FlatList
      data={tradesWithOffers.reverse()}
      keyExtractor={(item) => item._id}
      renderItem={renderTradeCard}
      style={{ gap: 20 }}
    />
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: Colors.lightGray,
    borderRadius: 10,
    paddingVertical: 10,
    paddingHorizontal: 12,
    borderWidth: 1,
    borderColor: Colors.gray,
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
  bottomLeft: {
    alignSelf: "flex-start",
    marginTop: 20,
    alignItems: "flex-start",
  },
  nextStepLabel: {
    fontSize: FontSizes.md,
    fontWeight: FontWeights.medium,
    color: Colors.gray,
  },
  nextStepValue: {
    fontSize: 12,
    color: Colors.primary,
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
