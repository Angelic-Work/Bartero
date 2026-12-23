import React, { useState } from "react";
import {
  TextInput,
  Text,
  StyleSheet,
  View,
  TouchableOpacity,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { Colors } from "@/constants/colors";


const LabelTextInput = ({
  label,
  sublabel,
  placeholder,
  maxLength,
  value,
  onChangeText,
  keyboardType = "default",
  formatter,
  inputHeight = 45,
  multiline = false,
  secureTextEntry = false,
  showToggle = false,
  error = false,
  required = false,
  style,
}) => {
  const [showPassword, setShowPassword] = useState(false);

  const toggleVisibility = () => setShowPassword((prev) => !prev);

  const handleChange = (text) => {
    if (formatter) {
      onChangeText(formatter(text));
    } else {
      onChangeText(text);
    }
  };

  return (
    <View style={[styles.container, style, error && styles.errorContainer]}>
      {label && <Text style={styles.label}>{label}</Text>}
      {sublabel && <Text style={styles.sublabel}>{sublabel}</Text>}

      <View style={{ position: "relative" }}>
        <TextInput
          multiline={multiline}
          editable
          maxLength={maxLength}
          onChangeText={handleChange}
          value={value}
          placeholder={placeholder}
          placeholderTextColor="#828282"
          style={[
            styles.textInput,
            {
              textAlignVertical: "top",
              height: inputHeight,
              color: "#000000",
              paddingRight: required ? 25 : 10, // Space for asterisk
            },
          ]}
          secureTextEntry={secureTextEntry && !showPassword}
          scrollEnabled={false}
          keyboardType={keyboardType}
        />

        {required && (
          <Text style={styles.asterisk}>*</Text>
        )}

        {secureTextEntry && showToggle && (
          <TouchableOpacity onPress={toggleVisibility} style={styles.eyeIcon}>
            <Ionicons
              name={showPassword ? "eye-off" : "eye"}
              size={20}
              color="gray"
            />
          </TouchableOpacity>
        )}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  textInput: {
    paddingVertical: 10,
    paddingHorizontal: 10,
  },
  container: {
    borderWidth: 1,
    borderRadius: 10,
    borderColor: Colors.light.gray,
    backgroundColor: "#FAF7FE",
  },
  errorContainer: {
    borderColor: "#FF0000",
  },
  asterisk: {
    position: "absolute",
    right: 10,
    top: "35%",
    transform: [{ translateY: -7 }],
    color: "red",
    fontSize: 16,
    fontWeight: "bold",
  },
  eyeIcon: {
    position: "absolute",
    right: 10,
    top: "50%",
    transform: [{ translateY: -10 }],
  },
});

export default LabelTextInput;
