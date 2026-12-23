import React, { useState } from "react";
import {
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
  Alert,
  View, 
  Text
} from "react-native";
import * as ImagePicker from "expo-image-picker";
import { ActivityIndicator, Modal } from "react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { useNavigation, useRoute } from "@react-navigation/native";
import PrimaryButton from "@/components/ui/Buttons/PrimaryButton";
import GoodServiceToggle from "@/components/ui/Toggles/GoodsVSServices";
import { DescriptionText } from "@/components/DescriptionText";
import LabelTextInput from "@/components/ui/Forms/Inputs/LabelTextInput";
import LabelDropdown from "@/components/ui/Forms/Dropdown";
import SearchInput from "@/components/ui/Forms/Inputs/SearchInput";
import MultiImageCarousel from "@/components/ImageCarousel";
import { categories } from "@/utils/categories";
import RadioButtonSelect from "@/components/ui/Buttons/RadioButtonSelect";
import { Colors } from "@/constants/colors";


export default function TradesScreen() {
  const route = useRoute();
  const { fromOffer = false } = route.params || {};
  const ROOT_URL = "https://www.project-bartero.com/";
  const router = useRouter();
  const navigation = useNavigation();
  const [isDonation, setIsDonation] = useState(true);


  const [selectedType, setSelectedType] = useState("good");
  const [selectedCategories, setSelectedCategories] = useState([]);
  const [selectedPreferences, setSelectedPreferences] = useState([]);
  const [selectedImages, setSelectedImages] = useState([]);
  const [formData, setFormData] = useState({});
  const [isLoading, setIsLoading] = useState(false);

  const validateForm = () => {
    const missingFields = [];
  
    // Shared required fields
    if (selectedImages.length === 0) missingFields.push("at least 1 image");
    if (!formData.title || formData.title.trim() === "") missingFields.push("title");
    if (!formData.offer_desc || formData.offer_desc.trim().length < 15) missingFields.push("description (minimum 15 characters)");
    if (!formData.quantity || formData.quantity.trim() === "") missingFields.push("quantity");
    if (selectedCategories.length === 0) missingFields.push("category");
  
    // Good specific
    if (selectedType === "good") {
      if (!formData.quality) missingFields.push("quality");
    }
  
    // Service specific
    if (selectedType === "service") {
      if (!formData.experience) missingFields.push("experience");
      if (!formData.proficiency) missingFields.push("proficiency");
    }
  
    // Donation required field check
    if (formData.is_donation === false) {
      if (selectedPreferences.length === 0) missingFields.push("preferences");
    }
  
    if (missingFields.length > 0) {
      Alert.alert(
        "Hold on! Make sure you have at least one image, a description of at least 15 characters, and have completed all required fields",
      );
      return false;
    }
  
    return true;
  };

  const updateField = (key, value) => {
    setFormData((prev) => ({ ...prev, [key]: value }));
  };

  const handleChange = (value) => {
    setSelectedType(value.toLowerCase());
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
              Alert.alert("Library permission is required.");
              return;
            }
  
            const result = await ImagePicker.launchImageLibraryAsync({
              mediaTypes: ImagePicker.MediaTypeOptions.Images,
              allowsEditing: true,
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
      const asset = result.assets[0];
      setSelectedImages((prev) => [...prev, asset]);
    }
  };

  const removeImage = (indexToRemove) => {
    setSelectedImages((prev) => prev.filter((_, i) => i !== indexToRemove));
  };

  const fetchCurrentUser = async () => {
    try {
      const token = await AsyncStorage.getItem("authToken");
      if (!token) throw new Error("No access token found");

      const res = await fetch(`${ROOT_URL}/users/get_username`, {
        method: "GET",
        headers: { Authorization: `Bearer ${token}` },
      });

      const data = await res.json();
      return data.username;
    } catch (err) {
      console.error("Error fetching user:", err.message);
      return null;
    }
  };

  const handleNext = async () => {
    if (!validateForm()) {
      return;
    }
    setIsLoading(true);
    try {
      const username = await fetchCurrentUser();
      if (!username) return;
  
      const finalFormData = new FormData();
      Object.entries(formData).forEach(([key, value]) =>
        finalFormData.append(key, value)
      );
      finalFormData.append("offer_type", selectedType);
      finalFormData.append("username", username);
      selectedCategories.forEach((cat) => finalFormData.append("category", cat));
      selectedPreferences.forEach((pref) =>
        finalFormData.append("preferences", pref)
      );
  
      for (const image of selectedImages) {
        const mimeType = image.mimeType || "image/heic";
        const extension = mimeType.split("/")[1] || "heic";
        const fileName = `image_${Date.now()}.${extension}`;
  
        finalFormData.append("images", {
          uri: image.uri,
          type: mimeType,
          name: fileName,
        });
      }
  
      const token = await AsyncStorage.getItem("authToken");
      if (!token) throw new Error("No access token found");
  
      const response = await fetch(`${ROOT_URL}/offers/create_offer`, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${token}`,
        },
        body: finalFormData,
      });
  
      if (!response.ok) {
        const errorText = await response.text();
        throw new Error(`Server error: ${errorText}`);
      }

      if(!fromOffer){
        navigation.push("yay");
      } else { 
        navigation.goBack()
      }
    } catch (err) {
      Alert.alert("Error", err.message);
      console.error("Error creating offer:", err.message);
    } finally {
      setIsLoading(false);
    }
  };
  

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === "ios" ? "padding" : "height"}
      style={{ flex: 1, backgroundColor: "#fff" }}
      keyboardVerticalOffset={0}
    >
      <ScrollView contentContainerStyle={styles.scrollContainer} keyboardShouldPersistTaps="handled">
        <TouchableOpacity onPress={() => router.back()} style={{ marginTop: 30 }}>
          <Ionicons name="chevron-back" size={24} color="black" />
        </TouchableOpacity>

        <DescriptionText type="title">Create an offer</DescriptionText>
        <GoodServiceToggle onValueChange={handleChange} />

        <View style={{ flexDirection: "row", alignItems: "center" }}>
          <DescriptionText type="title">Images (at least 1 required)</DescriptionText>
          <Text style={{ fontSize: 24, color: "red", marginLeft: 4, marginTop: 23}}>*</Text> 
        </View>
        <MultiImageCarousel
          images={selectedImages.map((img) => ({ uri: img.uri }))}
          onAddImage={pickImage}
          onRemoveImage={removeImage}
        />

        <View style={{ flexDirection: "row", alignItems: "center" }}>
          <DescriptionText type="title">Title</DescriptionText>
          <Text style={{ fontSize: 24, color: "red", marginLeft: 4, marginTop: 23}}>*</Text> 
        </View>
        <LabelTextInput
          placeholder="What are you offering?"
          onChangeText={(text) => updateField("title", text)}
        />
        <View style={{ flexDirection: "row", alignItems: "center" }}>
          <DescriptionText type="title">Description</DescriptionText>
          <Text style={{ fontSize: 24, color: "red", marginLeft: 4, marginTop: 23}}>*</Text> 
        </View>
        <DescriptionText type="subtitle">Tell us more about your offer</DescriptionText>
        <LabelTextInput
          maxLength={300}
          inputHeight={100}
          multiline
          placeholder="Minimum 15 characters, max 300 characters"
          onChangeText={(text) => updateField("offer_desc", text)}
        />

        <View style={{ flexDirection: "row", alignItems: "center" }}>
          <DescriptionText type="title">Quantity</DescriptionText>
          <Text style={{ fontSize: 24, color: "red", marginLeft: 4, marginTop: 23}}>*</Text> 
        </View>
        <LabelTextInput
          placeholder="Quantity"
          onChangeText={(val) => updateField("quantity", val)}
          keyboardType="numeric"
        >
        </LabelTextInput>

        <View style={{ flexDirection: "row", alignItems: "center" }}>
          <DescriptionText type="title">Category</DescriptionText>
          <Text style={{ fontSize: 24, color: "red", marginLeft: 4, marginTop: 23}}>*</Text> 
        </View>
        <DescriptionText type="subtitle">The tags that your offer falls under</DescriptionText>
        <SearchInput
          goods={selectedType === "good"}
          services={selectedType === "service"}
          categories={categories}
          selectedCategories={selectedCategories}
          setSelectedCategories={setSelectedCategories}
          placeholder="Select categories"
          maxSelections={1}
        />

        {selectedType === "good" && (
          <>
            <View style={{ flexDirection: "row", alignItems: "center" }}>
              <DescriptionText type="title">Quality</DescriptionText>
              <Text style={{ fontSize: 24, color: "red", marginLeft: 4, marginTop: 23}}>*</Text> 
            </View>
            <RadioButtonSelect
              options={[
                { label: "New", value: "new" },
                { label: "Like New", value: "like_new" },
                { label: "Used", value: "used" },
                { label: "Fair", value: "fair" },
              ]}
              value={formData.quality}
              onValueChange={(val) => updateField("quality", val)}
              columns={2} // optional: set columns to 1 or 2 depending on layout preference
            />
          </>
        )}

        {selectedType === "service" && (
          <>
            <View style={{ flexDirection: "row", alignItems: "center" }}>
              <DescriptionText type="title">Experience</DescriptionText>
              <Text style={{ fontSize: 24, color: "red", marginLeft: 4, marginTop: 23}}>*</Text> 
            </View>
            
            <RadioButtonSelect
              options={[
                { label: "< 1 year", value: "< 1 year" },
                { label: "1-4 years", value: "1-4 years" },
                { label: "5-9 years", value: "5-9 years" },
                { label: "10+ years", value: "10+ years" },
              ]}
              value={formData.experience}
              onValueChange={(val) => updateField("experience", val)}
              columns={2} // optional
            />

            <View style={{ flexDirection: "row", alignItems: "center" }}>
              <DescriptionText type="title">Proficiency</DescriptionText>
              <Text style={{ fontSize: 24, color: "red", marginLeft: 4, marginTop: 23}}>*</Text> 
            </View>
            <RadioButtonSelect
              options={[
                { label: "Beginner", value: "beginner" },
                { label: "Intermediate", value: "intermediate" },
                { label: "Advanced", value: "advanced" },
                { label: "Professional", value: "professional" },
              ]}
              value={formData.proficiency}
              onValueChange={(val) => updateField("proficiency", val)}
              columns={2} // optional, you can set 1 or 2 columns
            />
          </>
        )}

          <View style={{ flexDirection: "row", alignItems: "center" }}>
            <DescriptionText type="title">Make it a donation?</DescriptionText>
            <Text style={{ fontSize: 24, color: "red", marginLeft: 4, marginTop: 23}}>*</Text> 
          </View>
          <DescriptionText type="subtitle">You won't receive an offer in return</DescriptionText>
            <RadioButtonSelect
              options={[
                { label: "Yes", value: true },
                { label: "Not today", value: false },
              ]}
              value={formData.is_donation}
              onValueChange={(val) => {updateField("is_donation", val); setIsDonation(val)}}
              columns={2} 
            />

          {!isDonation && (
            <>
            <View style={{ flexDirection: "row", alignItems: "center" }}>
              <DescriptionText type="title">Preferences</DescriptionText>
              <Text style={{ fontSize: 24, color: "red", marginLeft: 4, marginTop: 23}}>*</Text> 
            </View>
              <DescriptionText type="subtitle">
                What do you want in exchange for your offer
              </DescriptionText>
              <SearchInput
                categories={categories}
                selectedCategories={selectedPreferences}
                setSelectedCategories={setSelectedPreferences}
                placeholder="Select preferences"
                maxSelections={100}
              />
            </>
          )}

        <PrimaryButton title="Post!" onPress={handleNext} style={{ marginBottom: 50, marginTop: 30}} />
        <Modal visible={isLoading} transparent animationType="fade">
          <View
            style={{
              flex: 1,
              backgroundColor: "rgba(0,0,0,0.3)",
              justifyContent: "center",
              alignItems: "center",
            }}
          >
            <View
              style={{
                backgroundColor: "white",
                padding: 20,
                borderRadius: 10,
                flexDirection: "row",
                alignItems: "center",
              }}
            >
              <ActivityIndicator size="large" color="#007AFF" />
              <Text style={{ marginLeft: 10, fontSize: 16 }}>Posting...</Text>
            </View>
          </View>
        </Modal>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  scrollContainer: {
    flexGrow: 1,
    margin: 20,
  },
});
