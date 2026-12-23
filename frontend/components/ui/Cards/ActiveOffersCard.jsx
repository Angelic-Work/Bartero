import React from "react";
import { Text, Image, View, TouchableOpacity } from "react-native";
import splashIcon from "../../../assets/graphics/splash-icon.png";
import { Colors } from "@/constants/colors";
import { FontSizes, FontWeights, Spacing, Border } from "@/constants/theme";
import { DescriptionText } from "@/components/DescriptionText";
import OfferModal from "../Modals/OfferInfoModal";
import { useRouter } from "expo-router";

export default function ActiveOffersCard({ offers, donation, editable=true, partner=null, refetchAllUserData=null }) {
  const [modalVisible, setModalVisible] = React.useState(false);
  const [selectedOffer, setSelectedOffer] = React.useState(null);
  const router = useRouter();
  
  const handlePress = (offer) => {
    if(editable){
      setSelectedOffer(offer);
      setModalVisible(true);  
    } else { 
      router.push({
        pathname: "/productposts",
        params: {
          offer_id: offer.offer_id,
          partner: partner ? JSON.stringify(partner) : "{}",
        },
      });
    }
  };

  

  return (
    <View style={styles.container}>
      {!donation && <Text style={styles.title}>Active Offers</Text>}
      {donation && <Text style={styles.title}>Active Donations</Text>}
      {!donation && <DescriptionText type="subtitle" style={styles.cardText}>
      Offers you have created that are not involved in a trade yet
      </DescriptionText>}
      {donation && <DescriptionText type="subtitle" style={styles.cardText}>
      Donations you have created that have not been claimed yet
      </DescriptionText>}
      <View style={styles.cardContainer}>
        {offers ? (
          offers.map((offer) => (
            <TouchableOpacity
              key={offer.id || Math.random().toString()}
              onPress={() => handlePress(offer)}
              style={styles.card}
            >
                <Image
                  source={
                    Array.isArray(offer?.info?.img_urls) && offer.info.img_urls.length > 0
                      ? { uri: offer.info.img_urls[0] }
                      : splashIcon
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
          <View>
            <Text style={styles.subtitle}>No active offers</Text>
          </View>
        )}
      </View>

      {/* Modal to show selected offer */}
      {modalVisible && (
        <OfferModal
          visible={modalVisible}
          offer={selectedOffer}
          donation={donation}
          onClose={() => setModalVisible(false)}  // Close modal
          onSubmit={refetchAllUserData}
        />
      )}
    </View>
  );
}

const styles = {
  container: {
    borderRadius: Border.regular,
    marginBottom: Spacing.medium,
    width: "100%",
    height: "auto",
    backgroundColor: "transparent",
    padding: Spacing.medium,
    borderColor: Colors.light.gray,
    borderWidth: 1,
  },
  title: {
    fontFamily: "Nunito-Bold",
    fontSize: FontSizes.large,
    fontWeight: FontWeights.bold,
    letterSpacing: -0.5,
    color: Colors.light.darkPurple,
    marginBottom: Spacing.medium,
    textAlign: "left",
  },
  cardContainer: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "space-between",
  },
  card: {
    width: "48%", 
    height: "auto",
    marginBottom: Spacing.medium,
    backgroundColor: "#fff",
    borderRadius: Border.regular,
    overflow: "hidden",
    shadowOpacity: 0.1,
    shadowRadius: 3,
    shadowOffset: { width: 0, height: 2 },
    elevation: 2,
    justifyContent: "space-between",
  },
  cardText: {
    fontFamily: "Nunito-Regular",
    alignItems: "flex-start",
    marginBottom: Spacing.medium,
    color: Colors.light.darkPurple,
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
    fontFamily: "Nunito-Bold",
    fontSize: FontSizes.medium,
    fontWeight: FontWeights.bold,
    color: Colors.light.darkPurple,
    marginBottom: Spacing.xsmall,
    textAlign:"left"
  },
  subtitle: {
    fontFamily: "Nunito-Regular",
    fontSize: FontSizes.xsmall,
    color: Colors.textSecondary,
  },
};
