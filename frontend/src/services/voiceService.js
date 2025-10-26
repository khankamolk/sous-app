import { Audio } from 'expo-av';
import axios from 'axios';
import { API_BASE_URL } from '../constants/theme';

/**
 * Voice service for recording, transcription, and text-to-speech
 */
export class VoiceService {
  constructor() {
    this.recording = null;
    this.sound = null;
    this.isInitialized = false;
  }

  /**
   * Initialize audio permissions
   */
  async initialize() {
    if (this.isInitialized) return;

    try {
      const { status } = await Audio.requestPermissionsAsync();
      
      if (status !== 'granted') {
        throw new Error('Microphone permission not granted');
      }

      await Audio.setAudioModeAsync({
        allowsRecordingIOS: true,
        playsInSilentModeIOS: true,
        staysActiveInBackground: false,
        shouldDuckAndroid: true,
      });

      this.isInitialized = true;
      console.log('✅ Voice service initialized');

    } catch (error) {
      console.error('Failed to initialize voice service:', error);
      throw error;
    }
  }

  /**
   * Start recording audio
   */
  async startRecording() {
    try {
      if (!this.isInitialized) {
        await this.initialize();
      }

      if (this.recording) {
        console.warn('Already recording');
        return;
      }

      const { recording } = await Audio.Recording.createAsync(
        Audio.RecordingOptionsPresets.HIGH_QUALITY
      );

      this.recording = recording;
      console.log('🎤 Recording started');

    } catch (error) {
      console.error('Failed to start recording:', error);
      throw error;
    }
  }

  /**
   * Stop recording and return audio URI
   */
  async stopRecording() {
    try {
      if (!this.recording) {
        throw new Error('No active recording');
      }

      await this.recording.stopAndUnloadAsync();
      const uri = this.recording.getURI();
      this.recording = null;

      console.log('🎤 Recording stopped:', uri);
      return uri;

    } catch (error) {
      console.error('Failed to stop recording:', error);
      throw error;
    }
  }

  /**
   * Transcribe audio file to text
   */
  async transcribe(audioUri) {
    try {
      console.log('📝 Transcribing audio...');

      // Read audio file and convert to base64
      const response = await fetch(audioUri);
      const blob = await response.blob();
      const base64 = await this._blobToBase64(blob);

      // Send to backend for transcription
      const result = await axios.post(`${API_BASE_URL}/voice/transcribe`, {
        audio: base64,
      });

      const transcript = result.data.transcript;
      console.log('📝 Transcript:', transcript);

      return transcript;

    } catch (error) {
      console.error('Transcription failed:', error);
      throw new Error('Failed to transcribe audio');
    }
  }

  /**
   * Convert text to speech and play
   */
  async speak(text, voice = 'aura-asteria-en') {
    try {
      console.log('🔊 Speaking:', text);

      // Get audio from backend
      const response = await axios.post(
        `${API_BASE_URL}/voice/speak`,
        { text, voice },
        { responseType: 'arraybuffer' }
      );

      // Stop any currently playing sound
      if (this.sound) {
        await this.sound.unloadAsync();
      }

      // Convert response to playable format
      const audioBlob = new Blob([response.data], { type: 'audio/mpeg' });
      const audioUrl = URL.createObjectURL(audioBlob);

      // Play audio
      const { sound } = await Audio.Sound.createAsync(
        { uri: audioUrl },
        { shouldPlay: true }
      );

      this.sound = sound;

      // Clean up when finished
      sound.setOnPlaybackStatusUpdate((status) => {
        if (status.didJustFinish) {
          sound.unloadAsync();
          URL.revokeObjectURL(audioUrl);
        }
      });

    } catch (error) {
      console.error('TTS failed:', error);
      throw new Error('Failed to convert text to speech');
    }
  }

  /**
   * Process voice command end-to-end
   */
  async processVoiceCommand(recipe, currentStep) {
    try {
      // Start recording
      await this.startRecording();

      // Record for 3 seconds (or until user stops)
      await new Promise(resolve => setTimeout(resolve, 3000));

      // Stop recording
      const audioUri = await this.stopRecording();

      // Transcribe
      const transcript = await this.transcribe(audioUri);

      // Process command on backend
      const response = await axios.post(`${API_BASE_URL}/voice/process-command`, {
        transcript,
        recipe,
        currentStep,
      });

      const { action, response: responseText } = response.data;

      // Speak response
      await this.speak(responseText);

      return {
        transcript,
        action,
        response: responseText,
      };

    } catch (error) {
      console.error('Voice command processing failed:', error);
      throw error;
    }
  }

  /**
   * Get available voices
   */
  async getVoices() {
    try {
      const response = await axios.get(`${API_BASE_URL}/voice/voices`);
      return response.data.voices;
    } catch (error) {
      console.error('Failed to get voices:', error);
      return [];
    }
  }

  /**
   * Clean up resources
   */
  async cleanup() {
    if (this.recording) {
      await this.recording.stopAndUnloadAsync();
      this.recording = null;
    }

    if (this.sound) {
      await this.sound.unloadAsync();
      this.sound = null;
    }
  }

  /**
   * Convert blob to base64
   */
  _blobToBase64(blob) {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onloadend = () => {
        // Remove data URL prefix (data:audio/...;base64,)
        const base64 = reader.result.split(',')[1];
        resolve(base64);
      };
      reader.onerror = reject;
      reader.readAsDataURL(blob);
    });
  }
}

// Export singleton instance
export const voiceService = new VoiceService();
