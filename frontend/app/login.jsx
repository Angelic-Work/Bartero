import React, { useState } from 'react';
import {
  View,
  Text,
  KeyboardAvoidingView, 
  ScrollView,
  Image,
  ImageBackground,
  Dimensions,
  StyleSheet, 
  Platform
} from "react-native";
import { useAuth } from '../hooks/useAuth';
import { useNavigation } from '@react-navigation/native'; // Import navigation hook
import { useFonts } from "expo-font";
import LabelTextInput from "@/components/ui/Forms/Inputs/LabelTextInput";
import PrimaryButton from "@/components/ui/Buttons/PrimaryButton";
import Logo from "@/assets/graphics/logo.png";
import BackgroundImage from "@/assets/graphics/create-account-background-graphics.png";
import { KeyboardAwareScrollView } from "react-native-keyboard-aware-scroll-view";

const LoginScreen = () => {
    const { login } = useAuth();
    const [username, setUsername] = useState('');
    const [password, setPassword] = useState('');

    const [errorMessage, setErrorMessage] = useState('');
    const [hasLoginError, setHasLoginError] = useState(false);

    
    const navigation = useNavigation(); 

    const handleLogin = async () => {
      response = await login(username, password);
      if (response?.error) {
        setErrorMessage("Invalid username or password");
        setHasLoginError(true);
      } else { 
        setHasLoginError(false);
      }
    };

    const navigateToCreateAccount = () => {
        navigation.navigate('signup'); 
    };

    const [loaded, error] = useFonts({
      Nunito: require("./../assets/fonts/Nunito.ttf"),
    });

    if (loaded == false) {
      return (
        <View style={styles.pageContainer}>
          <Text style={styles.error}>Loading fonts...</Text>
        </View>
      );
    }

    return (
      <KeyboardAwareScrollView
        contentContainerStyle={styles.scrollContainer}
        enableOnAndroid={true}
        keyboardShouldPersistTaps="handled"
        extraScrollHeight={50} // Optional: Adds extra space when keyboard is visible
      >
        <ImageBackground
          source={BackgroundImage}
          style={styles.background}
          resizeMode="cover"
        >
          <View style={styles.pageContainer}>
            <Text style={styles.title}>Welcome to Bartero!</Text>
            <Image source={Logo} style={styles.logo} />
            <View style={styles.inputContainer}>
              <LabelTextInput
                placeholder="Username"
                value={username}
                onChangeText={(text) => {
                    setUsername(text);
                    setErrorMessage("");
                    if (hasLoginError) setHasLoginError(false); 
                  }}
                error={hasLoginError}
              />
              <LabelTextInput

                placeholder="Password"
                secureTextEntry
                value={password}
                onChangeText={(text) => {
                  setPassword(text);
                  setErrorMessage("");
                  if (hasLoginError) setHasLoginError(false); 
                }}
                error={hasLoginError}
              />
            </View>
            {errorMessage !== '' && (<Text style={styles.error}>{errorMessage}</Text>)}
            <View style={styles.inputContainer}>
              <PrimaryButton title="Login" onPress={handleLogin} />
              <PrimaryButton title="Don't have an account?" onPress={navigateToCreateAccount} />
            </View>
          </View>
        </ImageBackground>
        </KeyboardAwareScrollView>
      );
      
    };
    
    const { width, height } = Dimensions.get("window");
    const styles = StyleSheet.create({
      background: {
        width: width, 
        height: height, 
      },
      pageContainer: {
        flex: 1,
        justifyContent: "space-between",
        paddingLeft: 20,
        paddingRight: 20,
        marginTop: 30,
        justifyContent: "flex-end",
        marginBottom: 100,
      },
      title: {
        color: "#231927",
        fontFamily: "Nunito",
        fontSize: 25,
        fontWeight: "700",
        textAlign: "center",
      },
      inputContainer: {
        padding: 0,
        margin: 0,
        gap: 20,
        marginBottom: 10,
        marginTop: 30,
      },
      error: { 
        color: "red",
        textAlign: "center",
        marginBottom: 10
      },
      button: {
        backgroundColor: "#E0C9F8",
        padding: 15,
        borderRadius: 10,
        alignItems: "center",
      },
      buttonText: { fontWeight: "bold" },
      logo: {
        width: 200,
        height: 200,
        marginBottom: 20,
        marginTop: 20,
        alignSelf: "center",
      },
    });
    
    export default LoginScreen;