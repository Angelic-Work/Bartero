import React, { useState, useEffect } from "react";
import {
  Modal,
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Switch,
  Platform,
} from "react-native";
import Slider from "@react-native-community/slider";
import FontAwesome from "@expo/vector-icons/FontAwesome";
import { Colors } from "@/constants/colors";
import { FontSizes, FontWeights, Spacing, Border } from "@/constants/theme";
import userService from "@/services/userService";
import AsyncStorage from "@react-native-async-storage/async-storage";

const DistanceModal = ({
  startSliderValue,
  endSliderValue,
  visible,
  onClose,
  value,
  onValueChange,
}) => {
  const radius = userService((state) => state.radius);
  const fetchUserPreferredDistance = userService(
    (state) => state.fetchUserPreferredDistance
  );
  const updateUserPreferredDistance = userService(
    (state) => state.updateUserPreferredDistance
  );
  const [isKilometers, setIsKilometers] = useState(false);
  const [convertedValue, setConvertedValue] = useState(value);
  const [convertedStart, setConvertedStart] = useState(startSliderValue);
  const [convertedEnd, setConvertedEnd] = useState(endSliderValue);

  useEffect(() => {
    const fetchInitialValue = async () => {
      const initialRadius = await fetchUserPreferredDistance();
      if (initialRadius !== null) {
        const newConvertedValue = isKilometers
          ? initialRadius
          : Math.round(initialRadius / 1.60934);
        setConvertedValue(newConvertedValue);
        onValueChange(initialRadius);
      }
    };
    fetchInitialValue();
  }, []);

  useEffect(() => {
    if (visible) {
      const valueToDisplay = isKilometers ? value : Math.round(value / 1.60934);
      setConvertedValue(valueToDisplay);
    }
  }, [visible, value, isKilometers]);

  useEffect(() => {
    if (isKilometers) {
      setConvertedStart(startSliderValue);
      setConvertedEnd(endSliderValue);
      setConvertedValue(value);
    } else {
      setConvertedStart(Math.round(startSliderValue / 1.60934));
      setConvertedEnd(Math.round(endSliderValue / 1.60934));
      setConvertedValue(Math.round(value / 1.60934));
    }
  }, [isKilometers, startSliderValue, endSliderValue, value]);

  const handleValueChange = (newValue) => {
    const valueToUpdate = isKilometers
      ? newValue
      : Math.round(newValue * 1.60934);
    setConvertedValue(newValue);
    onValueChange(valueToUpdate);
  };

  const handleSlidingComplete = async (value) => {
    const valueToUpdate = isKilometers ? value : Math.round(value * 1.60934);
    try {
      await updateUserPreferredDistance(valueToUpdate);
    } catch (error) {
      console.error("Failed to update radius:", error);
    }
  };

  const handleUnitToggle = (newValue) => {
    setIsKilometers(newValue);
    try {
      AsyncStorage.setItem("preferredUnit", newValue ? "km" : "mi");
    } catch (error) {
      console.error("Error saving unit preference:", error);
    }
  };

  useEffect(() => {
    if (visible) {
      const loadUnitPreference = async () => {
        try {
          const savedUnit = await AsyncStorage.getItem("preferredUnit");
          if (savedUnit) {
            setIsKilometers(savedUnit === "km");
          }
        } catch (error) {
          console.error("Error loading unit preference:", error);
        }
      };
      loadUnitPreference();
    }
  }, [visible]);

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

          <Text style={styles.modalTitle}>Set Distance Radius</Text>
          <Text style={styles.modalSubtitle}>
            Adjust the radius to find matches within your preferred distance
          </Text>

          <View style={styles.unitToggleContainer}>
            <Text style={styles.unitLabel}>Mi</Text>
            <Switch
              value={isKilometers}
              onValueChange={handleUnitToggle}
              trackColor={{
                false: Colors.light.lightPurple,
                true: Colors.light.medPurple,
              }}
              thumbColor={
                isKilometers ? Colors.light.darkPurple : Colors.light.medPurple
              }
            />
            <Text style={styles.unitLabel}>Km</Text>
          </View>

          <View style={styles.sliderContainer}>
            <View style={styles.sliderLabelsRow}>
              <Text style={styles.sliderLabel}>{convertedStart}</Text>
              <View style={styles.sliderWrapper}>
                <Slider
                  style={styles.slider}
                  minimumValue={convertedStart}
                  maximumValue={convertedEnd}
                  value={convertedValue}
                  onValueChange={handleValueChange}
                  onSlidingComplete={handleSlidingComplete}
                  minimumTrackTintColor={Colors.light.medPurple}
                  maximumTrackTintColor={Colors.light.lightPurple}
                  thumbTintColor={Colors.light.darkPurple}
                  step={1}
                />
                <View style={styles.valueIndicator}>
                  <Text style={styles.valueText}>{convertedValue}</Text>
                  <Text style={styles.unitText}>
                    {isKilometers ? "km" : "mi"}
                  </Text>
                </View>
              </View>
              <Text style={styles.sliderLabel}>{convertedEnd}</Text>
            </View>
          </View>

          <TouchableOpacity style={styles.doneButton} onPress={onClose}>
            <Text style={styles.doneButtonText}>Done</Text>
          </TouchableOpacity>
        </View>
      </View>
    </Modal>
  );
};

export default DistanceModal;

const styles = StyleSheet.create({
  modalBackdrop: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.5)",
    justifyContent: "center",
    alignItems: "center",
  },
  modalContainer: {
    backgroundColor: "white",
    width: "85%",
    borderRadius: 16,
    padding: 20,
    paddingTop: 40,
    paddingHorizontal: 0,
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
    fontSize: FontSizes.large,
    fontWeight: FontWeights.bold,
    marginBottom: 8,
    textAlign: "center",
  },
  modalSubtitle: {
    fontSize: FontSizes.small,
    color: Colors.textSecondary,
    textAlign: "center",
    marginBottom: 20,
  },
  sliderContainer: {
    width: "100%",
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 10,
  },
  sliderWrapper: {
    flex: 1,
    position: "relative",
    height: 60,
  },
  slider: {
    width: "100%",
    height: 40,
  },
  valueIndicator: {
    position: "absolute",
    top: -25,
    left: "50%",
    transform: [{ translateX: -30 }],
    backgroundColor: Colors.light.darkPurple,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 15,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
  },
  valueText: {
    color: "white",
    fontSize: FontSizes.small,
    fontWeight: FontWeights.bold,
  },
  unitText: {
    color: "white",
    fontSize: FontSizes.small,
    marginLeft: 4,
  },
  sliderLabelsRow: {
    flexDirection: "row",
    alignItems: "center",
    width: "95%",
  },
  sliderLabel: {
    width: 30,
    textAlign: "center",
    fontSize: 14,
    color: "#888",
  },
  doneButton: {
    backgroundColor: Colors.light.medPurple,
    paddingVertical: 12,
    paddingHorizontal: 24,
    borderRadius: Border.button,
    marginTop: 20,
    alignSelf: "center",
  },
  doneButtonText: {
    color: "white",
    fontSize: FontSizes.medium,
    fontWeight: FontWeights.semiBold,
  },
  unitToggleContainer: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 20,
  },
  unitLabel: {
    fontSize: FontSizes.small,
    color: Colors.textSecondary,
    marginHorizontal: 10,
  },
});
