import React from 'react';
import { View, TouchableOpacity, StyleSheet } from 'react-native';
import { ChevronLeft } from 'lucide-react-native';
import { DescriptionText } from '@/components/DescriptionText';
import VerticalProgressTracker from '@/components/ui/Forms/ProgressBar';
import { Ionicons } from "@expo/vector-icons";
import { useNavigation, useRoute, CommonActions, StackActions} from '@react-navigation/native';
import PrimaryButton from '@/components/ui/Buttons/PrimaryButton';
import tradeService from "@/services/tradeService";
import transactionService from '@/services/transactionService';
import AsyncStorage from '@react-native-async-storage/async-storage';
import chatService from "@/services/chatService";
import socketService from "@/services/socketService";

export default function ProgressScreen() {

  const sendMessage = chatService((state) => state.sendMessage);

  const route = useRoute();

  const { id, offerA, offerB, stage, partnerStage, date, name, is_A} = route.params;

  const navigation = useNavigation();

  const deleteTransaction = transactionService((state) => state.deleteTransaction);

  const { editOffer } = tradeService();
  

  const onBackPress = () => {
    navigation.dispatch(
      CommonActions.reset({
        index: 0,
        routes: [{ name: '(tabs)', params: { screen: 'trades' } }],
      })
    );
  };

  const handleDelete = async () => {
    await deleteTransaction(id);
    const data = new FormData();
    data.append("status", "active");
    await editOffer(offerA, data);
    await editOffer(offerB, data);
    const storedUsername = await AsyncStorage.getItem("username");
    await sendMessage(storedUsername, name, `${storedUsername} has canceled this request`);
    socketService.initialize(storedUsername);
    const convoId = [storedUsername, name].sort().join('_');
    socketService.joinRoom(convoId);
    socketService.emit("message", {
      room: convoId,
      sender: storedUsername,
      message: `${storedUsername} has canceled this request`,
    });
    navigation.dispatch(
      CommonActions.reset({
        index: 0,
        routes: [{ name: '(tabs)', params: { screen: 'trades' } }],
      })
    );
  };


  return (
    <View style={{ flex: 1, padding: 16, backgroundColor: "white" }}>
      {/* Top bar with back chevron */}
      <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 16, zIndex: 999}}>
        <TouchableOpacity onPress={onBackPress} style={{ marginTop: 50, zIndex: 999 }}>
          <Ionicons name="chevron-back" size={24} color="black" />
        </TouchableOpacity>
      </View>

      {/* Content */}
      <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
        <DescriptionText type="title" style={{ textAlign: 'center', marginBottom: 16 }}>
          Your past trade with {name}
        </DescriptionText>

        {/* Wrap the progress bar in a gray rounded box outline */}
        <View style={styles.progressBox}>
          <VerticalProgressTracker id={id} is_A={is_A} stage ={stage} partnerStage={partnerStage} date={date} name={name}/>
        </View>
        {stage === 1 && partnerStage === 1 && 
            <PrimaryButton onPress={handleDelete} style={{ width: "100%", marginBottom: 30, marginTop: 10}} title="Cancel this trade?" />
        }
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  progressBox: {
    borderWidth: 2,
    borderColor: '#d1d5db', // gray color
    borderRadius: 12,       // rounded corners
    padding: 16,            // padding inside the box
    width: '100%',          // full width (can be adjusted)
    maxWidth: 400,          // max width for larger screens (adjustable)
  },
});

