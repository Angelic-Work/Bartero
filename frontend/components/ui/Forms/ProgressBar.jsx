import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Dimensions, Alert } from 'react-native';
import { Check } from 'lucide-react-native';
import { useNavigation } from '@react-navigation/native';
import ConfettiCannon from 'react-native-confetti-cannon';
import transactionService from '@/services/transactionService';

const { height: screenHeight } = Dimensions.get('window');
const LINE_HEIGHT = screenHeight * 0.15;

export default function VerticalProgressTracker({ id, stage, partnerStage, date, name, is_A }) {
  // Local stage state that mirrors props but can update here
  const [localStage, setLocalStage] = useState(stage);
  const [localPartnerStage, setLocalPartnerStage] = useState(partnerStage);

  const [steps, setSteps] = useState([]);

  // Keep local stage & partnerStage in sync with props if they change
  useEffect(() => {
    setLocalStage(stage);
    setLocalPartnerStage(partnerStage);
  }, [stage, partnerStage]);

  // Update steps based on local stage and partnerStage
  useEffect(() => {
    const updatedSteps = [
      { label: `Trade initiated on ${date}`, completed: localStage >= 1 },
      { label: 'Trade meetup', completed: localStage >= 2 },
      { label: 'Submit review', completed: localStage >= 3 },
      { label: 'Trade process completed!', completed: localStage >= 3 && localPartnerStage >= 3 },
    ];
    setSteps(updatedSteps);
  }, [localStage, localPartnerStage, date]);

  const [showConfetti, setShowConfetti] = useState(false);
  const navigation = useNavigation();

  const lastCompletedIndex = steps.findIndex((step) => !step.completed) - 1;

  // Update backend and then update localStage to reflect change
  const handleTradeMeetupClick = async () => {
    try {
      const updates = is_A === true ? { stage_A: 2 } : { stage_B: 2 };
      await transactionService.getState().editTransaction(id, updates);
      setLocalStage(2);
    } catch (error) {
      Alert.alert('Error', 'Failed to update trade meetup status.');
      console.error(error);
    }
  };

  const toggleStep = async (index) => {
    // Don't allow toggling first step or review/completion steps
    if (index === 0 || index === 2 || index === 3) return;
    // Don't allow toggling "Trade meetup" if already completed
    if (index === 1 && steps[1].completed) return;

    if (index <= lastCompletedIndex + 1) {
      if (index === 1 && !steps[1].completed) {
        // Await backend update before updating local steps
        await handleTradeMeetupClick();
      }
      setSteps((prev) =>
        prev.map((step, i) =>
          i === index ? { ...step, completed: !step.completed } : step
        )
      );
    }
  };

  const handleReviewClick = () => {
    if (localStage >= 2 && localPartnerStage >= 2) {
      navigation.navigate('review', { id, is_A, stage: localStage, partnerStage: localPartnerStage, date, name });
    } else {
      Alert.alert(
        'Hold on!',
        `You cannot submit a review until ${name} confirms the trade meetup.`
      );
    }
  };

  return (
    <View style={styles.container}>
      {steps.map((step, index) => (
        <View key={index} style={styles.row}>
          <View style={styles.bubbleColumn}>
            <TouchableOpacity
              style={[
                styles.circle,
                step.completed ? styles.circleCompleted : styles.circleIncomplete,
              ]}
              onPress={() => toggleStep(index)}
              disabled={index === 0 || index > lastCompletedIndex + 1}
            >
              {step.completed && <Check size={14} color="white" />}
            </TouchableOpacity>
            {index < steps.length - 1 && (
              <View style={[styles.verticalLine, { height: LINE_HEIGHT }]} />
            )}
          </View>

          <View style={styles.labelColumn}>
            {index === 2 && !step.completed ? (
              <TouchableOpacity onPress={handleReviewClick}>
                <Text style={[styles.labelText, styles.labelIncomplete]}>
                  {step.label}
                </Text>
                <Text style={styles.instructionsText}>
                  Tap here to submit your review
                </Text>
              </TouchableOpacity>
            ) : (
              <Text
                style={[
                  styles.labelText,
                  step.completed ? styles.labelCompleted : styles.labelIncomplete,
                ]}
              >
                {step.label}
              </Text>
            )}
          </View>
        </View>
      ))}

      {/* 🎉 Confetti */}
      {showConfetti && (
        <ConfettiCannon
          count={100}
          origin={{ x: -10, y: 0 }}
          fadeOut={true}
          explosionSpeed={350}
        />
      )}
    </View>
  );
}


const styles = StyleSheet.create({
  container: {
    padding: 16,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginBottom: 12,
  },
  bubbleColumn: {
    alignItems: 'center',
    marginRight: 12,
  },
  circle: {
    width: 24,
    height: 24,
    borderRadius: 4,
    borderWidth: 2,
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 10,
  },
  circleCompleted: {
    backgroundColor: '#46334F',
    borderColor: '#46334F',
  },
  circleIncomplete: {
    backgroundColor: '#fff',
    borderColor: '#d1d5db',
  },
  verticalLine: {
    width: 2,
    backgroundColor: '#d1d5db',
  },
  labelColumn: {
    flex: 1,
    justifyContent: 'center',
    paddingTop: 2,
  },
  labelText: {
    fontSize: 16,
    fontWeight: '500',
  },
  labelCompleted: {
    color: '#46334F',
  },
  labelIncomplete: {
    color: '#4b5563',
  },
  instructionsText: {
    fontSize: 12,
    color: '#888',
    fontStyle: 'italic',
    marginTop: 2,
  },
});
