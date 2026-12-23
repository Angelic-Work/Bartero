import React, { useEffect, useState, useCallback } from "react";
import useStore from "@/services/userService";
import tradeService from "@/services/tradeService";
import { Colors } from "@/constants/colors";
import {FontSizes, FontWeights, Spacing, Border} from "@/constants/theme"
import { useFocusEffect, useNavigation } from "@react-navigation/native";
import {
  View,
  StyleSheet,
  FlatList,
  KeyboardAvoidingView,
  Platform,
  Text,
  Image,
  ActivityIndicator,
} from "react-native";
import { useRouter } from "expo-router";
import PrimaryButton from "@/components/ui/Buttons/PrimaryButton";
import PendingTradesCard from "@/components/ui/Cards/PendingTradesCard";
import TradesInProgressCard from "@/components/ui/Cards/TradesInProgressCard";
import PastTradesCard from "@/components/ui/Cards/PastTradesCard";
import transactionService from "@/services/transactionService";
import { DescriptionText } from "@/components/DescriptionText";

export default function TradesScreen() {
  const navigation = useNavigation();
  const router = useRouter();

  const fetchCurrentUsername = useStore((state) => state.fetchCurrentUser);
  const fetchUserById = useStore((state) => state.fetchUserById);
  const username = useStore((state) => state.currentUser);
  const user = useStore((state) => state.user);
  const resetError = useStore((state) => state.resetError);

  const past_offers = tradeService((state) => state.past_offers);
  const active_offers = tradeService((state) => state.active_offers);
  const fetchUserPastOffers = tradeService((state) => state.fetchUserPastOffers);
  const fetchUserInProgressOffers = tradeService((state) => state.fetchUserInProgressOffers);
  const fetchUserActiveOffers = tradeService((state) => state.fetchUserActiveOffers);

  const { fetchTradesInProgress, in_progress_trades } = transactionService();
  const { fetchPastTrades, past_trades } = transactionService();
  const { fetchPendingTrades, pending_trades } = transactionService();

  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchInitialUser = async () => {
      try {
        await fetchCurrentUsername();
      } catch (error) {
        console.error(error);
        resetError(error);
      }
    };
    fetchInitialUser();
  }, []);

  useFocusEffect(
    useCallback(() => {
      const fetchAllData = async () => {
        if (!username) return;

        setLoading(true);
        try {
          await fetchUserById(username);
          await Promise.all([
            fetchTradesInProgress(),
            fetchPendingTrades(),
            fetchPastTrades(),
          ]);
        } catch (error) {
          console.error(error);
          resetError(error);
        } finally {
          setLoading(false);
        }
      };
      fetchAllData();
    }, [username])
  );

  const renderHeader = () => (
    <View>
      <View style={styles.buttonContainer}>
        <PrimaryButton
          title= "Create an offer"
          onPress={() => navigation.push("create-listing")}
        />
      </View>

      {/* Pending Trades */}
      <View style={styles.sectionContainer}>
        <DescriptionText type="title">Pending trades</DescriptionText>
        <DescriptionText type="subtitle">
          Proposed trades that either you or the other user have not accepted yet.
        </DescriptionText>
        {pending_trades && pending_trades.length > 0 ? (
          user && <PendingTradesCard trades={pending_trades} username={username} />
        ) : (
          <View style={styles.placeholderContainer}>
            <Image
              source={require("@/assets/graphics/no-trades-placeholder.png")}
              style={styles.placeholderImage}
            />
            <Text style={styles.noTradesText}>No pending trades yet!</Text>
          </View>
        )}
      </View>

      {/* Trades in Progress */}
      <View style={styles.sectionContainer}>
        <DescriptionText type="title">Trades in progress</DescriptionText>
        <DescriptionText type="subtitle">
          Trades that both users accepted but are not complete yet
        </DescriptionText>
        {in_progress_trades && in_progress_trades.length > 0 ? (
          user && <TradesInProgressCard in_progress_trades={in_progress_trades} username={username} />
        ) : (
          <View style={styles.placeholderContainer}>
            <Image
              source={require("@/assets/graphics/no-trades-placeholder.png")}
              style={styles.placeholderImage}
            />
            <Text style={styles.noTradesText}>No trades yet!</Text>
          </View>
        )}
      </View>

      {/* Past Trades */}
      <View style={styles.sectionContainer}>
        <DescriptionText type="title">Past trades</DescriptionText>
        <DescriptionText type="subtitle">
          Both users have submitted reviews for the trade
        </DescriptionText>
        {past_trades && past_trades.length > 0 ? (
          user && <PastTradesCard trades={past_trades} username={username} />
        ) : (
          <View style={styles.placeholderContainer}>
            <Image
              source={require("@/assets/graphics/no-trades-placeholder.png")}
              style={styles.placeholderImage}
            />
            <Text style={styles.noTradesText}>No past trades yet!</Text>
          </View>
        )}
      </View>
    </View>
  );

  if (loading || !user || !username) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color={Colors.primary} />
        <Text style={styles.loadingText}>Loading your trades...</Text>
      </View>
    );
  }

  return (
    <View style={{ flex: 1 }}>
      <KeyboardAvoidingView
        behavior={Platform.OS === "ios" ? "padding" : "height"}
        style={{ flex: 1 }}
        keyboardVerticalOffset={80}
      >
        <FlatList
          data={[]}
          ListHeaderComponent={renderHeader}
          contentContainerStyle={styles.scrollContainer}
        />
      </KeyboardAvoidingView>
    </View>
  );
}

const styles = StyleSheet.create({
  scrollContainer: {
    padding: 20,
    paddingBottom: 50,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    padding: 40,
  },
  loadingText: {
    marginTop: 15,
    fontSize: 16,
    color: Colors.darkGray,
  },
  buttonContainer: {
    marginTop: 30,
    marginBottom: 0,
    alignSelf: "center",
    width: "100%",
  },
  sectionContainer: {
    marginTop: 20,
    marginBottom: 20,
    alignSelf: "center",
    width: "100%",
  },
  placeholderContainer: {
    alignItems: "center",
    justifyContent: "space-between",
    gap: 70,
  },
  placeholderImage: {
    width: 150,
    resizeMode: "contain",
    alignSelf: "center",
    marginBottom: 10,
    marginTop: 10,
  },
  noTradesText: {
    fontSize: 16,
    color: Colors.mediumGray,
  },
});
