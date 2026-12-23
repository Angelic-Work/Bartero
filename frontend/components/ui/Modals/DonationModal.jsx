import React from "react";
import { View, Text, TouchableOpacity, StyleSheet } from "react-native";
import { useNavigation } from "@react-navigation/native";
import { Colors } from "@/constants/colors";
import {FontSizes, FontWeights, Spacing, Border} from "@/constants/theme"

const DonationModal = () => {
  const navigation = useNavigation();

  return (
    <View style={styles.card}>
      <Text style={styles.title}>Donations</Text>
      <Text style={styles.description}>
        Get rid of your stuff today! Help out a family or a neighbor in need!
      </Text>
      <TouchableOpacity 
        style={styles.button} 
        onPress={() => navigation.navigate("donations")}
      >
        <Text style={styles.buttonText}>Find out more</Text>
      </TouchableOpacity>


    </View>
  );
};

const styles = StyleSheet.create({
  card: {
    backgroundColor: Colors.light.lilac,
    padding: Spacing.large,
    borderRadius: Border.regular,
    shadowColor: Colors.light.darkPurple,
    shadowOpacity: 0.1,
    shadowRadius: 10,
    elevation: 5,
    zIndex: -1,
    width: "100%",
    alignSelf: "center",
    marginVertical: 0,
    marginHorizontal: 0,
  },
  title: {
    fontFamily: "Nunito",
    fontSize: FontSizes.large,
    fontWeight: FontWeights.bold,
    color: Colors.light.darkPurple
  },
  description: {
    fontFamily: "Nunito",
    fontSize: FontSizes.medium,
    color: Colors.light.darkPurple,
    marginVertical: Spacing.medium,
  },
  button: {
    backgroundColor: Colors.light.medPurple,
    paddingVertical: Spacing.medium,
    paddingHorizontal: Spacing.large,
    borderRadius: Border.button,
    alignSelf: "flex-start",
    marginTop: Spacing.medium,
  },
  buttonText: {
    color: Colors.light.white,
    fontSize: FontSizes.small,
  },
});

export default DonationModal;
