import React, { useState, useEffect } from "react";
import {
  Alert,
  View,
  Text,
  KeyboardAvoidingView,
  ScrollView,
  Image,
  StyleSheet,
  Platform,
  TouchableOpacity,
} from "react-native";
import { DescriptionText } from "@/components/DescriptionText";
import IconSelectorRow from "@/components/ui/Forms/Inputs/IconSelectorRow.jsx";
import { Ionicons } from "@expo/vector-icons";
import * as ImagePicker from "expo-image-picker";
import useStore from "@/services/userService";
import PrimaryButton from "@/components/ui/Buttons/PrimaryButton";
import { useNavigation, useRoute } from "@react-navigation/native";
import transactionService from "@/services/transactionService";

// Mapping function to return numeric values based on icon selection
const getRatingFromSelection = (label) => {
  switch (label) {
    case "meh":
    case "not great":
    case "Nope.":
      return 1;
    case "good":
      return 3;
    case "super!":
    case "perfect!":
    case "Definitely!":
      return 5;
    default:
      return 0;
  }
};

const ReviewScreen = () => {
  const navigation = useNavigation();
  const [tradeIcon, setTradeIcon] = useState(null);
  const [descriptionIcon, setDescriptionIcon] = useState(null);
  const [againIcon, setAgainIcon] = useState(null);
  const [img, setImg] = useState(null);
  const [averageRating, setAverageRating] = useState(0);
  const { updateReview } = transactionService();

  const route = useRoute();

  const { id, is_A, stage, partnerStage, date, name } = route.params;

  const handleSubmit = async () => {
    if (!img) {
      Alert.alert("Image required!");
      return;
    }
    const formData = new FormData();

    const file = {
      uri: img.uri,
      type: img.mimeType || "image/jpeg",
      name: img.fileName || "image.jpg",
    };

    const response = await fetch(file.uri);
    const blob = await response.blob();

    formData.append("review_img", blob, file.name);
    formData.append("review_avg", averageRating);

    updateReview(id, formData);
    await useStore.getState().updateUserRating(name, averageRating);
    const updates =
      is_A === true
        ? { stage_A: 3, complete_A: true }
        : { stage_B: 3, complete_B: true };
    await transactionService.getState().editTransaction(id, updates);
    navigation.push("progress", {
      stage: 3,
      partnerStage: partnerStage,
      date: date,
      name: name,
    });
  };

  const onBackPress = () => {
    navigation.goBack();
  };

  const onAddImage = () => {
    pickImage();
  };

  const onRemoveImage = () => {
    setImg(null);
  };

  const pickImage = async () => {
    let result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ["images"],
      allowsEditing: true,
      aspect: [4, 3],
      quality: 1,
    });
    if (!result.canceled) {
      setImg(result.assets[0]);
    } else {
      console.log("Image selection canceled");
    }
  };

  // Calculate average rating whenever any icon is selected
  useEffect(() => {
    const tradeRating = tradeIcon ? getRatingFromSelection(tradeIcon) : 0;
    const descriptionRating = descriptionIcon
      ? getRatingFromSelection(descriptionIcon)
      : 0;
    const againRating = againIcon ? getRatingFromSelection(againIcon) : 0;

    const totalRatings = [tradeRating, descriptionRating, againRating];
    const validRatings = totalRatings.filter((rating) => rating > 0);

    const total = validRatings.reduce((acc, curr) => acc + curr, 0);
    const avg = validRatings.length ? total / validRatings.length : 0;
    setAverageRating(avg);
  }, [tradeIcon, descriptionIcon, againIcon]);

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === "ios" ? "padding" : "height"}
      style={{ flex: 1 }}
      keyboardVerticalOffset={80}
    >
      <ScrollView
        contentContainerStyle={styles.scrollContainer}
        keyboardShouldPersistTaps="handled"
      >
        <TouchableOpacity onPress={onBackPress} style={{ marginTop: 30 }}>
          <Ionicons name="chevron-back" size={24} color="black" />
        </TouchableOpacity>
        <DescriptionText type="title">
          Review your trade with {name}
        </DescriptionText>

        <View style={styles.imageWrapper}>
          {img ? (
            <>
              <Image source={{ uri: img.uri }} style={styles.image} />
              <TouchableOpacity
                style={styles.removeIcon}
                onPress={onRemoveImage}
              >
                <Ionicons name="close-circle" size={25} color="red" />
              </TouchableOpacity>
            </>
          ) : (
            <TouchableOpacity
              style={styles.addImageWrapper}
              onPress={onAddImage}
            >
              <Ionicons name="add-circle-outline" size={40} color="gray" />
              <Text style={styles.addText}>Add image</Text>
            </TouchableOpacity>
          )}
        </View>

        <DescriptionText type="title">
          Fill out the following categories:
        </DescriptionText>
        <DescriptionText type="subtitle">
          Please select an icon for each question
        </DescriptionText>

        <IconSelectorRow
          title="How do you feel about your trade?"
          selected={tradeIcon}
          setSelected={setTradeIcon}
          options={[
            { label: "meh", image: require("@/assets/graphics/meh.png") },
            { label: "good", image: require("@/assets/graphics/good.png") },
            { label: "super!", image: require("@/assets/graphics/super.png") },
          ]}
        />

        <IconSelectorRow
          title="How was the trade description?"
          selected={descriptionIcon}
          setSelected={setDescriptionIcon}
          options={[
            { label: "not great", image: require("@/assets/graphics/meh.png") },
            { label: "good", image: require("@/assets/graphics/good.png") },
            {
              label: "perfect!",
              image: require("@/assets/graphics/super.png"),
            },
          ]}
        />

        <IconSelectorRow
          title="Would you trade with them again?"
          selected={againIcon}
          setSelected={setAgainIcon}
          options={[
            { label: "Nope.", image: require("@/assets/graphics/nope.png") },
            {
              label: "Definitely!",
              image: require("@/assets/graphics/definitely.png"),
            },
          ]}
        />

        <PrimaryButton
          style={{ marginTop: 30 }}
          title="Submit Review"
          onPress={handleSubmit}
        ></PrimaryButton>
      </ScrollView>
    </KeyboardAvoidingView>
  );
};

const styles = StyleSheet.create({
  scrollContainer: {
    padding: 20,
    flexGrow: 1,
    backgroundColor: "white",
  },
  imageWrapper: {
    marginTop: 20,
    alignItems: "center",
    position: "relative",
    width: 200,
    height: 200,
    alignSelf: "center",
  },
  image: {
    width: 200,
    height: 200,
    borderRadius: 10,
  },
  removeIcon: {
    position: "absolute",
    top: -10,
    right: -10,
    backgroundColor: "white",
    borderRadius: 15,
    shadowColor: "#000",
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
    elevation: 5,
  },
  addImageWrapper: {
    width: 200,
    height: 200,
    backgroundColor: "#FAF7FE",
    borderRadius: 10,
    borderWidth: 2,
    borderColor: "#ccc",
    justifyContent: "center",
    alignItems: "center",
  },
  addText: {
    fontSize: 12,
    color: "gray",
    marginTop: 4,
  },
});

export default ReviewScreen;
