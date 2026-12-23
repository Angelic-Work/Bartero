import React from "react";
import {
  View,
  Text,
  TouchableOpacity,
  Image,
  StyleSheet,
  ImageBackground,
  Dimensions,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
} from "react-native";
import { useFonts } from "expo-font";
import { useRouter } from "expo-router";
import PrimaryButton from "@/components/ui/Buttons/PrimaryButton";
import BackgroundImage from "@/assets/graphics/welcome-background-graphics.png";

const Welcome = () => {
  const router = useRouter();
  const handleNext = () => {
    router.push("login");
  };

  const [loaded, error] = useFonts({
    "Nunito": require("./../assets/fonts/Nunito.ttf"),
    "NunitoItalic": require("./../assets/fonts/NunitoItalic.ttf"),
  });

  if (loaded == false) {
    return (
      <View style={styles.pageContainer}>
        <Text style={styles.error}>Loading fonts...</Text>
      </View>
    );
  }

  return (
    <ImageBackground
      source={BackgroundImage}
      style={styles.background}
      resizeMode="cover"
    >
      <View style={styles.pageContainer}>
        <Text style={styles.largeText}>Welcome to Bartero!</Text>
        <Text>
          <Text style={styles.smallText}>A good community </Text>
          <Text style={styles.smallItalicText}>sticks</Text>
          <Text style={styles.smallText}> together!</Text>
        </Text>
        <View style={styles.buttonContainer}>
          <PrimaryButton title="Get started!" onPress={handleNext}></PrimaryButton>
        </View>
      </View>
    </ImageBackground>
  );
}

const { width, height } = Dimensions.get("window");

const styles = StyleSheet.create({
  background: {
    width,
    height,
    flex: 1,
  },
  pageContainer: {
    flex: 1,
    justifyContent: "flex-end",
    alignItems: "center",
    paddingLeft: 20,
    paddingRight: 20,
    paddingBottom: 60,
    paddingTop: 30,
  },
  largeText: {
    color: "#E0C9F8",
    fontSize: 25,
    fontWeight: "bold",
    fontFamily: "Nunito",
  },
  smallText: {
    color: "#E0C9F8",
    fontSize: 14,
    fontWeight: "medium",
    fontFamily: "Nunito",
  },
  smallItalicText: {
    color: "#E0C9F8",
    fontSize: 14,
    fontWeight: "medium",
    fontFamily: "NunitoItalic",
    fontStyle: "italic",
  },
  error: {
    color: "red",
    marginTop: -10,
    marginBottom: 10,
  },
  buttonContainer: {
    marginTop: 50,
    marginBottom: 13,
  }
});

export default Welcome;