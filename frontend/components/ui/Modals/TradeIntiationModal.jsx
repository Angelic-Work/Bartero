import React from "react";
import { View, Text, TouchableOpacity, StyleSheet, Modal, Pressable } from "react-native";
import { useRouter } from "expo-router";


export default function TradeIntiationModal({ visible, onClose }) {

const router = useRouter();

  const handleNavigateToTrades = () => {
    onClose(); 
    router.push("/trades");
  };

  return (
    <Modal visible={visible} animationType="fade" transparent>
      <Pressable style={styles.overlay} onPress={onClose}>
        <Pressable style={styles.modalContainer} onPress={() => {}}>
          <Text style={styles.title}>HURRAY!</Text>
          <Text style={styles.bodyText}>
            You made your first trade offer! Have fun meeting up with your neighbor
          </Text>
          <Text style={styles.bodyText}>
            and <Text style={styles.highlight}>bartering</Text>!
          </Text>

          <TouchableOpacity onPress={handleNavigateToTrades} style={styles.button}>
            <Text style={styles.buttonText}>Trades in Progress</Text>
          </TouchableOpacity>
        </Pressable>
      </Pressable>
    </Modal>
  );
}
  
        

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "rgba(0,0,0,0.6)",
  },
  modalContainer: {
    width: "85%",
    padding: 25,
    backgroundColor: "#fff",
    borderRadius: 20,
    alignItems: "flex-start",
    gap: 12,
  },
  title: {
    fontSize: 28,
    fontWeight: "bold",
    color: "#000",
  },
  bodyText: {
    fontSize: 18,
    color: "#111",
  },
  highlight: {
    fontSize: 20,
    fontWeight: "bold",
    color: "#5f436e",
  },
  button: {
    marginTop: 25,
    alignSelf: "center",
    backgroundColor: "#decafc",
    paddingVertical: 10,
    paddingHorizontal: 25,
    borderRadius: 30,
  },
  buttonText: {
    color: "#3b2f4b",
    fontSize: 16,
    fontWeight: "600",
  },
});
