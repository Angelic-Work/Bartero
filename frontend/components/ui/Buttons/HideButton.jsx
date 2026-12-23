import React from 'react';
import { TouchableOpacity, StyleSheet, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Colors } from "@/constants/colors";


export default function HideButton({ onPress }) {
  return (
    <TouchableOpacity onPress={onPress} style={styles.closeButton}>
    <Ionicons name="close" size={16} color={Colors.light.darkPurple} />
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  closeButton: {
    width: 25,
    height: 25,
    borderRadius: 40,
    backgroundColor: Colors.light.lightPurple,
    justifyContent: 'center',
    alignItems: 'center',
    alignSelf: 'center',
    shadowColor: '#000',
    shadowOpacity: 0.1,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 4 },
    elevation: 4, 
  },
});
