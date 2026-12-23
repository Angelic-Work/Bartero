import { Text, View, ScrollView, Image, TouchableOpacity } from "react-native";
import { Colors } from "@/constants/colors";
import { FontSizes, FontWeights, Spacing, Border } from "@/constants/theme";
import { Card } from "@rneui/themed";
import React, { useState, useEffect } from "react";
import DescModal from "../Modals/DescModal";
import useStore from "@/services/userService";
import Ionicons from "react-native-vector-icons/Ionicons";


export default function ProfileBioCard({ user, desc, onDescChange, editable=true }) {

  const [isModalVisible, setModalVisible] = useState(false);
  const updateUser = useStore((state) => state.updateUser);

  const handleDone = (newDesc) => {
    const updates = {
      bio: {
        ...user.bio,
        desc: newDesc,
      }, 
    };
    updateUser(updates);
    onDescChange?.(newDesc);  
    setModalVisible(false);
  };
  
  return (
    <ScrollView>
      <View style={styles.cardContainer}>
        {editable && 
      <TouchableOpacity
        onPress={() => setModalVisible(true)}
        activeOpacity={0.8}
        style={styles.touchableIcon}
      >
        <Ionicons name="create"
                        size={24}
                        color="#000"
                        style={styles.editIcon}
        />

    
        
      </TouchableOpacity>
}
        <Card.Title style={styles.cardTitle}>A little bit about me</Card.Title>
        <View style={{ position: "relative", alignItems: "left" }}>
          {desc ? (
            <Text style={styles.cardText}>{desc}</Text>
          ) : (
            <Text style={styles.cardText}>Add a little bit about yourself so users can get to know you better!</Text>
          )}
        </View>
      </View>
      <DescModal
        visible={isModalVisible}
        description={desc}
        onDescChange={onDescChange}
        onDone={handleDone}
        onClose={() => setModalVisible(false)}
      />
    </ScrollView>
  );
}

const styles = {
  cardContainer: {
    width: "100%",
    height: "auto",
    minHeight: 120,
    backgroundColor: "transparent",
    padding: Spacing.medium,
    shadowOpacity: 0.1,
    shadowRadius: 3,
    shadowOffset: { width: 0, height: 2 },
    elevation: 2,
    borderColor: Colors.light.gray,
    borderWidth: 1,
    borderRadius: Border.regular,
    marginBottom: Spacing.medium,
  },
  editIcon: {
      width: 24,
      height: 24,
      resizeMode: "contain",
    },

  cardText: {
    fontFamily: "Nunito-Regular",
    alignItems: "flex-start",
    marginTop: Spacing.xsmall,
    color: Colors.light.darkPurple,
    fontWeight: FontWeights.medium,
  },
  cardTitle: {
    fontFamily: "Nunito-Bold",
    fontSize: FontSizes.large,
    fontWeight: FontWeights.bold,
    letterSpacing: -0.5,
    color: Colors.light.darkPurple,
    marginBottom: Spacing.xsmall,
    textAlign: "left",
  },
  cardIcon: {
    width: 12,
    height: 12,
    position: "absolute",
    top: 10,
    right: 10,
  },
  touchableIcon: {
    width: 20,
    height: 20,
    position: "absolute",
    top: 10,
    right: 10,
    zIndex: 10
  },
};
