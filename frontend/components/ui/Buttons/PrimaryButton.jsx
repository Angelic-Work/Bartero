import { Text, TouchableOpacity, StyleSheet } from "react-native";
import { FontWeights } from "@/constants/theme";

import React from "react";

export default function PrimaryButton({ title, onPress, style }) {
  return (
    <TouchableOpacity style={[styles.primaryButton, style]} onPress={onPress}>
      <Text style={styles.buttonText}>{title}</Text>
    </TouchableOpacity>
  );
}


const styles = StyleSheet.create({
    primaryButton: {
      backgroundColor: "#E0C9F8",
      paddingVertical: 12,
      paddingHorizontal: 20,
      borderRadius: 30, 
      alignItems: "center",
      margin: 5,
      justifyContent: "center",
      boxShadow: "0px 4px 4px 0px rgba(0, 0, 0, 0.25)", 
    },
    buttonText: {
      color: "black",
      fontSize: 16,
      fontWeight: FontWeights.bold,
    },
  });
  