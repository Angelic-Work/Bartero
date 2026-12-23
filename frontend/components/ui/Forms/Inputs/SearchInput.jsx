import React, { useState, useEffect } from "react";
import { View, Text, TouchableOpacity, StyleSheet } from "react-native";
import { Colors } from "@/constants/colors";
import Icon from "react-native-vector-icons/Ionicons";
import CategoryModal from "../../Modals/CategoriesModal";

const SearchInput = ({
  categories,
  selectedCategories,
  setSelectedCategories,
  placeholder = "Select categories",
  maxSelections,
  goods = true,
  services = true,
  style,
}) => {
  const [showCategoryModal, setShowCategoryModal] = useState(false);
  const [filteredCategories, setFilteredCategories] = useState({
    good: [...categories.good],
    service: [...categories.service],
  });

  useEffect(() => {
    const newFilteredCategories = {
      good: [...categories.good],
      service: [...categories.service],
    };

    // Get actual categories (excluding "Select all" options)
    const actualGoodCategories = newFilteredCategories.good.filter(
      (cat) => cat !== "Select all Goods"
    );
    const actualServiceCategories = newFilteredCategories.service.filter(
      (cat) => cat !== "Select all Services"
    );

    // Handle "Select all" options based on maxSelections
    if (maxSelections === 1) {
      // Remove "Select all" options when maxSelections is 1
      newFilteredCategories.good = actualGoodCategories;
      newFilteredCategories.service = actualServiceCategories;
    } else {
      // Add "Select all" options when appropriate
      if (
        actualGoodCategories.length <= maxSelections &&
        !newFilteredCategories.good.includes("Select all Goods")
      ) {
        newFilteredCategories.good.push("Select all Goods");
      }
      if (
        actualServiceCategories.length <= maxSelections &&
        !newFilteredCategories.service.includes("Select all Services")
      ) {
        newFilteredCategories.service.push("Select all Services");
      }
    }

    setFilteredCategories(newFilteredCategories);
  }, [categories, maxSelections]);

  return (
    <>
      <View style={[styles.input, style]}>
        <TouchableOpacity
          style={styles.textWrapper}
          onPress={() => setShowCategoryModal(true)}
          activeOpacity={0.8}
        >
          <Text style={styles.inputText}>{placeholder}</Text>

          <View style={styles.iconRow}>
          <Icon
            name="search-outline"
            size={20}
            color="#000"
            style={styles.searchIcon}
          />
        </View>

        </TouchableOpacity>
      </View>

      <View
        style={[
          styles.bubbleWrap,
          selectedCategories.length === 0 && { marginTop: 0 },
        ]}
      >
        {selectedCategories.length > 0
          ? selectedCategories.map((cat, index) =>
              cat !== "Select all Goods" && cat !== "Select all Services" ? (
                <View key={`${cat}-${index}`} style={styles.selectedBubble}>
                  <Text style={styles.selectedBubbleText}>{cat}</Text>
                </View>
              ) : null
            )
          : null}
      </View>

      <CategoryModal
        visible={showCategoryModal}
        onClose={() => setShowCategoryModal(false)}
        categories={filteredCategories}
        selected={selectedCategories}
        onSelect={setSelectedCategories}
        goods={goods}
        services={services}
        maxSelections={maxSelections}
      />
    </>
  );
};

export default SearchInput;

const styles = StyleSheet.create({

    iconRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    zIndex: -1,

  },

  input: {
    marginBottom: 0,
    width: "100%",
    zIndex: -1,
    alignSelf: "center",
  },
  textWrapper: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    borderWidth: 1,
    borderColor: Colors.light.gray,
    padding: 10,
    borderRadius: 8,
    backgroundColor: "#FAF7FE",
  },
  inputText: {
    fontSize: 16,
    color: "gray",
    fontFamily: "Nunito",
  },
  searchIcon: {
    marginLeft: 10,
  },
  bubbleWrap: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
    marginTop: 10,
  },
  selectedBubble: {
    backgroundColor: "#E0C9F8",
    paddingVertical: 6,
    paddingHorizontal: 12,
    borderRadius: 20,
    marginRight: 8,
    marginBottom: 8,
  },
  selectedBubbleText: {
    color: "#000",
    fontWeight: "600",
  },
});
