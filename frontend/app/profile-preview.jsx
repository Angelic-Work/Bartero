import React, { useState, useEffect } from "react";
import useStore from "@/services/userService";
import tradeService from "@/services/tradeService";
import Ionicons from "react-native-vector-icons/Ionicons";
import {
  View,
  Text,
  TouchableOpacity,
  ScrollView,
  StyleSheet,
  Image,
  Modal,
  Linking,
  Alert,
} from "react-native";
import ProfileBioCard from "@/components/ui/Cards/ProfileBioCard";
import ProfileOffersCard from "@/components/ui/Cards/ProfileOffersCard";
import ProfilePreferencesCard from "@/components/ui/Cards/ProfilePreferencesCard";
import ActiveOffersCard from "@/components/ui/Cards/ActiveOffersCard";
import { FontSizes, FontWeights, Spacing, Border } from "@/constants/theme";
import SettingsModal from "@/components/ui/Modals/SettingsModal";
import ProfileImageWithEdit from "@/components/ui/Buttons/EditProfilePic";
import UploadImagePlaceholder from "@/assets/graphics/upload-image-placeholder.png";
import PrimaryButton from "@/components/ui/Buttons/PrimaryButton";
import * as DocumentPicker from "expo-document-picker";
import { useNavigation, useRoute } from '@react-navigation/native';
import { useFocusEffect } from "@react-navigation/native";
import { useCallback } from 'react';

export default function ProfilePreviewScreen() {
  const navigation = useNavigation();
  const route = useRoute();
  const { user } = route.params || {};

  const [settingsVisible, setSettingsVisible] = useState(false);
  const [resumeModalVisible, setResumeModalVisible] = useState(false);

  const fetchUserById = useStore((state) => state.fetchUserById);
  const username = user.username;
  const resetError = useStore((state) => state.resetError);
  const fetchUserActiveOffers = tradeService.getState().fetchUserActiveOffers;
  const active_offers = tradeService((state) => state.active_offers);

  const [offers, setOffers] = useState(user?.offers || []);
  const [preferences, setPreferences] = useState(user?.preferences || []);
  const [desc, setDesc] = useState(user?.bio.desc || "");
  const [imageUri, setImageUri] = useState(user?.profile_pic);
  const [resume, setResume] = useState(user?.bio.res_url);
  const updateUser = useStore((state) => state.updateUser);
  const [vacation, setVacation] = useState(user?.vacation || false);

  useFocusEffect(
    useCallback(() => {
      const refresh = async () => {
        await fetchUserActiveOffers(username);
      };
      refresh();
    }, [username])
  );

  useEffect(() => {
    if (resume) {
      setResume(resume);
    }
  }, [resume]);

  useEffect(() => {
    setVacation(user?.vacation || false);
  }, [user?.vacation]);

  useEffect(() => {
    if (user && user.offers) setOffers(user.offers);
  }, [user?.offers]);

  useEffect(() => {
    if (user && user.bio.res_url) setResume(user.bio.res_url);
  }, [user?.bio]);

  useEffect(() => {
    if (user?.profile_pic) setImageUri(user.profile_pic);
  }, [user?.profile_pic]);

  useEffect(() => {
    if (user?.bio?.desc) setDesc(user.bio.desc);
  }, [user?.bio?.desc]);

  useEffect(() => {
    if (user?.preferences) setPreferences(user.preferences);
  }, [user?.preferences]);

  useEffect(() => {
    const fetchUser = async () => {
      try {
        await fetchUserActiveOffers(username);
      } catch (error) {
        console.error(error);
        resetError(error);
      }
    };
    fetchUser();
  }, [username]);

  const StarRating = ({ rating }) => {
    const totalStars = 5;
    const roundedRating = Math.round(rating);

    return (
      <View style={styles.starContainer}>
        {[...Array(totalStars)].map((_, index) => (
          <Image
            key={index}
            source={
              index < roundedRating
                ? require("@/assets/graphics/dark-star.png")
                : require("@/assets/graphics/light-star.png")
            }
            style={styles.starImage}
          />
        ))}
      </View>
    );
  };

  const handleResumeOpen = () => {
    if (resume) {
      Linking.openURL(resume);
    }
  };

  return (
    <ScrollView style={styles.container}>
        <TouchableOpacity
            style={styles.backButton}
            onPress={() => navigation.goBack()}
            >
            <Ionicons name="chevron-back" size={28} color="#000" />
        </TouchableOpacity>
      <View style={styles.profileHeader}>
        <View style={styles.imageWrapper}>
            <Image
                source={imageUri ? { uri: imageUri } : UploadImagePlaceholder}
                style={styles.profileImage}
                resizeMode="cover"
            />
        </View>

        <View style={styles.nameAndResume}>
          {user?.first_name && (
            <View style={styles.nameContainer}>
              <Text style={styles.nameText}>
                {user.first_name} {user.last_name}
              </Text>
              {user && (
                <TouchableOpacity
                  onPress={() => setResumeModalVisible(true)}
                  style={styles.resumeLink}
                >
                  <Ionicons
                    name="document-text-outline"
                    size={24}
                    color="#000"
                    style={styles.resumeIcon}
                  />
                </TouchableOpacity>
              )}
            </View>
          )}
          {user && <StarRating rating={user.rating} />}
        </View>
      </View>

      {vacation && 
      <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', marginBottom: 10, marginTop: 10}}>
        <View style={{ flexDirection: 'row', alignItems: 'center' }}>
          <Ionicons name="moon" size={20} color="#be8af2" style={{ marginRight: 8 }} />
          <Text>Vacation mode on.</Text>
        </View>
      </View>
      }

      {user && (
        <ProfileBioCard
          user={user}
          desc={desc}
          style={styles.formElement}
          onDescChange={setDesc}
          editable={false}
        />
      )}
      {user && (
        <ProfileOffersCard
          offers={offers}
          onOffersChange={setOffers}
          style={styles.formElement}
          editable={false}
        />
      )}
      {user && user.preferences && (
        <ProfilePreferencesCard
          preferences={preferences}
          onPreferencesChange={setPreferences}
          style={styles.formElement}
          editable={false}
        />
      )}
      {user && (
        <ActiveOffersCard
          style={{ height: "auto" }}
          offers={
            active_offers && active_offers.length > 0
              ? active_offers.filter((offer) => !offer.is_donation)
              : []
          }
          donation={false}
          editable={false}
          partner={user}
        />
      )}
      {user && (
        <ActiveOffersCard
          style={{ height: "auto" }}
          offers={
            active_offers && active_offers.length > 0
              ? active_offers.filter((offer) => offer.is_donation)
              : []
          }
          donation={true}
          editable={false}
          partner={user}
        />
      )}
      <SettingsModal
        visible={settingsVisible}
        onClose={async () => {
          setSettingsVisible(false);
        }}
        categories={[]}
        selected={[]}
        onSelect={() => {}}
      />

      {/* Resume Modal */}
      <Modal
        visible={resumeModalVisible}
        transparent={true}
        animationType="slide"
        onRequestClose={() => setResumeModalVisible(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.resumeModal}>
            <TouchableOpacity
              style={styles.closeButton}
              onPress={() => setResumeModalVisible(false)}
            >
              <Text style={styles.closeButtonText}>×</Text>
            </TouchableOpacity>

            <View style={styles.input}>
              <View style={styles.textRow}>
                {resume ? (
                  <TouchableOpacity onPress={handleResumeOpen}>
                    <Text style={styles.linkText}>View Current Resume</Text>
                  </TouchableOpacity>
                ) : (
                  <Text style={[styles.inputText, styles.placeholder]}>
                    No resume uploaded
                  </Text>
                )}
              </View>
            </View>
          </View>
        </View>
      </Modal>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    padding: 20,
    backgroundColor: "#fff",
    width: "100%",
  },
  settingsIcon: {
    width: 24,
    height: 24,
    resizeMode: "contain",
    position: "absolute",
    right: 0,
    top: 30,
  },
  profileHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "flex-start",
    width: "100%",
    marginTop: 20,
    paddingHorizontal: -10,
    gap: 10,
    marginBottom: 20,
  },
  imageWrapper: {
    marginBottom: 0,
    flexShrink: 0,
  },
  nameAndResume: {
    flex: 1,
    flexDirection: "column",
    alignItems: "flex-start",
    justifyContent: "center",
    marginLeft: 0,
    gap: 10,
  },
  nameContainer: {
    flexDirection: "row",
    alignItems: "flex-start",
    justifyContent: "flex-start",
    alignSelf: "flex-start",
    width: "100%",
    marginBottom: 0,
    flexWrap: "wrap",
    gap: 4,
    flex: 0,
  },
  profileImage: {
    width: 100,
    height: 100,
    borderRadius: 50,
  },
  nameText: {
    fontFamily: "Nunito-Medium",
    fontSize: FontSizes.large,
    fontWeight: FontWeights.medium,
    flex: 0,
    flexShrink: 1,
    minWidth: 0,
    maxWidth: "100%",
  },
  resumeLink: {
    padding: 2,
    marginLeft: 0,
    flexShrink: 0,
  },
  resumeIcon: {
    width: 24,
    height: 24,
    resizeMode: "contain",
  },
  starContainer: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 0,
  },
  starImage: {
    width: 20,
    height: 20,
    marginRight: 2,
  },
  formElement: {
    marginBottom: 16,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.5)",
    justifyContent: "center",
    alignItems: "center",
  },
  resumeModal: {
    backgroundColor: "#fff",
    padding: 24,
    borderRadius: 12,
    width: "80%",
    alignItems: "center",
  },
  closeButton: {
    position: "absolute",
    top: 10,
    right: 10,
    zIndex: 1,
  },
  closeButtonText: {
    fontSize: 24,
    fontWeight: "bold",
    color: "#333",
  },
  input: {
    width: 250,
    paddingHorizontal: 10,
    paddingVertical: 5,
  },
  textRow: {
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
  },
  textWrapper: {
    flex: 1,
    alignItems: "center",
  },
  inputText: {
    fontSize: 18,
    color: "#333",
    textAlign: "center",
  },
  placeholder: {
    color: "#999",
  },
  linkText: {
    marginTop: 30,
    color: "#007AFF",
    fontSize: 18,
    fontWeight: "600",
    marginBottom: 16,
    textDecorationLine: "underline",
  },
  backButton: {
    top: 0,
    left: 0,
    zIndex: 10,
    marginTop: 50,
  },
});
