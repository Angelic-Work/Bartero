import React from "react";
import {
  View,
  Image,
  TouchableOpacity,
  ScrollView,
  StyleSheet,
  Text,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { Colors } from "@/constants/colors";


type ImageItem = { uri: string } | string;

interface MultiImageCarouselProps {
  images: ImageItem[];
  onAddImage: (index: number) => void;
  onRemoveImage: (index: number) => void;
}

const MAX_IMAGES = 5;

const MultiImageCarousel: React.FC<MultiImageCarouselProps> = ({
  images,
  onAddImage,
  onRemoveImage,
}) => {
  return (
    <ScrollView horizontal showsHorizontalScrollIndicator={false}>
      {Array.from({ length: MAX_IMAGES }).map((_, index) => {
        const img = images[index];
        const uri = typeof img === "string" ? img : img?.uri;

        return (
          <View key={index} style={styles.imageWrapper}>
            {uri ? (
              <>
                <Image source={{ uri }} style={styles.image} />
                <TouchableOpacity
                  style={styles.removeIcon}
                  onPress={() => onRemoveImage(index)}
                >
                  <Ionicons name="close-circle" size={20} color="red" />
                </TouchableOpacity>
              </>
            ) : (
              <TouchableOpacity
                style={styles.addImageWrapper}
                onPress={() => onAddImage(index)}
              >
                <Ionicons name="add-circle-outline" size={40} color="gray" />
                <Text style={styles.addText}>Add image</Text>
              </TouchableOpacity>
            )}
          </View>
        );
      })}
    </ScrollView>
  );
};
const styles = StyleSheet.create({
  imageWrapper: {
    marginRight: 10,
    position: "relative",
  },
  image: {
    width: 150,
    height:  150,
    borderRadius: 10,
  },
  removeIcon: {
    position: "absolute",
    top: -5,
    right: -5,
    backgroundColor: "#fff",
    borderRadius: 10,
  },
  addImageWrapper: {
    width: 150,
    height: 150,
    backgroundColor: "#FAF7FE",
    borderRadius: 10,
    borderWidth: 1,
    borderColor: Colors.light.gray,
    justifyContent: "center",
    alignItems: "center",
  },
  addText: {
    fontSize: 12,
    color: "gray",
    marginTop: 4,
  },
});

export default MultiImageCarousel;
