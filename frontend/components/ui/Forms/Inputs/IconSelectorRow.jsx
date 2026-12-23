import React from "react";
import {
  View,
  Text,
  Image,
  TouchableOpacity,
  StyleSheet,
} from "react-native";
import { DescriptionText } from "@/components/DescriptionText";

const IconSelectorRow = ({ title, options, selected, setSelected }) => {
  return (
    <>
      <DescriptionText type="title">{title}</DescriptionText>
      <View
        style={[
            styles.iconRow,
            options.length === 2 && { justifyContent: "center", gap: 50 },
        ]}
        >
        {options.map(({ label, image }) => (
          <TouchableOpacity
            key={label}
            onPress={() => setSelected(label)}
            style={{ alignItems: "center" }}
          >
            <Image
              source={image}
              style={{
                width: 60,
                height: 60,
                tintColor: selected === label ? "#46334F" : "#A9A9A9",
              }}
            />
            <Text style={{ marginTop: 5 }}>
              {label.charAt(0).toUpperCase() + label.slice(1)}
            </Text>
          </TouchableOpacity>
        ))}
      </View>
    </>
  );
};

const styles = StyleSheet.create({
  iconRow: {
    flexDirection: "row",
    justifyContent: "space-around",
    marginTop: 20,
  },
});

export default IconSelectorRow;
