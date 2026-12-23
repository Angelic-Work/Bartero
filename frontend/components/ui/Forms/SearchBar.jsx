import React, { useState } from "react";
import { View, TextInput, TouchableOpacity, StyleSheet } from "react-native";
import DropDownPicker from "react-native-dropdown-picker";
import Ionicons from "react-native-vector-icons/Ionicons";
import { Colors } from "@/constants/colors";
import { FontSizes, FontWeights, Spacing, Border } from "@/constants/theme";

const SearchBar = () => {
  const [open, setOpen] = useState(false);
  const [value, setValue] = useState(null);
  const [items, setItems] = useState([
    { label: "5 miles", value: "5 miles" },
    { label: "10 miles", value: "10 miles" },
    { label: "15 miles", value: "15 miles" },
  ]);

  return (
    <View style={styles.searchContainer}>
      {/* Search Icon */}
      <Ionicons name="search" size={20} color="#888" style={styles.icon} />

      {/* Search Input */}
      <TextInput
        style={styles.searchBar}
        placeholder="Search your neighborhood..."
        placeholderTextColor="#888"
      />

      {/* Dropdown (Integrated Inside Search Bar) */}
      <View style={styles.dropdownWrapper}>
        <DropDownPicker
          open={open}
          value={value}
          items={items}
          setOpen={setOpen}
          setValue={setValue}
          setItems={setItems}
          placeholder="1 mi"
          containerStyle={styles.dropdownContainer}
          style={styles.dropdown}
          dropDownContainerStyle={styles.dropdownList}
          modalProps={{ transparent: true }}
        />
      </View>

      {/* Search Button */}
      <TouchableOpacity style={styles.searchButton}>
        <Ionicons name="search" size={20} color="white" />
      </TouchableOpacity>
    </View>
  );
};

const styles = StyleSheet.create({
  searchContainer: {
    flexDirection: "row",
    alignItems: "center",
    borderRadius: Border.search,
    paddingHorizontal: Spacing.medium,
    paddingVertical: Spacing.xsmall,
    borderWidth: 2,
    borderColor: Colors.light.gray,
    backgroundColor: Colors.light.white,
    width: "100%",
  },
  searchBar: {
    flex: 1,
    padding: Spacing.xsmall,
    fontSize: FontSizes.medium,
  },
  icon: {
    marginRight: Spacing.small,
  },
  dropdownWrapper: {
    width: 90, 
  },
  dropdownContainer: {
    width: "100%",
  },
  dropdown: {
    backgroundColor: Colors.light.white,
    borderRadius: Border.search,
    borderWidth: 0, // Remove border for smooth integration
    minHeight: 40, // Match input height
  },
  dropdownList: {
    marginTop: 20,
    backgroundColor: Colors.white,
    borderRadius: 5,
    width: 140,
    height: 130,
    borderColor: "transparent"
  },
  searchButton: {
    backgroundColor: Colors.primary,
    padding: Spacing.small,
    borderRadius: Border.search,
    marginLeft: Spacing.small,
  },
});

export default SearchBar;