import React, { useEffect, useRef } from "react";
import {
  View,
  Text,
  KeyboardAvoidingView,
  ScrollView,
  Image,
  StyleSheet,
  Platform,
} from "react-native";
import { useNavigation, useRoute } from '@react-navigation/native';
import PrimaryButton from "@/components/ui/Buttons/PrimaryButton";
import Logo from "@/assets/graphics/logo.png";
import ConfettiCannon from "react-native-confetti-cannon";

const YayScreen = () => {
  const navigation = useNavigation();
  const confettiRef = useRef(null);

  useEffect(() => {
    // Start confetti when component mounts
    confettiRef.current && confettiRef.current.start();
  }, []);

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
        <View style={styles.pageContainer}>
          {/* 🎉 Confetti 🎉 */}
          <ConfettiCannon
            count={150}
            origin={{ x: -10, y: 0 }}
            fadeOut={true}
            autoStart={true}
            fallSpeed={3000}
            explosionSpeed={400}
          />

          <Text style={styles.title}>
            Whoo hoo, you just posted a listing!
          </Text>
          <Image source={Logo} style={styles.logoImage} />

          <View style={styles.buttonWrapper}>
            <PrimaryButton onPress={() => { navigation.push("(tabs)", { screen: "profile" }); }} title="Go to profile" />
          </View>
          <View style={styles.buttonWrapper}>
            <PrimaryButton onPress={() => { navigation.push("create-listing"); }} title="Make another listing" />
          </View>
          <View style={styles.buttonWrapper}>
            <PrimaryButton onPress={() => { navigation.push("(tabs)", { screen: "trades" }); }}title="See trades in progress" />
          </View>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
};

const styles = StyleSheet.create({
  scrollContainer: {
    flexGrow: 1,
  },
  pageContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    paddingHorizontal: 20,
    paddingVertical: 40,
    position: "relative", // needed for confetti to render correctly
  },
  title: {
    textAlign: "center",
    fontSize: 24,
    fontWeight: "bold",
    fontFamily: "Nunito",
    color: "#46334F",
    marginTop: 40,
    marginBottom: 20,
  },
  logoImage: {
    width: 150,
    height: 150,
    marginVertical: 30,
  },
  buttonWrapper: {
    marginTop: 15,
    alignSelf: "stretch",
  },
});

export default YayScreen;
