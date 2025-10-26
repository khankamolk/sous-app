import { createClient } from '@deepgram/sdk';
import dotenv from 'dotenv';

dotenv.config();

const deepgram = createClient(process.env.DEEPGRAM_API_KEY);

/**
 * Transcribe audio to text using Deepgram
 * @param {Buffer} audioBuffer - Audio buffer
 * @returns {Promise<string>} - Transcribed text
 */
export async function transcribeAudio(audioBuffer) {
  try {
    const { result } = await deepgram.listen.prerecorded.transcribeFile(
      audioBuffer,
      {
        model: 'nova-2',
        smart_format: true,
        language: 'en',
      }
    );

    const transcript = result.results.channels[0].alternatives[0].transcript;
    return transcript;

  } catch (error) {
    console.error('Deepgram transcription error:', error);
    throw new Error(`Failed to transcribe audio: ${error.message}`);
  }
}

/**
 * Convert text to speech using Deepgram
 * @param {string} text - Text to convert
 * @param {string} voice - Voice model (default: aura-asteria-en)
 * @returns {Promise<Buffer>} - Audio buffer
 */
export async function textToSpeech(text, voice = 'aura-asteria-en') {
  try {
    const response = await deepgram.speak.request(
      { text },
      {
        model: voice,
      }
    );

    const stream = await response.getStream();
    
    // Convert stream to buffer
    const chunks = [];
    for await (const chunk of stream) {
      chunks.push(chunk);
    }
    
    return Buffer.concat(chunks);

  } catch (error) {
    console.error('Deepgram TTS error:', error);
    throw new Error(`Failed to convert text to speech: ${error.message}`);
  }
}

/**
 * Available Deepgram voices
 */
export const VOICES = {
  // Female voices
  ASTERIA: 'aura-asteria-en',  // Warm, friendly
  LUNA: 'aura-luna-en',         // Calm, clear
  STELLA: 'aura-stella-en',     // Energetic
  ATHENA: 'aura-athena-en',     // Professional
  HERA: 'aura-hera-en',         // Authoritative
  
  // Male voices
  ORION: 'aura-orion-en',       // Deep, confident
  ARCAS: 'aura-arcas-en',       // Friendly
  PERSEUS: 'aura-perseus-en',   // Clear
  ANGUS: 'aura-angus-en',       // Warm
  ORPHEUS: 'aura-orpheus-en',   // Smooth
  HELIOS: 'aura-helios-en',     // Energetic
  ZEUS: 'aura-zeus-en',         // Authoritative
};
