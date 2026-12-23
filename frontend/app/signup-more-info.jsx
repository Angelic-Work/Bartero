import { React, useState, useEffect } from "react";
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  KeyboardAvoidingView,
  ScrollView,
  Platform,
  Alert,
  ActivityIndicator,
  Image,
} from "react-native";
import { useRouter } from "expo-router";
import { DescriptionText } from "@/components/DescriptionText";
import { useFormData } from "./contexts/FormDataContext";
import { useAuth } from "../hooks/useAuth";
import * as ImagePicker from "expo-image-picker";
import * as DocumentPicker from "expo-document-picker";
import { Colors } from "@/constants/colors";
import UploadImagePlaceholder from "@/assets/graphics/upload-image-placeholder.png";
import BarteroLogo from "@/assets/graphics/bartero.png";
import LabelTextInput from "@/components/ui/Forms/Inputs/LabelTextInput";
import LabelDropdown from "@/components/ui/Forms/Dropdown";
import { states } from "../utils/states";
import { categories } from "../utils/categories";
import { Ionicons } from "@expo/vector-icons";
import * as Location from "expo-location";
import SearchInput from "@/components/ui/Forms/Inputs/SearchInput";
import { KeyboardAwareScrollView } from "react-native-keyboard-aware-scroll-view";
import RadioButtonSelect from "@/components/ui/Buttons/RadioButtonSelect";

const SignupMoreInfo = () => {
  const GOOGLE_API_KEY = "AIzaSyBJjOM24azJzgaznQ_W0roEbyqFt796ZMo";

  const { formData, setFormData } = useFormData();
  const router = useRouter();
  const { login } = useAuth();
  const [image, setImage] = useState(null);

  const [selectedOffers, setSelectedOffers] = useState([]);
  const [selectedPreferences, setSelectedPreferences] = useState([]);

  const [resumeName, setResumeName] = useState(null);

  const [locationStatus, setLocationStatus] = useState("");
  const [errorStatus, setErrorStatus] = useState("");

  const [isLoading, setIsLoading] = useState(false);

  const handleGetLocation = async () => {
    try {
      setIsLoading(true);
      setLocationStatus("");

      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== "granted") {
        setLocationStatus("Permission denied");
        setIsLoading(false);
        return;
      }

      const location = await Location.getCurrentPositionAsync({});
      const { latitude, longitude } = location.coords;

      const response = await fetch(
        `https://maps.googleapis.com/maps/api/geocode/json?latlng=${latitude},${longitude}&key=${GOOGLE_API_KEY}`
      );

      const data = await response.json();
      let number = "";
      let street = "";
      let city = "";
      let state = "";
      let zip = "";

      if (data.status === "OK") {
        const addressComponents = data.results[0].address_components || [];

        addressComponents.forEach((component) => {
          if (component.types.includes("street_number")) {
            number = component.long_name;
          } else if (component.types.includes("route")) {
            street = component.long_name;
          } else if (component.types.includes("neighborhood")) {
            city = component.long_name;
          } else if (component.types.includes("administrative_area_level_1")) {
            state = component.short_name;
          } else if (component.types.includes("postal_code")) {
            zip = component.long_name;
          }
        });

        let fullAddress = number + " " + street;

        updateField("street", fullAddress);
        updateField("city", city);
        updateField("state", state);
        updateField("zip_code", zip);
        updateField("latitiude", latitude);
        updateField("longitude", longitude);
      } else {
        setLocationStatus("Failed to get address");
      }
    } catch (error) {
      console.error("Location error:", error);
      setLocationStatus("Something went wrong");
    } finally {
      setIsLoading(false);
    }
  };

  const pickImage = async () => {
    Alert.alert("Select Image Source", "Choose an option", [
      {
        text: "Take Photo",
        onPress: async () => {
          const cameraPermission =
            await ImagePicker.requestCameraPermissionsAsync();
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

          if (!result.canceled) {
            setImage(result.assets);
          }
        },
      },
      {
        text: "Choose from Library",
        onPress: async () => {
          const libraryPermission =
            await ImagePicker.requestMediaLibraryPermissionsAsync();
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

          if (!result.canceled) {
            setImage(result.assets);
          }
        },
      },
      { text: "Cancel", style: "cancel" },
    ]);
  };

  const pickResume = async () => {
    try {
      const result = await DocumentPicker.getDocumentAsync({
        type: [
          "application/pdf",
          "application/msword",
          "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
        ],
        copyToCacheDirectory: true,
        multiple: false,
      });

      if (!result.canceled && result.assets && result.assets.length > 0) {
        const file = result.assets[0];
        setResumeName(file.name);
        updateField("resume", file);
      }
    } catch (error) {
      console.error("Error picking document:", error);
    }
  };

  const updateField = (key, value) => {
    setFormData((prev) => ({ ...prev, [key]: value }));
  };

  const handleDone = async () => {
    const wordCount = (formData.desc || "").trim().split(/\s+/).length;
    if (wordCount > 50) {
      Alert.alert("Error", "Short description must be under 50 words.");
      return;
    }

    setIsLoading(true);

    const finalFormData = new FormData();
    // Append simple fields
    for (const key in formData) {
      if (key !== "preferences" && key !== "offers") {
        finalFormData.append(key, formData[key]);
      }
    }

    // Filter out "select all" options and append preferences (as array)
    const filteredPreferences = selectedPreferences.filter(
      (pref) => pref !== "select all goods" && pref !== "select all services"
    );
    filteredPreferences.forEach((pref) =>
      finalFormData.append("preferences", pref)
    );

    // Filter out "select all" options and append offers
    const filteredOffers = selectedOffers.filter(
      (offer) => offer !== "select all goods" && offer !== "select all services"
    );
    filteredOffers.forEach((offer) => finalFormData.append("offers", offer));

    // append image
    if (image) {
      const mimeType = image[0].mimeType || "image/heic";
      const extension = mimeType.split("/")[1] || "heic";
      const fileName = `image_${Date.now()}.${extension}`;

      finalFormData.append("profile_pic", {
        uri: image[0].uri,
        type: mimeType,
        name: fileName,
      });
    }

    try {
      const response = await fetch(
        "https://www.project-bartero.com//users/create_profile",
        {
          method: "POST",
          body: finalFormData,
        }
      );

      if (response.ok) {
        await login(formData["username"], formData["password"]);
        Alert.alert("Success", "Account created and logged in!");
        router.replace("/"); // or wherever you want to redirect after login
      } else {
        setErrorStatus("Error: invalid address");
        const errorData = await response.json();
        Alert.alert("Error", errorData.error || "Failed to create account.");
      }
    } catch (error) {
      console.error(error);
      Alert.alert("Error", "Something went wrong. Try again.");
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    (async () => {
      const { status } =
        await ImagePicker.requestMediaLibraryPermissionsAsync();
      if (status !== "granted") {
        Alert.alert(
          "Permission Denied",
          "We need access to your photo library."
        );
      }
    })();
  }, []);

  return (
    <KeyboardAvoidingView
      style={{ flex: 1 }}
      behavior={Platform.OS === "ios" ? "padding" : "height"}
      keyboardVerticalOffset={0} // adjust this offset as needed
    >
      <ScrollView
        contentContainerStyle={styles.scrollContainer}
        keyboardShouldPersistTaps="handled"
      >
        <View style={styles.container}>
          <Image
            source={BarteroLogo}
            style={{
              width: 200, // Match the width of the TouchableOpacity
              height: 60, // Match the height of the TouchableOpacity
              marginBottom: 30,
              alignSelf: "center",
              marginTop: 10,
            }}
          />
          <DescriptionText type="title">Set up profile</DescriptionText>

          <View style={{ alignItems: "center", marginBottom: 20 }}>
            <TouchableOpacity
              onPress={pickImage}
              style={{
                backgroundColor: image ? "transparent" : Colors.light.medPurple,
                borderRadius: 75,
                width: 150,
                height: 150,
                justifyContent: "center",
                alignItems: "center",
                overflow: "hidden",
              }}
            >
              {image ? (
                <Image
                  source={{ uri: image[0].uri }}
                  style={{ width: 150, height: 150 }}
                  resizeMode="cover"
                />
              ) : (
                <Image
                  source={UploadImagePlaceholder}
                  style={{ width: 64, height: 53 }}
                />
              )}
            </TouchableOpacity>

            {image && (
              <TouchableOpacity
                onPress={() => {
                  setImage(null);
                  updateField("profile_pic", null);
                }}
                style={{
                  backgroundColor: "#E0C9F8",
                  marginTop: 10,
                  paddingHorizontal: 16,
                  paddingVertical: 8,
                  borderRadius: 20,
                  alignItems: "center",
                }}
              >
                <Text style={{ color: "black", fontWeight: "500" }}>
                  Remove Image
                </Text>
              </TouchableOpacity>
            )}
          </View>

          <DescriptionText
            type="title"
            style={{ marginTop: 0, textAlign: "center" }}
          >
            Upload a selfie!
          </DescriptionText>
          <DescriptionText type="subtitle" style={{ textAlign: "center" }}>
            Show off your smile
          </DescriptionText>

          <DescriptionText type="title">A little bit about you</DescriptionText>
          <LabelTextInput
            inputHeight={100}
            multiline={true}
            maxLength={250}
            placeholder="Max 250 characters"
            onChangeText={(text) => {
              updateField("desc", text);
            }}
          />
          <DescriptionText type="title">Offers</DescriptionText>
          <DescriptionText type="subtitle">
            Let your neighbors know what you have to offer
          </DescriptionText>
          <SearchInput
            categories={categories}
            selectedCategories={selectedOffers}
            setSelectedCategories={setSelectedOffers}
            placeholder="Select offers"
            maxSelections={100}
          />

          <DescriptionText type="title">
            What are you looking for?
          </DescriptionText>
          <DescriptionText type="subtitle">
            Electronics, sports, education, or maybe musical instruments
          </DescriptionText>
          <SearchInput
            categories={categories}
            selectedCategories={selectedPreferences}
            setSelectedCategories={setSelectedPreferences}
            placeholder="Select preferences"
            maxSelections={100}
          />

          <DescriptionText type="title">Resume/Portfolio</DescriptionText>
          <DescriptionText type="subtitle">
            Show people your achievements!
          </DescriptionText>
          <View style={styles.input}>
            <TouchableOpacity
              style={styles.textWrapper}
              onPress={pickResume}
              activeOpacity={0.8}
            >
              <Text
                style={[styles.inputText, !resumeName && styles.placeholder]}
              >
                {resumeName || "Select your resume"}
              </Text>
            </TouchableOpacity>

            {resumeName && (
              <TouchableOpacity
                onPress={() => {
                  setResumeName(null);
                  updateField("resume", null);
                }}
                style={styles.clearButton}
              >
                <Text style={styles.clearButtonText}>✕</Text>
              </TouchableOpacity>
            )}
          </View>

          <View style={{ flexDirection: "row", alignItems: "center" }}>
            <DescriptionText type="title">
              What type of area do you live in?
            </DescriptionText>
            <Text
              style={{
                fontSize: 24,
                color: "red",
                marginLeft: 4,
                marginTop: 23,
              }}
            >
              *
            </Text>
            {/* Adjust marginTop value until it aligns visually */}
          </View>

          <RadioButtonSelect
            options={[
              { label: "Urban", value: "urban" },
              { label: "Suburban", value: "suburban" },
              { label: "Rural", value: "rural" },
            ]}
            value={formData.area_type}
            onValueChange={(itemValue) => updateField("area_type", itemValue)}
            columns={2}
          />
          <View style={{ flexDirection: "row", alignItems: "center" }}>
            <DescriptionText type="title">Enter location</DescriptionText>
            <Text
              style={{
                fontSize: 24,
                color: "red",
                marginLeft: 4,
                marginTop: 23,
              }}
            >
              *
            </Text>
            {/* Adjust marginTop value until it aligns visually */}
          </View>
          {errorStatus !== "" && (
            <Text style={{ color: "red", marginTop: 5, marginBottom: 10 }}>
              {errorStatus}
            </Text>
          )}

          <View style={{ marginBottom: 20 }}>
            <LabelTextInput
              style={styles.input}
              placeholder="Street"
              onChangeText={(text) => updateField("street", text)}
              value={formData.street !== undefined ? formData.street : ""}
            />
          </View>

          <View style={{ marginBottom: 20 }}>
            <LabelTextInput
              style={styles.input}
              placeholder="City"
              onChangeText={(text) => updateField("city", text)}
              value={formData.city !== undefined ? formData.city : ""}
            />
          </View>

          <View style={{ marginBottom: 20, zIndex: 100 }}>
            <LabelDropdown
              selectedValue={formData.state}
              onValueChange={(itemValue) => updateField("state", itemValue)}
              options={states}
              placeholder="State"
            />
          </View>

          <View>
            <LabelTextInput
              style={styles.input}
              placeholder="Zip"
              keyboardType="numeric"
              onChangeText={(text) => updateField("zip_code", text)}
              value={formData.zip_code !== undefined ? formData.zip_code : ""}
            />
          </View>
          <View>
            <TouchableOpacity onPress={handleGetLocation}>
              <Text
                style={{
                  textAlign: "center",
                  color: "#46334F",
                  textDecorationLine: "underline",
                  marginTop: 10,
                  fontSize: 16,
                }}
              >
                Or use current location
              </Text>
            </TouchableOpacity>

            {locationStatus !== "" && (
              <Text
                style={{ textAlign: "center", color: "green", marginTop: 10 }}
              >
                {locationStatus}
              </Text>
            )}
          </View>
        </View>
        <TouchableOpacity style={styles.button} onPress={handleDone}>
          <Text style={styles.buttonText}>Done!</Text>
        </TouchableOpacity>
      </ScrollView>
      {isLoading && (
          <View style={styles.loadingOverlay}>
            <View style={styles.loadingContent}>
              <ActivityIndicator size="large" color="#007AFF" />
              <Text style={styles.loadingText}>Loading...</Text>
            </View>
          </View>
        )}
    </KeyboardAvoidingView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: "center",
    padding: 20,
  },
  button: {
    backgroundColor: "#E0C9F8",
    marginLeft: 20,
    marginRight: 20,
    marginBottom: 20,
    marginTop: 0,
    padding: 10,
    borderRadius: 10,
    alignItems: "center",
    marginBottom: 50,
  },
  buttonText: {
    color: "black",
    fontWeight: "bold",
  },
  dropdownList: {
    maxHeight: 150, // sets scroll limit
    backgroundColor: "white",
    borderRadius: 10,
    paddingVertical: 5,
    marginBottom: 10,
  },
  dropdownItem: {
    padding: 10,
    borderBottomWidth: 1,
    borderBottomColor: "#ccc",
    fontFamily: "Nunito",
  },
  selectedContainer: {
    color: "#E0C9F8",
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 5,
  },
  selectedItem: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#E0C9F8",
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 15,
    margin: 5,
  },
  loadingOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(255, 255, 255, 0.7)',
    justifyContent: 'center',     // centers vertically
    alignItems: 'center',         // centers horizontally
    zIndex: 9999,
  },
  
  loadingContent: {
    flexDirection: 'row',         // horizontal layout of spinner + text
    alignItems: 'center',
    backgroundColor: 'white',
    padding: 20,
    borderRadius: 10,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 4,
    elevation: 5,
  },
  
  loadingText: {
    marginLeft: 10,
    fontSize: 16,
  },
  input: {
    textAlignVertical: "top",
    borderWidth: 2,
    borderRadius: 10,
    borderColor: "#BEB8C1",
    backgroundColor: "#FAF7FE",
  },
  textWrapper: {
    paddingVertical: 10, // Ensure vertical padding for placeholder text centering
    paddingHorizontal: 10,
  },
  inputText: {
    fontSize: 16,
    color: "black",
    fontFamily: "Nunito",
  },
  placeholder: {
    color: "#999",
    fontSize: 16,
    fontFamily: "Nunito",
  },
  clearButton: {
    paddingLeft: 10, // Space between resume name and X
  },
  clearButtonText: {
    fontSize: 18,
    color: "#999",
  },
});

export default SignupMoreInfo;
