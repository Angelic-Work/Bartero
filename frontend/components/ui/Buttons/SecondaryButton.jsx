import { Text, TouchableOpacity, StyleSheet } from "react-native";
import React from "react";
import { FontWeights } from "@/constants/theme";


export default function SecondaryButton({ title, onPress, style }) {
  return (
    <TouchableOpacity style={[styles.secondaryButton, style]} onPress={onPress}>
      <Text style={styles.buttonText}>{title}</Text>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  secondaryButton: {
    backgroundColor: "#FFFFFF",
    paddingVertical: 12,
    paddingHorizontal: 20,
    borderRadius: 30,
    alignItems: "center",
    margin: 5,
    justifyContent: "center",
    boxShadow: "0px 4px 4px 0px rgba(0, 0, 0, 0.25)",
    borderWidth: 2,
    borderColor: "black"
  },
  buttonText: {
    color: "black",
    fontSize: 16,
    fontWeight: FontWeights.bold,
    fontFamily: "Nunito-Regular",
  },
});
