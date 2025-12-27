/**
 * Text-to-Speech (TTS) Utility for Turkish language
 */

class TTSService {
  constructor() {
    this.synth = window.speechSynthesis;
    this.voice = null;
    this.speaking = false;
    this.queue = [];
    this.enabled = false; // TTS is disabled by default, will be enabled based on user profile
    this.initVoice();
  }

  /**
   * Enable or disable TTS globally based on user's ttsEnabled setting
   */
  setEnabled(enabled) {
    this.enabled = enabled;
    console.log('🔊 TTS Service - Durum değişti:', enabled ? 'Açık' : 'Kapalı');
  }

  /**
   * Check if TTS is enabled for the current user
   */
  isEnabled() {
    return this.enabled;
  }

  initVoice() {
    // Wait for voices to be loaded
    if (this.synth.getVoices().length > 0) {
      this.setTurkishVoice();
    } else {
      this.synth.addEventListener('voiceschanged', () => {
        this.setTurkishVoice();
      });
    }
  }

  setTurkishVoice() {
    const voices = this.synth.getVoices();
    // Try to find Turkish voice
    this.voice = voices.find(voice => voice.lang === 'tr-TR') || 
                 voices.find(voice => voice.lang.startsWith('tr')) ||
                 voices[0]; // Fallback to first available voice
  }

  speak(text, options = {}) {
    // Catch all errors silently - don't let TTS errors break the app
    return new Promise((resolve) => {
      try {
        // Check if TTS is enabled for the current user
        if (!this.enabled) {
          console.log('🔇 TTS devre dışı, mesaj atlandı:', text);
          resolve();
          return;
        }

        if (!this.synth) {
          console.warn('TTS not supported');
          resolve();
          return;
        }

        // Cancel any ongoing speech
        this.stop();

        // Small delay to prevent "interrupted" errors
        setTimeout(() => {
          try {
            const utterance = new SpeechSynthesisUtterance(text);
            utterance.lang = 'tr-TR';
            utterance.rate = options.rate || 1.0;
            utterance.pitch = options.pitch || 1.0;
            utterance.volume = options.volume || 0.8;

            if (this.voice) {
              utterance.voice = this.voice;
            }

            utterance.onend = () => {
              this.speaking = false;
              resolve();
            };
            
            utterance.onerror = (error) => {
              console.warn('TTS error (ignored):', error.error);
              this.speaking = false;
              resolve(); // Resolve instead of reject
            };

            this.speaking = true;
            this.synth.speak(utterance);
          } catch (err) {
            console.warn('TTS speak error (ignored):', err);
            this.speaking = false;
            resolve();
          }
        }, 100);
      } catch (err) {
        console.warn('TTS error (ignored):', err);
        resolve();
      }
    });
  }

  stop() {
    try {
      if (this.synth) {
        this.synth.cancel();
        this.speaking = false;
      }
    } catch (err) {
      console.warn('TTS stop error (ignored):', err);
    }
  }

  isSupported() {
    return 'speechSynthesis' in window;
  }
}

// Create singleton instance
const ttsService = new TTSService();

export default ttsService;

// Helper functions for common messages
export const speakWelcome = (userName) => {
  return ttsService.speak(`Hoş geldiniz ${userName}`);
};

export const speakPageAnnouncement = (pageName) => {
  return ttsService.speak(`${pageName} sayfasındasınız`);
};

export const speakError = (errorMessage) => {
  return ttsService.speak(`Hata: ${errorMessage}`);
};

export const speakSuccess = (successMessage) => {
  return ttsService.speak(successMessage);
};

export const speakValidationError = (fieldName) => {
  return ttsService.speak(`Eksik alan: ${fieldName}`);
};

export const speakFormField = (fieldName, value) => {
  return ttsService.speak(`${fieldName}: ${value}`);
};

