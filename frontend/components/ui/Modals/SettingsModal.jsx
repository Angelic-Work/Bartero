import {
  TextInput,
  Pressable,
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Modal,
  Switch,
  Alert,
  Image,
  ScrollView,
  KeyboardAvoidingView, 
  Platform, 
  TouchableWithoutFeedback,
  Keyboard
} from "react-native";
import EditableTextField from "../Forms/Inputs/EditableTextField.jsx";
import { DescriptionText } from "@/components/DescriptionText";
import React, { useState, useEffect } from "react";
import editPencil from "@/assets/graphics/edit-pencil.png";
import { Ionicons } from "@expo/vector-icons";
import { useAuth } from "../../../hooks/useAuth.ts";
import LabelTextInput from "../Forms/Inputs/LabelTextInput.jsx";
import PrimaryButton from "../Buttons/PrimaryButton.jsx";
import SecondaryButton from "../Buttons/SecondaryButton.jsx";
import AsyncStorage from "@react-native-async-storage/async-storage";
import useStore from "@/services/userService.js";
import EditAddressModal from "./EditAddressModal.jsx";
import tradeService from "@/services/tradeService";
import transactionService from "@/services/transactionService.js";
import socketService from "@/services/socketService";
import chatService from "@/services/chatService";

const SettingsModal = ({
  visible,
  onClose,
  categories,
  selected,
  onSelect,
}) => {
  const { logout } = useAuth();
  const [passwordModalVisible, setPasswordModalVisible] = useState(false);
  const [logoutModalVisible, setLogoutModalVisible] = useState(false);
  const [addressModalVisible, setAddressModalVisible] = useState(false);
  const [password, setPassword] = useState("");
  const deleteUser = useStore((state) => state.deleteUser);
  const user = useStore((state) => state.user);
  const [email, setEmail] = useState(user?.email || "");
  const [first_name, setFirstName] = useState(user?.first_name || "");
  const [last_name, setLastName] = useState(user?.last_name || "");
  const updateUser = useStore((state) => state.updateUser);
  const [addressInfo, setAddressInfo] = useState({});
  const [lat, setLat] = useState(user?.latitude);
  const [long, setLong] = useState(user?.longitude);
  const [area_type, setAreaType] = useState(user?.area_type);
  const GOOGLE_API_KEY = "AIzaSyBJjOM24azJzgaznQ_W0roEbyqFt796ZMo";
  const [vacation, setVacation] = useState(user?.vacation || false);
  const editAll = tradeService((state) => state.editAll);
  const vacationAllowed = transactionService((state) => state.vacation);
  const sendMessage = chatService((state) => state.sendMessage);
  const deleteTransaction = transactionService((state) => state.deleteTransaction);

  const toggleVacation = async (value) => {
    if(value){
      const response = await vacationAllowed(); 
      console.log(response);
      if (response.allowed){ 
        setVacation(value);
        await editAll({vacation: true});
        await updateUser({vacation: true});
        const transactions = response.transactions;
        for (const tx of transactions) {
          console.log(tx._id)
          await deleteTransaction(tx._id);
          const storedUsername = await AsyncStorage.getItem("username");
          const partner = storedUsername === tx.user_A ? tx.user_B : tx.user_A;
          console.log(storedUsername, partner);
          const response = await sendMessage(
            storedUsername,
            partner,
            `${storedUsername} has gone on vacation and canceled their transactions`
          );
          socketService.initialize(storedUsername);
          const convoId = [storedUsername, partner].sort().join('_');
          socketService.joinRoom(convoId);
          socketService.emit("message", {
            room: convoId,
            sender: storedUsername,
            message: `${storedUsername} has gone on vacation and canceled their transactions`,
          });
        }
      } else {
        Alert.alert("You have trades in progress! You must complete them before entering vacation mode.");
      }
    } else {
      setVacation(value);
      await updateUser({vacation: false});
      await editAll({vacation: false});
    }
  };

  const convertCoords = async (latitude, longitude) => {
    const response = await fetch(
      `https://maps.googleapis.com/maps/api/geocode/json?latlng=${latitude},${longitude}&key=${GOOGLE_API_KEY}`
    );

    const data = await response.json();
    let number = "";
    let street = "";
    let add = "";
    let city = "";
    let state = "";
    let zip = "";
    if (data.status === 'OK') {

      const addressComponents = data.results[0].address_components || [];

      addressComponents.forEach(component => {
        if (component.types.includes("street_number")) {
          number = component.long_name;
        } else if (component.types.includes("route")) {
          street = component.long_name;
        } else if (component.types.includes("neighborhood") || component.types.includes("locality")) {
          city = component.long_name;
        } else if (component.types.includes("administrative_area_level_1")) {
          state = component.short_name;
        } else if (component.types.includes("postal_code")) {
          zip = component.long_name;
        }
      });
      add = `${number} ${street}`;
      setAddressInfo({ add, city, state, zip, area_type: area_type });
    }
  }

  useEffect(() => {
    if (user?.area_type) {
      setAreaType(user.area_type);
    }
  }, [user?.area_type]);

  useEffect(() => {
    if (user?.latitude && user?.longitude) {
      setLat(user.latitude);
      setLong(user.longitude);
    }
  }, [user?.latitude, user?.longitude]);
  
  useEffect(() => {
    if (visible && lat && long) {
      convertCoords(lat, long);
    }
  }, [visible, lat, long]);

  const updateCoordinates = (newLat, newLong) => {
    setLat(newLat);
    setLong(newLong);
  };

  useEffect(() => {
    if (user?.email) setEmail(user.email);
    if (user?.first_name) setFirstName(user.first_name);
    if (user?.last_name) setLastName(user.last_name);
  }, [user]);

  const handleLogout = () => setLogoutModalVisible(true);
  const confirmLogout = async () => {
    logout();
    setLogoutModalVisible(false);
  };

  const handlePasswordConfirm = async () => {
    try {
      const token = await AsyncStorage.getItem("authToken");
      if (!token) throw new Error("No access token found");

      const res = await fetch(
        `https://www.project-bartero.com//users/check_password?password=${password}`,
        {
          method: "POST",
          headers: { Authorization: `Bearer ${token}` },
        }
      );

      const data = await res.json();
      if (res.ok && data.valid) {
        setPasswordModalVisible(false);
        await deleteUser(logout);
        onClose();
      } else {
      }
    } catch (err) {
    }
  };

  return (
    <Modal animationType="slide" transparent visible={visible} onRequestClose={onClose}>
      <View style={styles.modalBackdrop}>
        <View style={styles.modalContainer}>
          <TouchableOpacity style={styles.closeButton} onPress={ () => { onClose(); }}>
            <Ionicons name="chevron-back" size={24} color="black" />
          </TouchableOpacity>

          <ScrollView contentContainerStyle={styles.modalContent}>
            <DescriptionText type="title">Address</DescriptionText>
            <View style={styles.locationCard}>
              <Pressable onPress={() => setAddressModalVisible(true)} style={styles.editIconButton}>
              <Ionicons name="create" size={20} color="#000" style={styles.searchIcon} />
              </Pressable>

              <Text style={styles.locationText}>{addressInfo.add}</Text>
              <Text style={styles.locationText}>
                {addressInfo.city} {addressInfo.state} {addressInfo.zip}
              </Text>
              <Text style={styles.locationText}>Area Type: {area_type}</Text>
            </View>

            <DescriptionText type="title">Email</DescriptionText>
            <EditableTextField value={email} onChange={setEmail} fieldkey="email" />

            <DescriptionText type="title">First name</DescriptionText>
            <EditableTextField value={first_name} onChange={setFirstName} fieldkey={"first_name"} />

            <DescriptionText type="title">Last name</DescriptionText>
            <EditableTextField value={last_name} onChange={setLastName} fieldkey={"last_name"} />

            <View style={styles.buttonsContainer}>


            <View style={styles.container}>
            <Text style={styles.modalOption}>
              Vacation Mode:{' '}
              <Text style={{ color: vacation ? 'black' : '#888' }}>
                {vacation ? 'On' : 'Off'}
              </Text>
            </Text>
              <View style={styles.switchContainer}>
                <Switch
                  value={vacation}
                  onValueChange={toggleVacation}
                  thumbColor={vacation ? 'black' : '#A9A9A9'}
                  trackColor={{ false: '#ddd', true: '#e6d4f9' }}
                />
              </View>
            </View>


              <Pressable onPress={handleLogout} style={({ pressed }) => ({ opacity: pressed ? 0.5 : 1, alignSelf: "flex-start" })}>
                <Text style={styles.modalOption}>Logout</Text>
              </Pressable>

              <Pressable onPress={() => setPasswordModalVisible(true)} style={({ pressed }) => ({ opacity: pressed ? 0.5 : 1, alignSelf: "flex-start" })}>
              <Text style={[styles.modalOption, { color: "red" }]}>Delete Account</Text>
            </Pressable>
            </View>
          </ScrollView>
        </View>
      </View>

      {/* Logout Confirmation */}
      <Modal animationType="fade" visible={logoutModalVisible} onRequestClose={() => setLogoutModalVisible(false)}>
        <View style={styles.modalBackdrop}>
          <View style={styles.passwordModalContainer}>
            <TouchableOpacity style={styles.closeButtonTopRight} onPress={() => setLogoutModalVisible(false)}>
              <Ionicons name="close" size={24} color="black" />
            </TouchableOpacity>
            <Text style={styles.areYouSureLogout}>Are you sure you want to log out?</Text>
            <View style={{ flexDirection: "row", gap: 10, marginTop: 20 }}>
              <SecondaryButton title="Logout" style={{ width: "40%" }} onPress={confirmLogout} />
              <PrimaryButton title="Cancel" style={{ width: "40%" }} onPress={() => setLogoutModalVisible(false)} />
            </View>
          </View>
        </View>
      </Modal>

      {/* Password Confirmation Modal */}
      <Modal
  animationType="fade"
  visible={passwordModalVisible}
  onRequestClose={() => setPasswordModalVisible(false)}
>
  <KeyboardAvoidingView
    behavior={Platform.OS === "ios" ? "padding" : "height"}
    style={{ flex: 1 }}
    keyboardVerticalOffset={0} 
  >
    <TouchableWithoutFeedback onPress={Keyboard.dismiss}>
      <View style={styles.modalBackdrop}>
      <View style={[styles.passwordModalContainer, { padding: 20 }]}>
          <ScrollView
            contentContainerStyle={styles.passwordModalContent}
            showsVerticalScrollIndicator={false}
            keyboardShouldPersistTaps="handled"
          >
            <TouchableOpacity
              style={styles.closeButtonTopRight}
              onPress={() => setPasswordModalVisible(false)}
            >
              <Ionicons name="close" size={24} color="black" />
            </TouchableOpacity>
            <Text style={styles.deleteAccount}>Delete Account</Text>
            <Text style={styles.areYouSureDelete}>
              Are you sure you want to delete your account? Enter your password to confirm.
            </Text>
            <Text style={styles.passwordPrompt}>
              Your account will be deleted and cannot be recovered. We’ll be sad to see you go 😢
            </Text>
            <Image
              source={require("@/assets/graphics/sad-logo.png")}
              style={styles.sadLogo}
            />
            <LabelTextInput
              secureTextEntry
              placeholder="Password"
              value={password}
              style={{ width: "90%" }}
              onChangeText={setPassword}
            />
            <SecondaryButton
              title="Confirm"
              style={{ width: "90%", marginTop: 10 }}
              onPress={handlePasswordConfirm}
            />
            <PrimaryButton
              title="Go Back"
              style={{ width: "90%" }}
              onPress={() => setPasswordModalVisible(false)}
            />
          </ScrollView>
        </View>
      </View>
    </TouchableWithoutFeedback>
  </KeyboardAvoidingView>
</Modal>


      <EditAddressModal
        visible={addressModalVisible}
        onClose={() => setAddressModalVisible(false)}
        data={addressInfo}
        lat={lat}
        long={long}
        updateCoords={updateCoordinates}
        updateType={setAreaType}
      />

    </Modal>
  );
};

export default SettingsModal;

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
  },
  modalOption: {
    fontSize: 16,
  },
  switchContainer: {
    marginLeft: 12, // adds spacing between text and switch
    marginTop: -15,
  },
  modalBackdrop: {
    flex: 1,
    backgroundColor: "rgba(128,128,128,1)",
    justifyContent: "center",
    alignItems: "center",
  },
  modalContainer: {
    backgroundColor: "white",
    width: "100%", // Full screen width
    height: "100%", // Full screen height
    padding: 24,
    borderRadius: 0, // Remove border-radius to make it fully cover
    alignSelf: "center",
  },
  modalOption: {
    fontSize: 18,
    fontWeight: "bold",
    marginBottom: 16,
    color: "#000",
  },
  closeButton: {
    position: "absolute",
    top: 60,
    left: 20,
    zIndex: 999
  },
  modalContent: {
    paddingTop: 80,
    paddingBottom: 40,
  },
  passwordModalContainer: {
    flex: 1,
    backgroundColor: "white",
    justifyContent: "center",
    alignItems: "center",
    width: "100%",         // Take full width of screen
    paddingHorizontal: 0,  // No horizontal padding
    paddingVertical: 20,   // Optional vertical padding for spacing
    // If you want content to not stretch fully horizontally, you can add inner padding to inner elements instead
  },
  closeButtonTopRight: {
    position: "absolute",
    top: 60,
    right: 10,
  },
  areYouSureLogout: {
    fontSize: 18,
    fontWeight: "700",
    textAlign: "center",
    color: "#000",
    marginBottom: 10,
  },
  deleteAccount: {
    fontSize: 22,
    fontWeight: "600",
    color: "#000",
    marginBottom: 10,
  },
  areYouSureDelete: {
    fontSize: 16,
    fontWeight: "500",
    textAlign: "center",
    color: "#000",
    marginBottom: 10,
    padding: 10
  },
  passwordPrompt: {
    fontSize: 14,
    textAlign: "center",
    marginBottom: 10,
    color: "#000",
    padding: 10
  },
  sadLogo: {
    width: 150,
    height: 150,
    resizeMode: "contain",
    marginVertical: 10,
  },
  passwordModalContent: {
    flexGrow: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  locationCard: {
    padding: 16,
    position: "relative", 
  },
  buttonsContainer: {
    flexDirection: "column",
    justifyContent: "space-between",
    width: "100%",
    marginTop: 48,
  },
  editIconButton: {
    position: "absolute",
    top: 10,
    right: 10,
    padding: 4,
    zIndex: 1,
  },
});
