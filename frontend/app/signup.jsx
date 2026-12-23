import React, { useState } from "react";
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
import { useRouter } from "expo-router";
import { useFormData } from "./contexts/FormDataContext";
import LabelTextInput from "@/components/ui/Forms/Inputs/LabelTextInput";
import PrimaryButton from "@/components/ui/Buttons/PrimaryButton";
import Logo from "@/assets/graphics/logo.png";
import BackgroundImage from "@/assets/graphics/create-account-background-graphics.png";
import LabelDropdown from "@/components/ui/Forms/Dropdown";
import { KeyboardAwareScrollView } from "react-native-keyboard-aware-scroll-view";
import { DescriptionText } from "@/components/DescriptionText";
import { Ionicons } from '@expo/vector-icons';

const Signup = () => {
  const { formData, setFormData } = useFormData();
  const router = useRouter();
  const [errors, setErrors] = useState({});

  const [selectedDay, setSelectedDay] = useState("");
  const [selectedMonth, setSelectedMonth] = useState("");
  const [selectedYear, setSelectedYear] = useState("");

  const [ageStatus, setAgeStatus] = useState("");

  const calculateAgeFromBirthday = (birthdayStr) => {
    if (!birthdayStr) return null;
  
    const parts = birthdayStr.split('/');
    if (parts.length !== 3) return null;
  
    let [month, day, year] = parts.map((p) => parseInt(p, 10));
    if (isNaN(month) || isNaN(day) || isNaN(year)) return null;
  
    if (year < 100) {
      year += year > 25 ? 1900 : 2000;  // adjust cutoff as needed
    }
  
    const birthDate = new Date(year, month - 1, day);
    if (birthDate.getMonth() + 1 !== month || birthDate.getDate() !== day || birthDate.getFullYear() !== year) {
      return null;  // invalid date check (e.g., 02/30/2020)
    }
  
    const today = new Date();
    let age = today.getFullYear() - birthDate.getFullYear();
    const m = today.getMonth() - birthDate.getMonth();
  
    if (m < 0 || (m === 0 && today.getDate() < birthDate.getDate())) {
      age--;
    }
  
    return age >= 0 ? age : null;
  };
  

  const formatBirthdayInput = (input) => {
    let digits = input.replace(/[^\d]/g, '');
    if (digits.length > 8) digits = digits.slice(0, 8);
  
    if (digits.length > 4) {
      return `${digits.slice(0, 2)}/${digits.slice(2, 2 + 2)}/${digits.slice(4)}`;
    } else if (digits.length > 2) {
      return `${digits.slice(0, 2)}/${digits.slice(2)}`;
    } else {
      return digits;
    }
  };

  const validateBirthdayFields = (month, day, year) => {
    const errors = {};
    const m = parseInt(month, 10);
    const d = parseInt(day, 10);
    const y = parseInt(year, 10);
  
    if (isNaN(m) || m < 1 || m > 12) {
      errors.birthday = "Month must be between 1 and 12.";
    }
  
    if (isNaN(d) || d < 1 || d > 31) {
      errors.birthday = "Day must be between 1 and 31.";
    }
  
    if (isNaN(y) || y < 1925 || y > 2025) {
      errors.birthday = "Year must be between 1925 and 2025.";
    }
  
    return errors;
  };
  
  const updateField = (key, value) => {
    setFormData((prev) => ({ ...prev, [key]: value }));
  };

  const updateAge = (month, day, year) => {
    if (month && day && year) {
      const birthDate = new Date(year, month - 1, day);
      const today = new Date();
      let age = today.getFullYear() - birthDate.getFullYear();
      const m = today.getMonth() - birthDate.getMonth();
      if (m < 0 || (m === 0 && today.getDate() < birthDate.getDate())) {
        age--;
      }
      updateField("age", age);
    }
  };
  
  const validateAll = async () => {
    const newErrors = {};

    // Validate Username
    try {
      const res = await fetch(`https://www.project-bartero.com//users/validate_username?username=${formData.username}`);
      if (!res.ok) {
        const data = await res.json();
        newErrors.username = data.error;
      }
    } catch (err) {
      newErrors.username = "Server error validating username";
    }

    // Validate Email
    try {
      const res = await fetch(`https://www.project-bartero.com//users/validate_email?email=${formData.email}`);
      if (!res.ok) {
        const data = await res.json();
        newErrors.email = data.error;
      }
    } catch (err) {
      newErrors.email = "Server error validating email";
    }

    // Validate Password
    try {
      const res = await fetch(`https://www.project-bartero.com//users/validate_password?password=${formData.password}`, {
        method: 'POST',
      });
      const data = await res.json();
      if (!data.valid) {
        newErrors.password = data.error;
      }
    } catch (err) {
      newErrors.password = "Server error validating password";
    }

    try {
      const res = await fetch(`https://www.project-bartero.com//users/validate_age`, {method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ age: formData.age }),
      });
      const data = await res.json();
      if (!data.valid) {
        setAgeStatus("Error: Invalid age");
        newErrors.age = data.error;
      }
    } catch (err) {
      newErrors.age = "Invalid age";
    }

    return newErrors;
  };

  const handleNext = async () => {
    const validationErrors = await validateAll();
    setErrors(validationErrors);

    if (Object.keys(validationErrors).length === 0) {
      router.push("signup-more-info");
    }
  };

  return (
    <ImageBackground
      source={BackgroundImage}
      style={styles.background}
      resizeMode="cover"
    >
    <KeyboardAvoidingView
      style={{ flex: 1 }}
      behavior={Platform.OS === "ios" ? "padding" : "height"}
      keyboardVerticalOffset={0} // tweak offset if you have headers
    >
      <ScrollView
        contentContainerStyle={styles.scrollContainer}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
          <View style={styles.pageContainer}>
          <TouchableOpacity onPress={() => router.back()} hitSlop={{ top: 0, bottom: 5, left: 5, right: 5 }}>
            <Ionicons name="chevron-back" size={30} color="#46334F" />
          </TouchableOpacity>
          <View style={{ position: "absolute", top: 40, left: 20, zIndex: 10 }}>
        </View>
            <Text style={styles.title}>Create an account</Text>
            <Image source={Logo} style={styles.logo} />
            <View style={styles.inputContainer}>
                <Text style={{     
                  fontSize: 16, 
                  fontWeight: "bold", 
                  fontFamily: "Nunito", 
                  color: "#46334F", 
                }}>Birthday</Text>
                      {ageStatus != "" && (
                        <Text style={{color: "red"}}>
                          {ageStatus}
                        </Text>
                      )}

              <LabelTextInput
                required={true}
                placeholder="mm/dd/yyyy"
                value={formData.birthdayFormatted}
                onChangeText={(text) => {
                  const formatted = formatBirthdayInput(text);
                  updateField("birthdayFormatted", formatted); // Always update displayed value
                
                  // Check if formatted input length looks like a full date (e.g., 8 digits + 2 slashes = 10 chars)
                  if (formatted.length === 10) {
                    const age = calculateAgeFromBirthday(formatted);
                    if (age !== null && age >= 18 && age <= 120) {
                      updateField("age", age);
                      setAgeStatus("");
                    } else {
                      updateField("age", null);
                      setAgeStatus("Invalid birthday");
                    }
                  } else {
                    // Input incomplete, clear age & error so user can continue typing freely
                    updateField("age", null);
                    setAgeStatus("");
                  }
                }}
                keyboardType="numeric"
                formatter={formatBirthdayInput}
              />


              <LabelTextInput
              required={true}
                placeholder="First Name"
                onChangeText={(text) => updateField("first_name", text)}
              />
              <LabelTextInput
              required={true}
                placeholder="Last Name"
                onChangeText={(text) => updateField("last_name", text)}
              />
              <LabelTextInput
              required={true}
                placeholder="Email"
                onChangeText={(text) => updateField("email", text)}
                error={!!errors.email}
              />
              {errors.email && <Text style={styles.error}>{errors.email}</Text>}
              <LabelTextInput
              required={true}
                placeholder="Username"
                onChangeText={(text) => updateField("username", text)}
                error={!!errors.username}
              />
              {errors.username && (
                <Text style={styles.error}>{errors.username}</Text>
              )}
              <LabelTextInput
                required={true}
                placeholder="Password"
                secureTextEntry
                onChangeText={(text) => updateField("password", text)}
                error={!!errors.password}
              />
              <DescriptionText type="subtitle">Password must be 8 - 20 characacters with at least 1 uppercase, 1 lowercase, 1 number, and 1 symbol</DescriptionText>
              {errors.password && (
                <Text style={styles.error}>{errors.password}</Text>
              )}
            </View>
            <PrimaryButton title="Create account" onPress={handleNext} />
          </View>
        </ScrollView>
        </KeyboardAvoidingView>
        </ImageBackground>
  );
};

const { width, height } = Dimensions.get("window");

const styles = StyleSheet.create({
  background: {
    width,
    height,
    flex: 1,
  },
  scrollContainer: {
    flexGrow: 1,
  },
  pageContainer: {
    flex: 1,
    justifyContent: "space-between",
    justifyContent: "flex-end",
    paddingLeft: 20,
    paddingRight: 20,
    paddingBottom: 60,
    paddingTop: 30,
    marginTop: 50
  },
  title: {
    color: "#231927",
    fontFamily: "Nunito",
    fontSize: 25,
    fontWeight: "700",
    textAlign: "center",
  },
  inputContainer: {
    gap: 10,
  },
  error: {
    color: "red",
    marginTop: -10,
    marginBottom: 10,
  },
  logo: {
    width: 200,
    height: 200,
    marginBottom: 20,
    marginTop: 20,
    alignSelf: "center",
  },
  birthdayRow: {
    flexDirection: "row",        // Align items horizontally in a row
    justifyContent: "space-between", // Space out the dropdowns evenly
    gap: 5,
  },
});

export default Signup;
