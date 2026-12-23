import React from "react";
import { TouchableOpacity, Image } from "react-native";

const IconButton = ({
  onPress,
  imageSource,
  customIcon,
  icon_size = 12,
  size = 40,
  style = {},
  ...props
}) => {
  return (
    <TouchableOpacity
      onPress={onPress}
      activeOpacity={0.8}
      style={[styles.touchableIcon, { width: size, height: size }, style]}
      {...props}
    >
      {customIcon ? (
        customIcon
      ) : (
        <Image
          source={imageSource}
          style={[styles.cardIcon, { width: icon_size, height: icon_size }]}
        />
      )}
    </TouchableOpacity>
  );
};

const styles = {
  touchableIcon: {
    justifyContent: "center",
    alignItems: "center",
    zIndex: 10,
  },
  cardIcon: {
    resizeMode: "contain",
  },
};

export default IconButton;