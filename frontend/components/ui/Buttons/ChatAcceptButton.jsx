import React from 'react';
import { TouchableOpacity, StyleSheet, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Colors } from "@/constants/colors";


export default function AcceptButton({ onPress }) {
  return (
    <TouchableOpacity onPress={onPress} style={styles.closeButton}>
    <Ionicons name="checkmark-sharp" size={24} color={Colors.light.lightPurple} />
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  closeButton: {
    width: 40,
    height: 40,
    borderRadius: 40,
    backgroundColor: Colors.light.darkPurple,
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
