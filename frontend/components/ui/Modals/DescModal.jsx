import {
    Pressable,
    View,
    Text,
    TouchableOpacity,
    StyleSheet,
    Modal,
  } from "react-native";
  import React, { useState, useEffect } from "react";
  import { Ionicons } from "@expo/vector-icons";
  import { useAuth } from "../../../hooks/useAuth.ts";
  import LabelTextInput from "../Forms/Inputs/LabelTextInput.jsx";
  import PrimaryButton from "../Buttons/PrimaryButton.jsx";
  import AsyncStorage from '@react-native-async-storage/async-storage';
  import useStore from "@/services/userService.js";

  
  const DescModal = ({ visible, description, onClose, onDescChange, onDone }) => {    
    const [desc, setDesc] = useState(description|| "");
    useEffect(() => {
        if (visible) {
          setDesc(description || ""); // set local input when modal opens
        }
      }, [visible, description]);

      const handleDone = () => {
        onDescChange(desc);     // update local and parent state
        if (onDone) onDone(desc);  
        onClose();
    };

    return (
        <Modal
        animationType="slide"
        transparent={true}
        visible={visible}
        onClose={onClose}
      >
        <View style={styles.modalBackdrop}>
          <View style={styles.descModalContainer}>
            
            <TouchableOpacity
              style={styles.closeButtonTopRight}
              onPress={onClose}
            >
              <Ionicons name="close" size={24} color="black" />
            </TouchableOpacity>

            <View style={styles.descModalContainer}>
              <Text style={styles.descPrompt}>Edit Description</Text>

              <LabelTextInput
                  value={desc}
                  inputHeight={100}
                  multiline={true}
                  style={{ width: "90%" }}
                  onChangeText={setDesc}
                />
            <PrimaryButton 
            title="Confirm" 
            style={{ width: "90%" }}
            onPress={handleDone}
            />
            </View>
          </View>
        </View>
      </Modal>

    );
  };
  
  export default DescModal;
  
  const styles = StyleSheet.create({
    modalBackdrop: {
      flex: 1,
      backgroundColor: "rgba(128,128,128,0.6)", 
      justifyContent: "center",
      alignItems: "center",
    },
    modalContainer: {
      backgroundColor: "white",
      width: "100%",   
      height: "100%",  
      borderRadius: 0, 
      padding: 10,
      elevation: 5,
      shadowColor: "#000",
      shadowOpacity: 0.2,
      shadowRadius: 10,
      shadowOffset: { width: 0, height: 4 },
    },
    modalOption: {
      fontSize: 18,
      fontWeight: "bold",
      marginBottom: 16,
      color: "#000",
      alignSelf: "flex-start", 
    },
    closeButton: {
      position: "absolute",
      top: 10,
      left: 10,  
      padding: 8,
    },
    modalContent: {
      marginTop: 20,  
      paddingTop: 20,
    },
  
    descModalContainer: {
      backgroundColor: "white",
      borderRadius: 10,
      width: "90%",
      paddingTop: 10, 
      paddingBottom: 10, 
      alignItems: "center",
    },
    descPrompt: {
      textAlign: "center",
      fontSize: 18,
      marginBottom: 20,
    },  
    confirmButton: {
      backgroundColor: "#4CAF50",
      padding: 12,
      borderRadius: 5,
    },
    confirmButtonText: {
      fontFamily: "Nunito",
      color: "#fff",
      fontSize: 16,
    },
    closeButtonTopRight: {
      position: "absolute",
      top: 10,
      right: 10,
      zIndex: 1, 
    },
  });
  