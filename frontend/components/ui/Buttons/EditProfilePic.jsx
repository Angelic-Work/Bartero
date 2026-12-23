import React, { useState } from "react";
import {
  View,
  Image,
  TouchableOpacity,
  Modal,
  Text,
  StyleSheet,
  Alert
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import editPencil from "@/assets/graphics/edit-pencil.png";
import * as ImagePicker from "expo-image-picker";
import useStore from "@/services/userService";
import {  FontWeights } from "@/constants/theme";



export default function ProfileImageWithEdit({ uri, onRemove, onEdit, placeholder }) {
  const [modalVisible, setModalVisible] = useState(false);
  const updateUser = useStore((state) => state.updateUser);
  const updateImage = useStore((state) => state.updateImage);
  const [image, setImage] = useState(null);

  const pickImage = async () => {
    Alert.alert(
      "Select Image Source",
      "Choose an option",
      [
        {
          text: "Take Photo",
          onPress: async () => {
            const cameraPermission = await ImagePicker.requestCameraPermissionsAsync();
            if (!cameraPermission.granted) {
              Alert.alert("Camera permission is required.");
              return;
            }
  
            const result = await ImagePicker.launchCameraAsync({
              mediaTypes: ImagePicker.MediaTypeOptions.Images,
              allowsEditing: true,
              aspect: [4, 3],
              quality: 1,
            });
  
            handleResult(result);
          },
        },
        {
          text: "Choose from Library",
          onPress: async () => {
            const libraryPermission = await ImagePicker.requestMediaLibraryPermissionsAsync();
            if (!libraryPermission.granted) {
              Alert.alert("Media library permission is required.");
              return;
            }
  
            const result = await ImagePicker.launchImageLibraryAsync({
              mediaTypes: ImagePicker.MediaTypeOptions.Images,
              allowsEditing: true,
              aspect: [4, 3],
              quality: 1,
            });
  
            handleResult(result);
          },
        },
        { text: "Cancel", style: "cancel" }
      ]
    );
  };
  
  // Helper function to handle result logic
  const handleResult = (result) => {
    if (!result.canceled && result.assets?.length) {
      const pickedAssets = result.assets;
      const pickedUri = pickedAssets[0].uri;
      onEdit?.(pickedUri);
      setImage(pickedAssets);
      uploadImage(pickedAssets);
    }
  };
    
  const uploadImage = async (assets) => {
    if (!assets || assets.length === 0) return;
  
    const asset = assets[0];
    const mimeType = asset.mimeType || "image/heic";
    const extension = mimeType.split('/')[1] || "heic";
    const fileName = `image_${Date.now()}.${extension}`;
  
    const file = {
      uri: asset.uri,
      type: mimeType,
      name: fileName,
    };
  
    const formData = new FormData();
    formData.append("file", file);
  
    try {
      await updateImage(formData);
    } catch (error) {
      console.error("Upload failed", error);
    }
  };
  
  
  const handleEditPress = async () => {
    await pickImage();
  };
  

  const handleRemovePress = () => {
    setModalVisible(true);
  };

  const handleDelete = () => {
    const updates = {
        "profile_pic": null, 
      };
    updateUser(updates);
    setModalVisible(false);
    onRemove?.();
  };

  return (
    <View style={styles.container}>
      <View
        style={[
          styles.imageContainer,
          !uri && styles.placeholderContainer,
        ]}
      >
        <Image
          source={uri ? { uri } : placeholder}
          style={[styles.image, !uri && styles.placeholderImage]}
        />
      </View>

      <View style={styles.iconContainer}>
        <TouchableOpacity onPress={handleEditPress} style={styles.iconButton}>
          <Image source={editPencil} style={{ width: 12, height: 12 }} />
        </TouchableOpacity>

        <TouchableOpacity onPress={handleRemovePress} style={styles.iconButton}>
          <Ionicons name="close" size={12} color="red" />
        </TouchableOpacity>
      </View>

      <Modal
        visible={modalVisible}
        transparent
        animationType="fade"
        onRequestClose={() => setModalVisible(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <TouchableOpacity
              style={styles.modalClose}
              onPress={() => setModalVisible(false)}
            >
              <Ionicons name="close" size={20} color="black" />
            </TouchableOpacity>
            <Text style={styles.modalText}>Delete your profile picture?</Text>
            <TouchableOpacity style={styles.deleteButton} onPress={handleDelete}>
              <Text style={styles.deleteButtonText}>Delete Picture</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    position: "relative",
    width: 100,
    height: 100,
  },
  imageContainer: {
    width: 100,
    height: 100,
    justifyContent: "center",
    alignItems: "center",
    borderRadius: 50, 
    overflow: "hidden", 
  },
  placeholderContainer: {
    backgroundColor: "#46334F", 
  },
  image: {
    width: 100,
    height: 100,
    resizeMode: "cover",
  },
  placeholderImage: {
    width: 60, 
    height: 60,
    resizeMode: "contain", 
  },
  iconContainer: {
    position: "absolute",
    bottom: -15,
    left: "50%",
    transform: [{ translateX: -30 }],
    flexDirection: "row",
    gap: 3,
    padding: 5,
  },
  iconButton: {
    backgroundColor: "white",
    borderRadius: 20,
    padding: 5,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.5)",
    justifyContent: "center",
    alignItems: "center",
  },
  modalContent: {
    backgroundColor: "white",
    borderRadius: 12,
    padding: 20,
    width: 250,
    alignItems: "center",
    position: "relative",
  },
  modalText: {
    marginTop: 20,
    fontSize: 16,
    marginBottom: 20,
  },
  deleteButton: {
    backgroundColor: "#E0C9F8",
    paddingVertical: 10,
    paddingHorizontal: 20,
    borderRadius: 8,
  },
  deleteButtonText: {
    color: "black",
    fontWeight: FontWeights.bold,
  },
  modalClose: {
    position: "absolute",
    top: 10,
    right: 10,
  },
});
