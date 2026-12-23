import React, { useEffect } from "react";
import {
  Modal,
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
} from "react-native";
import { Colors } from "@/constants/colors";
import PrimaryButton from "@/components/ui/Buttons/PrimaryButton";

const CategoryModal = ({
  visible,
  onClose,
  categories,
  selected,
  onSelect,
  onDone,
  goods = true,
  services = true,
  maxSelections,
}) => {
  // Fallback to an empty array if `selected` is null or undefined
  const safeSelected = Array.isArray(selected) ? selected : [];

  const handleDone = () => {
    if (onDone) onDone();
    onClose();
  };

  // Check if all goods are selected
  const areAllGoodsSelected =
    Array.isArray(categories?.good) &&
    categories.good
      .filter((cat) => cat !== "Select all Goods")
      .every((cat) => safeSelected.includes(cat));

  // Check if all services are selected
  const areAllServicesSelected =
    Array.isArray(categories?.service) &&
    categories.service
      .filter((cat) => cat !== "Select all Services")
      .every((cat) => safeSelected.includes(cat));

  // Update selection to include "Select all" options when appropriate
  useEffect(() => {
    if (areAllGoodsSelected && !safeSelected.includes("Select all Goods")) {
      onSelect([...safeSelected, "Select all Goods"]);
    } else if (
      !areAllGoodsSelected &&
      safeSelected.includes("Select all Goods")
    ) {
      onSelect(safeSelected.filter((cat) => cat !== "Select all Goods"));
    }

    if (
      areAllServicesSelected &&
      !safeSelected.includes("Select all Services")
    ) {
      onSelect([...safeSelected, "Select all Services"]);
    } else if (
      !areAllServicesSelected &&
      safeSelected.includes("Select all Services")
    ) {
      onSelect(safeSelected.filter((cat) => cat !== "Select all Services"));
    }
  }, [safeSelected, areAllGoodsSelected, areAllServicesSelected, categories]);

  return (
    <Modal
      animationType="slide"
      transparent={true}
      visible={visible}
      onRequestClose={onClose}
    >
      <View style={styles.modalBackdrop}>
        <View style={styles.modalContainer}>
          <TouchableOpacity style={styles.closeButton} onPress={onClose}>
            <Text style={styles.closeButtonText}>×</Text>
          </TouchableOpacity>

          <Text style={styles.modalTitle}>Select Categories</Text>

          <ScrollView contentContainerStyle={styles.bubbleContainer}>
            {/* Goods */}
            {goods && (
              <View style={styles.sectionContainer}>
                <Text style={styles.sectionTitle}>Goods</Text>
                <View style={styles.bubbleRow}>
                  {Array.isArray(categories?.good) &&
                    categories.good.map((cat) => {
                      const isSelected = safeSelected.includes(cat);
                      return (
                        <TouchableOpacity
                          key={cat}
                          onPress={() => {
                            if (cat === "Select all Goods" && isSelected) {
                              // If "Select all Goods" is selected, unselect all goods
                              const nonGoodCategories = safeSelected.filter(
                                (c) => !categories.good.includes(c)
                              );
                              onSelect(nonGoodCategories);
                            } else if (isSelected) {
                              onSelect(safeSelected.filter((c) => c !== cat));
                            } else {
                              if (cat === "Select all Goods") {
                                const allGoods = categories.good.filter(
                                  (c) => c !== "Select all Goods"
                                );
                                // Keep existing non-goods selections
                                const nonGoodsSelections = safeSelected.filter(
                                  (c) => !categories.good.includes(c)
                                );
                                onSelect([
                                  ...nonGoodsSelections,
                                  ...allGoods,
                                  "Select all Goods",
                                ]);
                              } else {
                                // Check if we've reached the maximum selections
                                if (
                                  maxSelections &&
                                  safeSelected.length >= maxSelections
                                ) {
                                  return; // Don't allow more selections
                                }
                                onSelect([...safeSelected, cat]);
                              }
                            }
                          }}
                          style={[
                            styles.bubble,
                            {
                              backgroundColor:
                                cat === "Select all Goods" ||
                                cat === "Select all Services"
                                  ? isSelected
                                    ? Colors.light.darkPurple
                                    : Colors.light.lightPurple
                                  : isSelected
                                  ? "#E0C9F8"
                                  : "#eee",
                            },
                          ]}
                        >
                          <Text
                            style={{
                              color:
                                cat === "Select all Goods" ||
                                cat === "Select all Services"
                                  ? isSelected
                                    ? "#fff"
                                    : "#000"
                                  : isSelected
                                  ? "#000"
                                  : "#000",
                            }}
                          >
                            {cat}
                          </Text>
                        </TouchableOpacity>
                      );
                    })}
                </View>
              </View>
            )}

            {/* Services */}
            {services && (
              <View style={styles.sectionContainer}>
                <Text style={styles.sectionTitle}>Services</Text>
                <View style={styles.bubbleRow}>
                  {Array.isArray(categories?.service) &&
                    categories.service.map((cat) => {
                      const isSelected = safeSelected.includes(cat);
                      return (
                        <TouchableOpacity
                          key={cat}
                          onPress={() => {
                            if (cat === "Select all Services" && isSelected) {
                              // If "Select all Services" is selected, unselect all services
                              const nonServiceCategories = safeSelected.filter(
                                (c) => !categories.service.includes(c)
                              );
                              onSelect(nonServiceCategories);
                            } else if (isSelected) {
                              onSelect(safeSelected.filter((c) => c !== cat));
                            } else {
                              if (cat === "Select all Services") {
                                const allServices = categories.service.filter(
                                  (c) => c !== "Select all Services"
                                );
                                // Keep existing non-services selections
                                const nonServicesSelections =
                                  safeSelected.filter(
                                    (c) => !categories.service.includes(c)
                                  );
                                onSelect([
                                  ...nonServicesSelections,
                                  ...allServices,
                                  "Select all Services",
                                ]);
                              } else {
                                // Check if we've reached the maximum selections
                                if (
                                  maxSelections &&
                                  safeSelected.length >= maxSelections
                                ) {
                                  return; // Don't allow more selections
                                }
                                onSelect([...safeSelected, cat]);
                              }
                            }
                          }}
                          style={[
                            styles.bubble,
                            {
                              backgroundColor:
                                cat === "Select all Goods" ||
                                cat === "Select all Services"
                                  ? isSelected
                                    ? Colors.light.darkPurple
                                    : Colors.light.lightPurple
                                  : isSelected
                                  ? "#E0C9F8"
                                  : "#eee",
                            },
                          ]}
                        >
                          <Text
                            style={{
                              color:
                                cat === "Select all Goods" ||
                                cat === "Select all Services"
                                  ? isSelected
                                    ? "#fff"
                                    : "#000"
                                  : isSelected
                                  ? "#000"
                                  : "#000",
                            }}
                          >
                            {cat}
                          </Text>
                        </TouchableOpacity>
                      );
                    })}
                </View>
              </View>
            )}
          </ScrollView>

          <PrimaryButton title="Done" onPress={handleDone} />
        </View>
      </View>
    </Modal>
  );
};

export default CategoryModal;

const styles = StyleSheet.create({
  modalBackdrop: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.3)",
    justifyContent: "center",
    alignItems: "center",
  },
  modalContainer: {
    backgroundColor: "#fff",
    width: "90%",
    borderRadius: 16,
    padding: 20,
    paddingTop: 40,
    maxHeight: "80%",
  },
  closeButton: {
    position: "absolute",
    top: 10,
    right: 10,
    zIndex: 1,
    padding: 4,
  },
  closeButtonText: {
    fontSize: 24,
    fontWeight: "bold",
    color: "#888",
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: "bold",
    marginBottom: 12,
    textAlign: "center",
  },
  bubbleContainer: {
    paddingBottom: 20,
  },
  sectionContainer: {
    marginBottom: 20,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: "bold",
    marginBottom: 10,
    color: Colors.primary,
  },
  bubbleRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 2,
  },
  bubble: {
    paddingVertical: 6,
    paddingHorizontal: 12,
    borderRadius: 20,
    marginRight: 10,
    marginBottom: 10,
    alignItems: "center",
  },
});
