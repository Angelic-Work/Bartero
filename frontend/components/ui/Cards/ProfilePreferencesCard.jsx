import { Text, View, ScrollView, Image } from "react-native";
import React, { useState, useEffect } from "react";
import { DescriptionText } from "@/components/DescriptionText";
import { Colors } from "@/constants/colors";
import { FontSizes, FontWeights, Spacing, Border } from "@/constants/theme";
import { Card } from "@rneui/themed";
import IconButton from "../Buttons/IconButton";
import CategoryModal from "../Modals/CategoriesModal";
import { categories } from "@/utils/categories";
import useStore from "@/services/userService";
import Ionicons from "react-native-vector-icons/Ionicons";

export default function ProfilePreferencesCard({
  preferences,
  onPreferencesChange,
  editable=true
}) {
  const [selectedPreferences, setSelectedPreferences] = useState(
    Object.values(preferences)
  );
  const [currentPreferences, setCurrentPreferences] = useState(preferences);
  const [modalVisible, setModalVisible] = useState(false);
  const updateUser = useStore((state) => state.updateUser);
  const [fullCategories, setFullCategories] = useState(categories);
  if (!fullCategories.good.includes("Select all Goods")) {
    setFullCategories({
      ...fullCategories,
      good: [...fullCategories.good, "Select all Goods"],
    });
  }
  if (!fullCategories.service.includes("Select all Services")) {
    setFullCategories({
      ...fullCategories,
      service: [...fullCategories.service, "Select all Services"],
    });
  }

  const handleCategorySelect = (newCategory) => {
    setCurrentPreferences(newCategory);
    setSelectedPreferences(newCategory);
    onPreferencesChange(newCategory);
  };

  const handleDone = () => {
    const updates = {
      preferences: selectedPreferences.filter(
        (pref) => pref !== "Select all Goods" && pref !== "Select all Services"
      ),
    };
    updateUser(updates);
    setModalVisible(false);
  };

  useEffect(() => {
    setCurrentPreferences(preferences);
    setSelectedPreferences(Object.values(preferences));
  }, [preferences]);

  // const preferences = ['Fitness and Wellness', 'Office Supplies', 'Books and Media'];
  return (
    <ScrollView>
      <View style={styles.cardContainer}>
        {editable && 
        <IconButton
          onPress={() => setModalVisible(true)}
          size={40}
          icon_size={24}
          style={styles.cardIcon}
          customIcon={
            <Ionicons
              name="create"
              size={24}
              color="#000"
              style={styles.editIcon}
            />
          }
        />
        }
        <Card.Title style={styles.cardTitle}>
          What I'm looking for...
        </Card.Title>
        <DescriptionText type="subtitle" style={styles.cardText}>
          These are the things you are interested in bartering for.
        </DescriptionText>
        <View style={styles.preferencesContainer}>
          {preferences && Object.keys(preferences).length > 0 ? (
            Object.keys(preferences).map(
              (key) =>
                preferences[key] !== "Select all Goods" &&
                preferences[key] !== "Select all Services" && (
                  <View key={key} style={styles.skillContainer}>
                    <Text style={styles.skillText}>{preferences[key]}</Text>
                  </View>
                )
            )
          ) : (
            <Text style={styles.cardText}>
              You have no preferences set, try adding the things you would be
              interested in bartering for so you can get matched with more
              people!
            </Text>
          )}
        </View>
      </View>
      <CategoryModal
        visible={modalVisible}
        onClose={() => setModalVisible(false)}
        categories={fullCategories}
        selected={selectedPreferences}
        onSelect={handleCategorySelect}
        onDone={handleDone}
      />
    </ScrollView>
  );
}

const styles = {
  cardContainer: {
    width: "100%",
    height: "auto",
    minHeight: 120,
    backgroundColor: "transparent",
    padding: Spacing.medium,
    shadowOpacity: 0.1,
    shadowRadius: 3,
    shadowOffset: { width: 0, height: 2 },
    elevation: 2,
    borderColor: Colors.light.gray,
    borderWidth: 1,
    borderRadius: Border.regular,
    marginBottom: Spacing.medium,
  },
  cardText: {
    fontFamily: "Nunito-Regular",
    alignItems: "flex-start",
    marginBottom: Spacing.medium,
    color: Colors.light.darkPurple,
  },
  cardTitle: {
    fontFamily: "Nunito-Bold",
    fontSize: FontSizes.large,
    fontWeight: FontWeights.bold,
    letterSpacing: -0.5,
    color: Colors.light.darkPurple,
    marginBottom: Spacing.medium,
    textAlign: "left",
  },
  cardIcon: {
    width: 12,
    height: 12,
    position: "absolute",
    top: 10,
    right: 10,
    cursor: "pointer",
  },
  preferencesContainer: {
    flexDirection: "row",
    flexWrap: "wrap",
    alignItems: "center",
    borderRadius: Border.regular,
  },
  skillContainer: {
    textAlign: "center",
    alignItems: "center",
    justifyContent: "center",
    marginBottom: Spacing.medium,
    backgroundColor: Colors.light.lightPurple,
    padding: Spacing.medium,
    borderRadius: Border.search,
    marginRight: Spacing.medium,
  },
  skillText: {
    fontSize: FontSizes.xsmall,
    fontWeight: FontWeights.regular,
    color: Colors.light.darkPurple,
    width: "auto",
    textAlign: "center",
  },
  editIcon: {
    width: 24,
    height: 24,
    resizeMode: "contain",
  },
};
