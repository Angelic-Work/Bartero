import React, { useState, useEffect } from "react";
import { View, Text, StyleSheet } from "react-native";
import DropDownPicker from "react-native-dropdown-picker";

const LabelDropdown = ({
  label,
  sublabel,
  selectedValue,
  style, 
  onValueChange,
  options = [],
  error = false,
  direction,
  placeholder = "Select an option",
}) => {
  const [open, setOpen] = useState(false);
  const [value, setValue] = useState(selectedValue || null);
  const [items, setItems] = useState(options);

  useEffect(() => {
    setValue(selectedValue || null);
  }, [selectedValue]);
  

  const handleChangeValue = (val) => {
    setValue(val);
    onValueChange(val);
  };

  return (
    <View style={[style]}>
      {label && <Text style={styles.label}>{label}</Text>}
      {sublabel && <Text style={styles.sublabel}>{sublabel}</Text>}
      <DropDownPicker
        open={open}
        value={value}
        items={items}
        setOpen={setOpen}
        setValue={setValue}
        setItems={setItems}
        onChangeValue={handleChangeValue}
        placeholder={placeholder}
        style={[styles.dropdown, error && styles.errorBorder]}
        textStyle={styles.dropdownText}
        placeholderStyle={styles.placeholderText}
        dropDownContainerStyle={styles.dropdownContainer}
        listMode="SCROLLVIEW"
        dropDownDirection={direction}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    zIndex: 999, // important for stacking dropdowns
  },
  label: {
    fontFamily: "Nunito",
    fontSize: 16,
    color: "#000",
    marginBottom: 4,
  },
  sublabel: {
    fontFamily: "Nunito",
    fontSize: 14,
    color: "#828282",
    marginBottom: 8,
  },
  dropdown: {
    backgroundColor: "#FAF7FE",
    borderColor: "#BEB8C1",
    borderWidth: 2,
    borderRadius: 10,
    height: 50,
  },
  dropdownText: {
    fontFamily: "Nunito",
    fontSize: 15,
    color: "#000",
  },
  placeholderText: {
    fontFamily: "Nunito",
    fontSize: 15,
    color: "#A9A9A9",
  },
  dropdownContainer: {
    borderColor: "#BEB8C1",
    borderRadius: 10,
    backgroundColor: "#FFF",
    zIndex: 1000,
  },
  errorBorder: {
    borderColor: "#FF4D4F",
  },
});

export default LabelDropdown;
