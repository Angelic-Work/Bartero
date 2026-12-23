import React from "react";
import { View, Text, TouchableOpacity, StyleSheet } from "react-native";

export default function RadioButtonSelect({
  options = [],
  value = null,
  onValueChange = () => {},
  columns = 2,
  containerStyle,
  optionStyle,
  selectedOptionStyle,
  labelStyle,
  radioStyle,
  selectedRadioStyle,
}) {
  const toggleSelect = (val) => {
    const newVal = value === val ? null : val;
    onValueChange(newVal);
  };

  return (
    <View style={[styles.container, containerStyle, { flexWrap: "wrap" }]}>
      {options.map(({ label, value: val }, index) => (
        <TouchableOpacity
          key={val}
          style={[
            styles.option,
            optionStyle,
            { flexBasis: `${100 / columns}%` },
            value === val && [styles.selectedOption, selectedOptionStyle],
            index % columns === 0 ? { paddingRight: 10 } : { paddingLeft: 10 },
          ]}
          onPress={() => toggleSelect(val)}
        >
          <View
            style={[
              styles.radioCircle,
              radioStyle,
              value === val && [styles.selectedRadio, selectedRadioStyle],
            ]}
          />
          <Text style={[styles.label, labelStyle]}>{label}</Text>
        </TouchableOpacity>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: "row",
  },
  option: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 10,
  },
  selectedOption: {
    backgroundColor: "#e6e6e6",
  },
  radioCircle: {
    height: 20,
    width: 20,
    borderRadius: 10,
    borderWidth: 2,
    borderColor: "#444",
    marginRight: 10,
    justifyContent: "center",
    alignItems: "center",
  },
  selectedRadio: {
    backgroundColor: "#444",
  },
  label: {
    fontSize: 16,
  },
});
