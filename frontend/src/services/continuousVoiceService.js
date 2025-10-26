import { Audio } from 'expo-av';
import axios from 'axios';
import { API_BASE_URL } from '../constants/theme';

/**
 * Continuous Voice Service for hands-free cooking
 * Uses chunked recording approach (works with Expo)
 */
export class ContinuousVoiceService {
  constructor() {
    this.isListening = false;
    this.isSpeaking = false;
    this.recording = null;
    this.currentSound = null;
    this.currentRecipe = null;
    this.currentStep = null;
    this.onStepComplete = null;
    this.silenceTimer = null;
    this.lastInteractionTime = null;
    
    // Configuration
    this.RECORDING_CHUNK_DURATION = 3000; // 3 seconds per recording chunk
    this.SILENCE_CHECK_INTERVAL = 60000; // Check every minute
    this.CHECKIN_AFTER_MS = 300000; // 5 minutes of silence
  }

  /**
   * Start continuous cooking session
   */
  async startCookingSession(recipe, onStepCompleteCallback) {
    try {
      console.log('🎙️ Starting continuous voice cooking session');
      
      this.currentRecipe = recipe;
      this.currentStep = 1;
      this.onStepComplete = onStepCompleteCallback;
      this.lastInteractionTime = Date.now();
      
      // Request permissions
      const { status } = await Audio.requestPermissionsAsync();
      if (status !== 'granted') {
        throw new Error('Microphone permission required for voice cooking');
      }

      // Set audio mode
      await Audio.setAudioModeAsync({
        allowsRecordingIOS: true,
        playsInSilentModeIOS: true,
        staysActiveInBackground: false,
        shouldDuckAndroid: true,
      });

      this.isListening = true;
      
      // Start silence monitoring for check-ins
      this.startSilenceMonitoring();
      
      // Start continuous listening loop
      this.continuousListeningLoop();
      
      console.log('✅ Continuous session started');
      
    } catch (error) {
      console.error('Failed to start cooking session:', error);
      throw error;
    }
  }

  /**
   * Continuous listening loop using chunked recording
   */
  async continuousListeningLoop() {
    while (this.isListening) {
      try {
        // Don't record while AI is speaking
        if (this.isSpeaking) {
          await new Promise(resolve => setTimeout(resolve, 500));
          continue;
        }

        // Record a chunk
        const audioUri = await this.recordChunk(this.RECORDING_CHUNK_DURATION);
        
        if (!audioUri) {
          continue;
        }

        // Transcribe the chunk
        const transcript = await this.transcribeChunk(audioUri);
        
        if (transcript && transcript.trim().length > 0) {
          console.log('🎤 User said:', transcript);
          this.lastInteractionTime = Date.now();
          
          // Process the transcript
          await this.processUserInput(transcript);
        }
        
      } catch (error) {
        console.error('Error in listening loop:', error);
        // Continue listening despite errors
        await new Promise(resolve => setTimeout(resolve, 1000));
      }
    }
  }

  /**
   * Record a single audio chunk
   */
  async recordChunk(duration) {
    try {
      // Start recording
      const { recording } = await Audio.Recording.createAsync(
        Audio.RecordingOptionsPresets.HIGH_QUALITY
      );
      this.recording = recording;

      // Record for specified duration
      await new Promise(resolve => setTimeout(resolve, duration));

      // Stop recording
      await recording.stopAndUnloadAsync();
      const uri = recording.getURI();
      this.recording = null;

      return uri;

    } catch (error) {
      console.error('Recording chunk error:', error);
      return null;
    }
  }

  /**
   * Transcribe audio chunk using Deepgram
   */
  async transcribeChunk(audioUri) {
    try {
      // Read audio file and convert to base64
      const response = await fetch(audioUri);
      const blob = await response.blob();
      const base64 = await this._blobToBase64(blob);

      // Send to backend for transcription
      const result = await axios.post(
        `${API_BASE_URL}/voice/transcribe`,
        { audio: base64 },
        { timeout: 10000 }
      );

      return result.data.transcript || '';

    } catch (error) {
      console.error('Transcription error:', error);
      return '';
    }
  }

  /**
   * Process user voice input
   */
  async processUserInput(transcript) {
    try {
      // Stop listening while processing
      const wasListening = this.isListening;
      this.isListening = false;

      // Send to backend (which talks to RAG agent)
      const response = await axios.post(
        `${API_BASE_URL}/voice/process-command`,
        {
          transcript: transcript,
          recipe: this.currentRecipe,
          currentStep: this.currentStep,
        },
        { timeout: 15000 }
      );

      // Handle action if any
      if (response.data.action === 'next_step') {
        this.onStepComplete?.();
      }

      // Speak response if provided
      if (response.data.response && response.data.response.trim()) {
        await this.speak(response.data.response);
      }

    } catch (error) {
      console.error('Error processing input:', error);
      await this.speak("Sorry, I didn't catch that. Could you repeat?");
    } finally {
      // Resume listening
      this.isListening = true;
    }
  }

  /**
   * Speak text using Deepgram TTS
   */
  async speak(text) {
    try {
      this.isSpeaking = true;
      console.log('🔊 AI speaking:', text);

      // Get audio from backend
      const response = await axios.post(
        `${API_BASE_URL}/voice/speak`,
        { text },
        { responseType: 'arraybuffer', timeout: 10000 }
      );

      // Stop any currently playing sound
      if (this.currentSound) {
        await this.currentSound.unloadAsync();
      }

      // Convert ArrayBuffer to base64
      const base64Audio = this._arrayBufferToBase64(response.data);
      const uri = `data:audio/mpeg;base64,${base64Audio}`;
      
      // Create and play sound from base64
      const { sound } = await Audio.Sound.createAsync(
        { uri },
        { shouldPlay: true }
      );
      
      this.currentSound = sound;

      // Wait for playback to finish
      return new Promise((resolve) => {
        sound.setOnPlaybackStatusUpdate((status) => {
          if (status.didJustFinish) {
            this.isSpeaking = false;
            sound.unloadAsync();
            resolve();
          }
        });
      });

    } catch (error) {
      console.error('TTS error:', error);
      this.isSpeaking = false;
    }
  }

  /**
   * Introduce current cooking step
   */
  async introduceStep(step, stepNumber, totalSteps) {
    // Much shorter introduction for voice
    const intro = `Step ${stepNumber}: ${step.instruction}`;
    await this.speak(intro);
  }

  /**
   * Start monitoring for prolonged silence (check-ins)
   */
  startSilenceMonitoring() {
    this.silenceTimer = setInterval(() => {
      const timeSinceLastInteraction = Date.now() - this.lastInteractionTime;
      
      // If 5 minutes of silence and not speaking
      if (timeSinceLastInteraction > this.CHECKIN_AFTER_MS && !this.isSpeaking) {
        console.log('⏰ 5 minutes of silence - checking in');
        this.checkInWithUser();
        this.lastInteractionTime = Date.now(); // Reset timer
      }
    }, this.SILENCE_CHECK_INTERVAL);
  }

  /**
   * Check in with user after prolonged silence
   */
  async checkInWithUser() {
    const checkInMessages = [
      "Everything going okay? Need any help?",
      "How's it going? Any questions?",
      "Just checking in! Need anything?",
      "All good? Let me know if you need assistance!",
    ];
    
    const message = checkInMessages[Math.floor(Math.random() * checkInMessages.length)];
    await this.speak(message);
  }

  /**
   * Update current cooking context
   */
  updateContext(recipe, currentStep) {
    this.currentRecipe = recipe;
    this.currentStep = currentStep;
  }

  /**
   * Stop cooking session
   */
  async stopCookingSession() {
    console.log('🛑 Stopping cooking session');
    
    this.isListening = false;
    
    // Clear silence monitoring
    if (this.silenceTimer) {
      clearInterval(this.silenceTimer);
      this.silenceTimer = null;
    }
    
    // Stop any active recording
    if (this.recording) {
      try {
        await this.recording.stopAndUnloadAsync();
      } catch (e) {
        console.error('Error stopping recording:', e);
      }
      this.recording = null;
    }
    
    // Stop any playing audio
    if (this.currentSound) {
      try {
        await this.currentSound.unloadAsync();
      } catch (e) {
        console.error('Error stopping sound:', e);
      }
      this.currentSound = null;
    }
    
    console.log('✅ Session stopped');
  }

  /**
   * Helper: Convert ArrayBuffer to base64
   */
  _arrayBufferToBase64(buffer) {
    const bytes = new Uint8Array(buffer);
    let binary = '';
    for (let i = 0; i < bytes.byteLength; i++) {
      binary += String.fromCharCode(bytes[i]);
    }
    return btoa(binary);
  }

  /**
   * Helper: Convert blob to base64
   */
  _blobToBase64(blob) {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onloadend = () => {
        const base64 = reader.result.split(',')[1];
        resolve(base64);
      };
      reader.onerror = reject;
      reader.readAsDataURL(blob);
    });
  }
}

// Export singleton instance
export const continuousVoiceService = new ContinuousVoiceService();