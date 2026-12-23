import React, { useState, useEffect } from "react";
import { View, ActivityIndicator, Text, StyleSheet } from "react-native";
import { DescriptionText } from "@/components/DescriptionText";
import LabelDropdown from "@/components/ui/Forms/Dropdown";
import tradeService from "@/services/tradeService";
import useStore from "@/services/userService";

export default function MakeOfferScreen() {
  const user = useStore((state) => state.user);
  const [currentOffers, setCurrentOffers] = useState([]);
  const [selectedOffer, setSelectedOffer] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const fetchUserActiveOffers = tradeService.getState().fetchUserActiveOffers;
  const active_offers = tradeService((state) => state.active_offers);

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
  }, [user]);

  useEffect(() => {
    if (active_offers) {
      setCurrentOffers(active_offers);
    }
  }, [active_offers]);

  const offerOptions = currentOffers.map((offer) => ({
    label: offer.info.title,
    value: offer.offer_id,
  }));

  return (
    <View style={styles.container}>
      <DescriptionText type="title" style={styles.title}>
        Select your offer
      </DescriptionText>

      {loading && <ActivityIndicator size="large" style={styles.loading} />}

      {error && <Text style={styles.error}>{error}</Text>}

      {!loading && !error && (
        <LabelDropdown
          label="Choose an Offer"
          selectedValue={selectedOffer}
          onValueChange={(val) => setSelectedOffer(val)}
          options={offerOptions}
          placeholder="Select an offer"
          style={styles.dropdown}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 24,
    marginTop: 20,
    margin: 12,
    borderRadius: 8,
    // optional shadow for iOS
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  title: {
    marginBottom: 20,
  },
  loading: {
    marginVertical: 20,
  },
  error: {
    color: "red",
    marginVertical: 20,
  },
  dropdown: {
    marginTop: 10,
  },
});
