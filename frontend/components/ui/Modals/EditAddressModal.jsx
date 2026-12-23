import React, { useState, useEffect, lazy } from "react";
import {
  Modal,
  View,
  Text,
  StyleSheet,
  Pressable,
  TouchableOpacity
} from "react-native";
import LabelTextInput from "../Forms/Inputs/LabelTextInput";
import { states } from "@/utils/states";
import LabelDropdown from "../Forms/Dropdown";
import useStore from "@/services/userService";
import PrimaryButton from "../Buttons/PrimaryButton";
import * as Location from "expo-location";
import RadioButtonSelect from "@/components/ui/Buttons/RadioButtonSelect";

const EditAddressModal = ({ visible, onClose, data, updateCoords, updateType }) => {
  const user = useStore((state) => state.user);
  const updateUser = useStore((state) => state.updateUser);

  const [street, setStreet] = useState(data.add);
  const [city, setCity] = useState(data.city);
  const [state, setState] = useState(data.state);
  const [zip, setZip] = useState(data.zip);
  const [area_type, setAreaType] = useState(data.area_type);
  const [long, setLong] = useState(null);
  const [lat, setLat] = useState(null);
  const [useAddress, setUseAddress] = useState(false);
  const GOOGLE_API_KEY = "AIzaSyBJjOM24azJzgaznQ_W0roEbyqFt796ZMo";

  useEffect(() => {
    if (data) {
      setStreet(data.add || "");
      setCity(data.city || "");
      setState(data.state || "");
      setZip(data.zip || "");
      setAreaType(data.area_type || "");
    }
  }, [data]);

    const convertCoords = async () => {
        if (useAddress) {
            setUseAddress(false);
            return { lat, long }; // already set
        }

        const address = `${street}, ${city}, ${state}`;
        const encodedAddress = encodeURIComponent(address);
        const url = `https://nominatim.openstreetmap.org/search?q=${encodedAddress}&format=json&limit=1`;
    
        const headers = {
        "User-Agent": "Mozilla/5.0 (compatible; MyApp/1.0; +https://yourdomain.com)"
        };
    
        try {
        const response = await fetch(url, { headers });
        const data = await response.json();
    
        if (data && data.length > 0) {
            const newLat = data[0].lat;
            const newLong = data[0].lon;
            setLat(newLat);
            setLong(newLong);
            return { lat: newLat, long: newLong };
        }
        } catch (error) {
        console.error("Error fetching coordinates:", error);
        }
    
        return { lat: null, long: null }; // fallback
    };
  

    const handleDone = async () => {
        const { lat: resolvedLat, long: resolvedLong } = await convertCoords();
      
        const updates = {
          area_type: area_type,
          latitude: resolvedLat,
          longitude: resolvedLong,
        };
      
        updateUser(updates);
        updateType(area_type);
        updateCoords(resolvedLat, resolvedLong);
        onClose();
      };


  const handleGetLocation = async () => {
    setUseAddress(true);
    try {
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== 'granted') {
        return;
      }

      const location = await Location.getCurrentPositionAsync({});
      const { latitude, longitude } = location.coords;
      setLong(longitude);
      setLat(latitude);

      const response = await fetch(
        `https://maps.googleapis.com/maps/api/geocode/json?latlng=${latitude},${longitude}&key=${GOOGLE_API_KEY}`
      );

      const data = await response.json();

      let number = "";
      let street = "";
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
          } else if (component.types.includes("neighborhood")) {
            city = component.long_name;
          } else if (component.types.includes("administrative_area_level_1")) {
            state = component.short_name;
          } else if (component.types.includes("postal_code")) {
            zip = component.long_name;
          }
        });

        let fullAddress = number + " " + street;
        
        setStreet(fullAddress);
        setCity(city);
        setState(state);
        setZip(zip);
  
      } 
    } catch (error) {
      console.error('Location error:', error);
    } 
  };

  return (
    <Modal
      animationType="slide"
      transparent={true}
      visible={visible}
      onRequestClose={onClose} 
    >
      <View style={styles.overlay}>
        <View style={styles.modalContent}>
          {/* Close Button */}
          <Pressable style={styles.closeIcon} onPress={onClose}>
            <Text style={styles.closeIconText}>×</Text>
          </Pressable>

          <Text style={styles.modalTitle}>Edit Address</Text>

          <LabelTextInput
            style={styles.input}
            placeholder="Street"
            value={street || ""}
            onChangeText={setStreet}
          />

          <LabelTextInput
            style={styles.input}
            placeholder="City"
            value={city || ""}
            onChangeText={setCity}
            
          />

          <LabelDropdown
            selectedValue={state}
            options={states}
            placeholder="State"
            onValueChange={setState}
            style={{marginBottom: 12}}
          />

          <LabelTextInput
            style={styles.input}
            placeholder="Zip Code"
            value={zip || ""}
            onChangeText={setZip}
          />

          <RadioButtonSelect
            options={[
              { label: "Urban", value: "urban" },
              { label: "Suburban", value: "suburban" },
              { label: "Rural", value: "rural" },
            ]}
              value={area_type}
              onValueChange={setAreaType}
              columns={2} 
            />

            <TouchableOpacity onPress={handleGetLocation}>
                <Text style={{ textAlign: "center", color: "#46334F", textDecorationLine: "underline", margin: 10, fontSize: 16 }}>
                Or use current location
                </Text>
            </TouchableOpacity>
          <PrimaryButton title="Submit" onPress={handleDone} />
        </View>
      </View>
    </Modal>
  );
};

export default EditAddressModal;

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: "#00000099",
    justifyContent: "center",
    alignItems: "center",
  },
  modalContent: {
    backgroundColor: "#fff",
    padding: 20,
    paddingTop: 50,
    borderRadius: 10,
    width: "90%",
    position: "relative", // Ensures absolute children are positioned relative to this container
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: "bold",
    marginBottom: 16,
  },
  input: {
    marginBottom: 12,
  },
  closeIcon: {
    position: "absolute",
    top: 10,
    right: 10,
    zIndex: 1,
    padding: 8,
  },
  closeIconText: {
    fontSize: 20,
    fontWeight: "bold",
    color: "#333",
  },
});
