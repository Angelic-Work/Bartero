import React, { useState, useRef, useEffect } from "react";
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Animated,
  Platform,
  UIManager,
  Dimensions
} from "react-native";

// Enable LayoutAnimation on Android
if (Platform.OS === "android" && UIManager.setLayoutAnimationEnabledExperimental) {
  UIManager.setLayoutAnimationEnabledExperimental(true);
}

export default function GoodServiceToggle({
  onValueChange = () => {},
  defaultSelected = "Good"
}) {
  const [screenWidth, setScreenWidth] = useState(Dimensions.get("window").width);
  const [selected, setSelected] = useState(defaultSelected);
  const translateX = useRef(new Animated.Value(0)).current;

  const toggleWidth = 0.9 * screenWidth;
  const optionWidth = toggleWidth / 2;

  // Animate toggle background position when selection changes
  useEffect(() => {
    Animated.spring(translateX, {
      toValue: selected.toLowerCase() === "good" ? 0 : optionWidth,
      useNativeDriver: true,
    }).start();
  }, [screenWidth, selected]);

  // Update width on screen rotation
  useEffect(() => {
    const onChange = ({ window }) => setScreenWidth(window.width);
    const subscription = Dimensions.addEventListener("change", onChange);
    return () => subscription?.remove?.();
  }, []);

  const handleToggle = (value) => {
    if (value === selected) return;
    setSelected(value);
    Animated.spring(translateX, {
      toValue: value.toLowerCase() === "good" ? 0 : optionWidth,
      useNativeDriver: true,
    }).start();
    onValueChange(value.toLowerCase());
  };

  return (
    <View style={styles.container}>
      <View style={[styles.toggleContainer, { width: toggleWidth }]}>
        <Animated.View
          style={[
            styles.animatedBackground,
            {
              width: optionWidth,
              transform: [{ translateX }],
            },
          ]}
        />
        <TouchableOpacity
          style={styles.option}
          onPress={() => handleToggle("Good")}
        >
          <Text style={selected.toLowerCase() === "good" ? styles.selectedText : styles.unselectedText}>
            Good
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={styles.option}
          onPress={() => handleToggle("Service")}
        >
          <Text style={selected.toLowerCase() === "service" ? styles.selectedText : styles.unselectedText}>
            Service
          </Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    marginTop: 10,
    alignItems: "center",
  },
  toggleContainer: {
    flexDirection: "row",
    backgroundColor: "#ddd",
    borderRadius: 30,
    position: "relative",
    overflow: "hidden",
    height: 48,
  },
  animatedBackground: {
    position: "absolute",
    top: 0,
    bottom: 0,
    left: 0,
    backgroundColor: "#46334F",
    borderRadius: 30,
    zIndex: 0,
  },
  option: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    zIndex: 1,
  },
  selectedText: {
    color: "#fff",
    fontWeight: "600",
  },
  unselectedText: {
    color: "#555",
    fontWeight: "500",
  },
});
