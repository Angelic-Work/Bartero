import React, { useEffect } from "react";
import { useRouter } from "expo-router";
import { FlatList, StyleSheet, TouchableOpacity, View } from "react-native";
import Ionicons from "react-native-vector-icons/Ionicons";
import { ThemedText } from "@/components/ThemedText";
import { ThemedView } from "@/components/ThemedView";
import DonationsCard from "@/components/ui/Cards/DonationsCard";
import tradeService from "@/services/tradeService";
import { Spacing } from "@/constants/theme";

export default function DonationsScreen() {
  const router = useRouter();
  const fetchDonations = tradeService((state) => state.fetchDonations);
  const donations = tradeService((state) => state.donations);
  useEffect(() => {
    fetchDonations();
  }, []);

  const renderHeader = () => (
    <ThemedView style={styles.container}>
      <TouchableOpacity style={styles.button} onPress={() => router.push("/(tabs)")}>
        <Ionicons name="chevron-back" size={24} color="black" />
      </TouchableOpacity>

      <View style={styles.titleContainer}>
        <ThemedText type="title">Donations</ThemedText>
      </View>
      <ThemedText>
        BarterO’s main goal is to connect communities and strengthen
        relationships among neighbors. If you are simply looking to help out
        a fellow neighbor, regardless if you get a trade in return, please
        select from the active offers below.
      </ThemedText>
    </ThemedView>
  );

  return (
    <FlatList
      ListHeaderComponent={renderHeader}
      data={(donations?.length ? donations.filter(item => item?.offer?.status === "active") : [])}
      renderItem={({ item }) => <DonationsCard user={item} />}
      keyExtractor={(item, index) =>
        item?.offer?.offer_id?.toString() || item?.offer?.toString() || index.toString()
      }
      numColumns={2}
      columnWrapperStyle={styles.row}
      showsVerticalScrollIndicator={false}
      contentContainerStyle={styles.verticalScroll}
    />
  );
}

const styles = StyleSheet.create({
  container: {
    padding: 20,
    alignItems: "flex-start",
  },
  titleContainer: {
    marginBottom: 20,
  },
  button: {
    borderRadius: 5,
    marginTop: 40,
    marginBottom: 10,
  },
  verticalScroll: {
    paddingVertical: Spacing.medium,
    paddingHorizontal: 15,
    paddingBottom: 100,
  },
  row: {
    flexDirection: "row",
    justifyContent: "space-around", // Changed from space-between to space-around
    paddingTop: 30,
    paddingVertical: 5,
  },
});