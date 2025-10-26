import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Alert,
  ScrollView,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { COLORS, SPACING, FONT_SIZES } from '../constants/theme';
import { continuousVoiceService } from '../services/continuousVoiceService';

export default function CookingSessionScreen({ route, navigation }) {
  const { recipe } = route.params;
  const [currentStep, setCurrentStep] = useState(1);
  const [isVoiceActive, setIsVoiceActive] = useState(false);
  const [timeLeft, setTimeLeft] = useState(0);

  const currentStepData = recipe.steps.find(s => s.stepNumber === currentStep);
  const progress = (currentStep / recipe.steps.length) * 100;

  // Timer effect
  useEffect(() => {
    let interval;
    if (timeLeft > 0) {
      interval = setInterval(() => {
        setTimeLeft(prev => {
          if (prev <= 1) {
            Alert.alert('Timer Done! ⏰', 'Time to check your food!');
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    }
    return () => clearInterval(interval);
  }, [timeLeft]);

  // Start continuous voice session on mount
  useEffect(() => {
    startVoiceSession();
    
    return () => {
      // Cleanup on unmount
      continuousVoiceService.stopCookingSession();
    };
  }, []);

  // Update context when step changes
  useEffect(() => {
    if (isVoiceActive && currentStep > 1) {
      continuousVoiceService.updateContext(recipe, currentStep);
      introduceCurrentStep();
    }
  }, [currentStep]);

  const startVoiceSession = async () => {
    try {
      await continuousVoiceService.startCookingSession(
        recipe,
        handleStepComplete
      );
      
      setIsVoiceActive(true);
      
      // Introduce the recipe
      await introduceRecipe();
      
    } catch (error) {
      console.error('Failed to start voice session:', error);
      Alert.alert(
        'Voice Session',
        'Could not start continuous voice. You can still use manual controls.\n\nMake sure microphone permissions are granted.',
        [{ text: 'OK' }]
      );
    }
  };

  const introduceRecipe = async () => {
    const intro = `Let's make ${recipe.title}. ${recipe.steps.length} steps total.`;
    await continuousVoiceService.speak(intro);
    await introduceCurrentStep();
  };

  const introduceCurrentStep = async () => {
    const step = recipe.steps[currentStep - 1];
    if (step) {
      await continuousVoiceService.introduceStep(
        step,
        currentStep,
        recipe.steps.length
      );
    }
  };

  const handleStepComplete = () => {
    // Called when user says "I'm done" or similar
    if (currentStep < recipe.steps.length) {
      setCurrentStep(currentStep + 1);
    } else {
      completeRecipe();
    }
  };

  const handleNextStep = () => {
    if (currentStep < recipe.steps.length) {
      setCurrentStep(currentStep + 1);
    } else {
      completeRecipe();
    }
  };

  const handlePreviousStep = () => {
    if (currentStep > 1) {
      setCurrentStep(currentStep - 1);
    }
  };

  const completeRecipe = async () => {
    await continuousVoiceService.speak("Recipe complete! Enjoy your meal.");
    
    Alert.alert(
      'Recipe Complete! 🎉',
      'Great job! Enjoy your meal!',
      [
        {
          text: 'Done',
          onPress: () => {
            continuousVoiceService.stopCookingSession();
            navigation.popToTop();
          },
        },
      ]
    );
  };

  const toggleVoiceAssistant = async () => {
    if (isVoiceActive) {
      await continuousVoiceService.stopCookingSession();
      setIsVoiceActive(false);
    } else {
      await startVoiceSession();
    }
  };

  const formatTime = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => {
          continuousVoiceService.stopCookingSession();
          navigation.goBack();
        }}>
          <Ionicons name="arrow-back" size={24} color={COLORS.text} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>{recipe.title}</Text>
        <View style={{ width: 24 }} />
      </View>

      {/* Voice Status Indicator */}
      <View style={styles.voiceStatus}>
        <View style={[
          styles.voiceIndicator,
          isVoiceActive && styles.voiceIndicatorActive,
          continuousVoiceService.isSpeaking && styles.voiceIndicatorSpeaking
        ]}>
          <Ionicons 
            name={isVoiceActive ? "mic" : "mic-off"} 
            size={20} 
            color="#fff" 
          />
        </View>
        <Text style={styles.voiceStatusText}>
          {continuousVoiceService.isSpeaking ? '🔊 AI Speaking...' : 
           isVoiceActive ? '🎤 Listening (hands-free)...' : '❌ Voice Off'}
        </Text>
      </View>

      {/* Progress */}
      <View style={styles.progressContainer}>
        <Text style={styles.progressText}>
          Step {currentStep} of {recipe.steps.length}
        </Text>
        <View style={styles.progressBar}>
          <View style={[styles.progressFill, { width: `${progress}%` }]} />
        </View>
      </View>

      {/* Current Step */}
      <ScrollView style={styles.stepContainer}>
        <Text style={styles.stepNumber}>Step {currentStep}</Text>
        <Text style={styles.stepInstruction}>
          {currentStepData?.instruction}
        </Text>

        {currentStepData?.tips && (
          <View style={styles.tipsContainer}>
            <Ionicons name="bulb-outline" size={20} color={COLORS.primary} />
            <Text style={styles.tipText}>{currentStepData.tips}</Text>
          </View>
        )}

        {/* Timer Display */}
        {timeLeft > 0 && (
          <View style={styles.timerDisplay}>
            <Ionicons name="time-outline" size={24} color={COLORS.primary} />
            <Text style={styles.timerText}>{formatTime(timeLeft)}</Text>
          </View>
        )}
      </ScrollView>

      {/* Controls */}
      <View style={styles.controls}>
        {/* Previous Button */}
        <TouchableOpacity
          style={[styles.navButton, currentStep === 1 && styles.navButtonDisabled]}
          onPress={handlePreviousStep}
          disabled={currentStep === 1}
        >
          <Ionicons name="chevron-back" size={24} color="#fff" />
          <Text style={styles.navButtonText}>Previous</Text>
        </TouchableOpacity>

        {/* Voice Toggle */}
        <TouchableOpacity
          style={[styles.voiceButton, isVoiceActive && styles.voiceButtonActive]}
          onPress={toggleVoiceAssistant}
        >
          <Ionicons 
            name={isVoiceActive ? "mic" : "mic-off"} 
            size={32} 
            color="#fff" 
          />
        </TouchableOpacity>

        {/* Next Button */}
        <TouchableOpacity
          style={styles.navButton}
          onPress={handleNextStep}
        >
          <Text style={styles.navButtonText}>
            {currentStep === recipe.steps.length ? 'Finish' : 'Next'}
          </Text>
          <Ionicons name="chevron-forward" size={24} color="#fff" />
        </TouchableOpacity>
      </View>

      {/* Help Text */}
      {isVoiceActive && (
        <View style={styles.helpContainer}>
          <Text style={styles.helpText}>
            💬 Just say "I'm done" to move forward. Ask any questions!
          </Text>
          <Text style={styles.helpSubtext}>
            Example: "Can I substitute butter?" • "How do I dice onions?"
          </Text>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: SPACING.md,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  headerTitle: {
    fontSize: FONT_SIZES.lg,
    fontWeight: '600',
    color: COLORS.text,
  },
  voiceStatus: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: SPACING.md,
    backgroundColor: COLORS.surface,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  voiceIndicator: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: COLORS.textLight,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: SPACING.sm,
  },
  voiceIndicatorActive: {
    backgroundColor: COLORS.success,
  },
  voiceIndicatorSpeaking: {
    backgroundColor: COLORS.primary,
  },
  voiceStatusText: {
    fontSize: FONT_SIZES.md,
    color: COLORS.text,
    fontWeight: '500',
  },
  progressContainer: {
    padding: SPACING.md,
  },
  progressText: {
    fontSize: FONT_SIZES.sm,
    color: COLORS.textLight,
    marginBottom: SPACING.xs,
  },
  progressBar: {
    height: 8,
    backgroundColor: COLORS.border,
    borderRadius: 4,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    backgroundColor: COLORS.primary,
  },
  stepContainer: {
    flex: 1,
    padding: SPACING.lg,
  },
  stepNumber: {
    fontSize: FONT_SIZES.xl,
    fontWeight: 'bold',
    color: COLORS.primary,
    marginBottom: SPACING.sm,
  },
  stepInstruction: {
    fontSize: FONT_SIZES.lg,
    lineHeight: 28,
    color: COLORS.text,
  },
  tipsContainer: {
    flexDirection: 'row',
    marginTop: SPACING.md,
    padding: SPACING.md,
    backgroundColor: COLORS.surface,
    borderRadius: 8,
  },
  tipText: {
    flex: 1,
    fontSize: FONT_SIZES.sm,
    color: COLORS.textLight,
    marginLeft: SPACING.sm,
  },
  timerDisplay: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: SPACING.md,
    padding: SPACING.md,
    backgroundColor: COLORS.primary + '20',
    borderRadius: 8,
  },
  timerText: {
    fontSize: FONT_SIZES.xl,
    fontWeight: 'bold',
    color: COLORS.primary,
    marginLeft: SPACING.sm,
  },
  controls: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: SPACING.md,
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
  },
  navButton: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: SPACING.md,
    backgroundColor: COLORS.primary,
    borderRadius: 8,
  },
  navButtonDisabled: {
    backgroundColor: COLORS.border,
  },
  navButtonText: {
    color: '#fff',
    fontSize: FONT_SIZES.md,
    fontWeight: '600',
  },
  voiceButton: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: COLORS.textLight,
    alignItems: 'center',
    justifyContent: 'center',
  },
  voiceButtonActive: {
    backgroundColor: COLORS.primary,
  },
  helpContainer: {
    padding: SPACING.md,
    backgroundColor: COLORS.surface,
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
  },
  helpText: {
    fontSize: FONT_SIZES.sm,
    color: COLORS.text,
    textAlign: 'center',
    marginBottom: SPACING.xs,
  },
  helpSubtext: {
    fontSize: FONT_SIZES.xs,
    color: COLORS.textLight,
    textAlign: 'center',
    fontStyle: 'italic',
  },
});