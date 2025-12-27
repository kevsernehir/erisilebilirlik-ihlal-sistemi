import { createContext, useContext, useState, useCallback, useRef, useEffect } from 'react';
import useVoiceControl from '../hooks/useVoiceControl';

const VoiceControlContext = createContext();

export const useVoiceControlContext = () => {
  const context = useContext(VoiceControlContext);
  if (!context) {
    throw new Error('useVoiceControlContext must be used within VoiceControlProvider');
  }
  return context;
};

export const VoiceControlProvider = ({ children, enabled }) => {
  const [customCommandHandlers, setCustomCommandHandlers] = useState([]);
  const handlersRef = useRef([]);
  
  // Debug: enabled prop değişimini logla
  useEffect(() => {
    console.log('🎤 VoiceControlProvider - enabled değişti:', enabled);
  }, [enabled]);
  
  // Handler registration - sayfalar kendi handler'larını register edebilir
  const registerCommandHandler = useCallback((handler, id) => {
    console.log('📝 Handler kaydedildi:', id);
    handlersRef.current = [...handlersRef.current.filter(h => h.id !== id), { handler, id }];
    setCustomCommandHandlers(handlersRef.current);
    
    // Cleanup function
    return () => {
      console.log('📝 Handler kaldırıldı:', id);
      handlersRef.current = handlersRef.current.filter(h => h.id !== id);
      setCustomCommandHandlers(handlersRef.current);
    };
  }, []);
  
  // Ana command handler - tüm custom handler'ları çağırır
  const handleVoiceCommand = useCallback(({ type, command }) => {
    console.log('🎤 Voice Control Context - Komut alındı:', { type, command });
    console.log('🎤 Kayıtlı handler sayısı:', handlersRef.current.length);
    
    // Handler'ları çağır (custom, submit, vs. tüm tipler için)
    if (type === 'custom' || type === 'submit') {
      const handlers = [...handlersRef.current].reverse();
      for (const { handler, id } of handlers) {
        console.log('🎤 Handler çağrılıyor:', id);
        const handled = handler({ type, command });
        if (handled) {
          console.log('✅ Komut handle edildi:', id);
          return; // İlk handler işledi mi, dur
        }
      }
    }
  }, []);
  
  const voiceControl = useVoiceControl({
    onCommand: handleVoiceCommand,
    enabled
  });
  
  return (
    <VoiceControlContext.Provider value={{ ...voiceControl, registerCommandHandler }}>
      {children}
    </VoiceControlContext.Provider>
  );
};

