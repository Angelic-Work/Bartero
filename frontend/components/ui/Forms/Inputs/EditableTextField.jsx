import React, { useState, useEffect } from "react";
import { View, Text, TextInput, Pressable, StyleSheet, Image } from "react-native";
import { Ionicons } from "@expo/vector-icons"; // Icons
import editPencil from "@/assets/graphics/edit-pencil.png";
import useStore from "@/services/userService";
import { Colors } from "@/constants/colors";


const EditableTextField = ({ 
  value, 
  onChange, 
  placeholder = "", 
  containerStyle = {}, 
  textStyle = {}, 
  inputStyle = {}, 
  fontSize = 16,
  fieldkey
}) => {
  const [isEditing, setIsEditing] = useState(false);
  const [text, setText] = useState(value || "");
  const updateUser = useStore((state) => state.updateUser);

  useEffect(() => {
    setText(value || "");
  }, [value]);


  const handleDone = () => {
    const updates = {
      [fieldkey]: text,
    };
    onChange(text)
    updateUser(updates);
    setIsEditing(false);
  };

  const handleCancel = () => {
    setIsEditing(false);
  };

  return (
    <View style={[styles.container, containerStyle]}>
      {isEditing ? (
        <>
          <TextInput
            value={text}
            onChangeText={setText}
            autoFocus
            placeholder={placeholder}
            style={[styles.input, { fontSize }, inputStyle]}
          />
          <View style={styles.iconGroup}>
            <Pressable onPress={handleDone} style={styles.iconButton}>
              <Ionicons name="checkmark" size={24} color="green" />
            </Pressable>
            <Pressable onPress={handleCancel} style={styles.iconButton}>
              <Ionicons name="close" size={24} color="red" />
            </Pressable>
          </View>
        </>
      ) : (
        <>
          <Text style={[styles.text, { fontSize }, textStyle]}>
            {value || placeholder}
          </Text>
          <Pressable onPress={() => setIsEditing(true)} style={styles.iconButton}>
            <Ionicons name="create" size={20} color="#000" style={styles.searchIcon} />
          </Pressable>
        </>
      )}
    </View>
  );
};

export default EditableTextField;

const styles = StyleSheet.create({
  container: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    borderBottomWidth: 1,
    borderBottomColor: "#ccc",
    paddingVertical: 10,
    paddingHorizontal: 5,
    minWidth: 300,
    borderColor: Colors.light.gray,
  },
  text: {
    flex: 1,
    fontFamily: "Nunito",
    paddingRight: 10,
  },
  input: {
    flex: 1,
    fontFamily: "Nunito",
    padding: 5
  },
  iconGroup: {
    flexDirection: "row",
    alignItems: "center",
  },
  iconButton: {
    paddingHorizontal: 5,
  },
});
