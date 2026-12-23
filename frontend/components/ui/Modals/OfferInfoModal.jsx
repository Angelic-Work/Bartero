import { Modal, View, Text, TouchableOpacity, ScrollView, StyleSheet, Alert, ActivityIndicator } from "react-native";
import { Colors } from "@/constants/colors";
import { Ionicons } from "@expo/vector-icons";
import {
  FontSizes,
  FontWeights,
  Spacing,
  Border,
} from "@/constants/theme";
import MultiImageCarousel from "@/components/ImageCarousel";
import * as ImagePicker from "expo-image-picker";
import React, { useEffect, useState } from "react";
import { DescriptionText } from "@/components/DescriptionText";
import LabelTextInput from "../Forms/Inputs/LabelTextInput";
import LabelDropdown from "../Forms/Dropdown";
import { categories } from "@/utils/categories";
import SearchInput from "../Forms/Inputs/SearchInput";
import PrimaryButton from "../Buttons/PrimaryButton";
import tradeService from "@/services/tradeService";
import RadioButtonSelect from "@/components/ui/Buttons/RadioButtonSelect";

export default function OfferModal({ visible, offer, onSubmit, onClose, donation }) {
  const { editOffer, deleteOffer } = tradeService();

  const [existingImages, setExistingImages] = useState(offer?.info.img_urls);
  const [newImages, setNewImages] = useState([]);

  const [selectedImages, setSelectedImages] = useState(offer?.info.img_urls);

  const [selectedType, setSelectedType] = useState(offer?.offer_type || "");
  const [isDonation, setIsDonation] = useState(donation);

  const [isLoading, setIsLoading] = useState(false);

  const validateForm = () => {
    if (!selectedImages || selectedImages.length === 0) {
      Alert.alert("Missing Images", "Please add at least one image.");
      return false;
    }
    if (!formValues.offer_desc || formValues.offer_desc.length < 15) {
      Alert.alert(
        "Invalid Description",
        "Please enter a description with at least 15 characters."
      );
      return false;
    }
    if (!formValues.title || formValues.title.trim() === "") {
      Alert.alert("Missing Title", "Please enter a title for your offer.");
      return false;
    }
    if (!formValues.categories || formValues.categories.trim() === "") {
      Alert.alert("Missing Category", "Please select a category.");
      return false;
    }
    if (!formValues.offer_type || formValues.offer_type.trim() === "") {
      Alert.alert("Missing Offer Type", "Please select an offer type.");
      return false;
    }
    if (formValues.quantity !== undefined && formValues.quantity !== null) {
      const quantityNum = Number(formValues.quantity);
      if (isNaN(quantityNum) || quantityNum <= 0) {
        Alert.alert("Invalid Quantity", "Quantity must be a positive number.");
        return false;
      }
    }
    return true;
  };


  const pickImage = async () => {
    Alert.alert(
      "Select Image Source",
      "Choose an option",
      [
        {
          text: "Take Photo",
          onPress: async () => {
            const permission = await ImagePicker.requestCameraPermissionsAsync();
            if (!permission.granted) {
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
            const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();
            if (!permission.granted) {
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
        { text: "Cancel", style: "cancel" },
      ]
    );
  };
  
  const handleResult = (result) => {
    if (!result.canceled && result.assets.length > 0) {
      const pickedAsset = result.assets[0];
      setNewImages((prev) => [...prev, pickedAsset]);
      setSelectedImages((prev) => [...prev, { uri: pickedAsset.uri }]);
    }
  };

  const [formValues, setFormValues] = useState({
    title: "",
    offer_desc: "",
    quantity: "",
    categories: "",
    preferences: [],
    quality: "",
    experience: "",
    proficiency: "",
    offer_type: ""
  });

  useEffect(() => {
    if (offer) {
      setSelectedType(offer.offer_type);
      setFormValues({
        title: offer.info.title || "",
        offer_desc: offer.info.offer_desc || "",
        categories: offer.info.categories || "",
        quantity: String(offer.info.quantity || ""),
        preferences: offer.preferences || [],
        quality: offer.criteria.quality || "",
        experience: offer.criteria.experience || "",
        proficiency: offer.criteria.proficiency || "",
        is_donation: offer.is_donation,
        status: offer.status,
        offer_type: offer.offer_type
      });
    }
  }, [offer]);

  const updateField = (field, value) => {
    setFormValues((prev) => ({
      ...prev,
      [field]: value,
    }));
  };

  const removeImage = (indexToRemove) => {
    if (indexToRemove < existingImages.length) {
      setExistingImages((prev) => prev.filter((_, i) => i !== indexToRemove));
    } else {
      const newImageIndex = indexToRemove - existingImages.length;
      setNewImages((prev) => prev.filter((_, i) => i !== newImageIndex));
    }
    setSelectedImages((prev) => prev.filter((_, index) => index !== indexToRemove));
  };

  const handleDelete = async () => {
    await deleteOffer(offer.offer_id);
    onSubmit();
    onClose();
  }

  const handleSubmit = async () => {
    if (!validateForm()) {
      return; // Stop submission if validation fails
    }
    setIsLoading(true);  // start loading
  
    const data = new FormData();
  
    Object.entries(formValues).forEach(([key, value]) => {
      if (Array.isArray(value)) {
        value.forEach((v) => data.append(`${key}`, v));
      } else {
        data.append(key, value);
      }
    });
  
    for (const image of newImages) {
      const mimeType = image.mimeType || "image/heic";
      const extension = mimeType.split('/')[1] || "heic";
      const fileName = `image_${Date.now()}.${extension}`;
  
      data.append("images", {
        uri: image.uri,
        type: mimeType,
        name: fileName,
      });
    }
  
    for (const image of existingImages) {
      data.append("current", image);
    }
  
    try {
      await editOffer(offer.offer_id, data);
      onSubmit();
      onClose();
    } catch (error) {
      console.error("Submit failed:", error);
      Alert.alert("Error", "Failed to submit changes. Please try again.");
    } finally {
      setIsLoading(false);  // stop loading
    }
  };
  

  if (!offer) return null;

  return (
    <Modal
      visible={visible}
      animationType="slide"
      transparent={true}
      onRequestClose={onClose}
      style={{marginTop:50}}
    >
      <View style={styles.overlay}>
        <View style={styles.modalContainer}>
          <ScrollView contentContainerStyle={styles.modalContent}>
            <TouchableOpacity onPress={onClose} style={{ marginTop: 50, zIndex: 999 }}>
              <Ionicons name="chevron-back" size={24} color="black" />
            </TouchableOpacity>

            {donation &&<DescriptionText type="title">Delete or edit your donation</DescriptionText> }
            {!donation &&<DescriptionText type="title">Delete or edit your offer</DescriptionText> }

            <DescriptionText type="title">Images</DescriptionText>
            <MultiImageCarousel
              images={selectedImages}
              onAddImage={pickImage}
              onRemoveImage={(index) => removeImage(index)}
            />

            <View style={styles.formField}>
              <DescriptionText type="title">Title</DescriptionText>
              <LabelTextInput
                value={formValues.title}
                onChangeText={(text) => updateField("title", text)}
              />
            </View>

            <View style={styles.formField}>
              <DescriptionText type="title">Description</DescriptionText>
              <LabelTextInput
                inputHeight={100}
                multiline={true}
                value={formValues.offer_desc}
                onChangeText={(text) => updateField("offer_desc", text)}
              />
            </View>

            <View style={styles.formField}>
              <DescriptionText type="title">Quantity</DescriptionText>
              <LabelTextInput
                placeholder="Quantity"
                onChangeText={(val) => updateField("quantity", val)}
                keyboardType="numeric"
                value={formValues.quantity}
              />
            </View>

            <View style={styles.formField}>
              <DescriptionText type="title">Category</DescriptionText>
              <DescriptionText type="subtitle">Select 1</DescriptionText>
              <SearchInput
                goods={formValues.offer_type === "good"}
                services={formValues.offer_type === "service"}
                categories={categories}
                selectedCategories={formValues.categories ? [formValues.categories] : []}
                maxSelections={1}
                setSelectedCategories={(cat) => updateField("categories", cat[0] || "")}
              />
            </View>

            <View style={styles.formField}>

              {selectedType === "good" && (
                        <>
                          <DescriptionText type="title">Quality</DescriptionText>
                          <RadioButtonSelect
                            options={[
                              { label: "New", value: "new" },
                              { label: "Like New", value: "like_new" },
                              { label: "Used", value: "used" },
                              { label: "Fair", value: "fair" },
                            ]}
                            value={formValues.quality}
                            onValueChange={(val) => updateField("quality", val)}
                            columns={2} 
                          />
                        </>
                      )}

              {selectedType === "service" && (
                        <>
                          <DescriptionText type="title">Experience</DescriptionText>
                          
                          <RadioButtonSelect
                            options={[
                              { label: "< 1 year", value: "< 1 year" },
                              { label: "1-4 years", value: "1-4 years" },
                              { label: "5-9 years", value: "5-9 years" },
                              { label: "10+ years", value: "10+ years" },
                            ]}
                            value={formValues.experience}
                            onValueChange={(val) => updateField("experience", val)}
                            columns={2} // optional
                          />

                          <DescriptionText type="title">Proficiency</DescriptionText>
                          <RadioButtonSelect
                            options={[
                              { label: "Beginner", value: "beginner" },
                              { label: "Intermediate", value: "intermediate" },
                              { label: "Advanced", value: "advanced" },
                              { label: "Professional", value: "professional" },
                            ]}
                            value={formValues.proficiency}
                            onValueChange={(val) => updateField("proficiency", val)}
                            columns={2} // optional, you can set 1 or 2 columns
                          />
                        </>
                      )}
            </View>

            <DescriptionText type="title">Make it a donation?</DescriptionText>
          <DescriptionText type="subtitle">You won't receive an offer in return</DescriptionText>
            <RadioButtonSelect
              options={[
                { label: "Yes", value: true },
                { label: "Not today", value: false },
              ]}
              value={formValues.is_donation}
              onValueChange={(val) => {updateField("is_donation", val); setIsDonation(val)}}
              columns={2} 
            />


          {!isDonation && (
            <>
              <DescriptionText type="title">Preferences</DescriptionText>
              <DescriptionText type="subtitle">
                What do you want in exchange for your offer
              </DescriptionText>
              <SearchInput
                categories={categories}
                selectedCategories={formValues.preferences.length ? formValues.preferences : []} // Always pass an array (empty or not)
                setSelectedCategories={(cat) => updateField("preferences", cat)} // Update preferences with the selected categories array
                maxSelections={100}
              />
            </>
          )}

            {isLoading ? (
              <View style={{ marginVertical: 20 }}>
                <ActivityIndicator size="large" color={Colors.primary} />
              </View>
            ) : (
              <PrimaryButton title="Submit Changes" onPress={handleSubmit} />
            )}

            <PrimaryButton title="Delete Offer" onPress={handleDelete} />
          </ScrollView>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: "#000000aa",
    justifyContent: "flex-end",
  },
  modalContainer: {
    position: 'absolute', 
    top: 0,
    left: 0,
    right: 0,
    bottom: 0, 
    backgroundColor: "#fff",
    paddingTop: Spacing.medium,
    paddingLeft: Spacing.medium,
    paddingRight: Spacing.medium,
    paddingBottom: Spacing.medium, 
  },
  modalContent: {
    paddingBottom: 40,
    paddingHorizontal: 20
  },
});