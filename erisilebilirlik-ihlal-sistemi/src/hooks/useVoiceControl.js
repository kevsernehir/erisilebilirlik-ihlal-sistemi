import { useState, useEffect, useCallback, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import ttsService from '../utils/tts';

/**
 * Voice Control Hook for Turkish Speech Recognition
 */
export const useVoiceControl = (options = {}) => {
  const [isListening, setIsListening] = useState(false);
  const [transcript, setTranscript] = useState('');
  const [isSupported, setIsSupported] = useState(false);
  const [error, setError] = useState('');
  const navigate = useNavigate();
  
  // Custom command handlers
  const { onCommand, enabled = true } = options;
  
  // Ref'ler ile navigate ve onCommand'ı tutalım
  const navigateRef = useRef(navigate);
  const onCommandRef = useRef(onCommand);
  const recognitionRef = useRef(null);
  
  // Her render'da güncelle
  useEffect(() => {
    navigateRef.current = navigate;
    onCommandRef.current = onCommand;
  }, [navigate, onCommand]);

  // handleVoiceCommand stable olmalı - ref kullanarak
  const handleVoiceCommand = useCallback((command) => {
    console.log('🎤 Algılanan komut:', command);
    // Navigation commands
    if (command.includes('ana sayfa') || command.includes('anasayfa')) {
      ttsService.speak('Ana sayfaya gidiyorum');
      navigateRef.current('/');
      return;
    }

    if (command.includes('yeni bildirim') || command.includes('bildirim oluştur')) {
      ttsService.speak('Yeni bildirim oluşturma ekranına gidiyorum');
      navigateRef.current('/user/reports/new');
      return;
    }

    if (command.includes('bildirimleri göster') || command.includes('bildirimler')) {
      ttsService.speak('Bildirimlerinizi gösteriyorum');
      navigateRef.current('/user/reports');
      return;
    }

    if (command.includes('çıkış') || command.includes('çıkış yap')) {
      ttsService.speak('Çıkış yapılıyor');
      // Logout will be handled by the component
      if (onCommandRef.current) {
        onCommandRef.current({ type: 'logout', command });
      }
      return;
    }

    if (command.includes('gönder')) {
      ttsService.speak('Form gönderiliyor');
      if (onCommandRef.current) {
        onCommandRef.current({ type: 'submit', command });
      }
      return;
    }

    // Custom command handling
    if (onCommandRef.current) {
      onCommandRef.current({ type: 'custom', command });
    } else {
      console.log('❌ Tanınmayan komut:', command);
      ttsService.speak('Komut anlaşılamadı. Lütfen tekrar deneyin.');
    }
  }, []); // Artık hiç bağımlılık yok!

  // Recognition'ı sadece bir kez oluştur
  useEffect(() => {
    // Check if Speech Recognition is supported
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    
    if (!SpeechRecognition) {
      console.warn('❌ Speech Recognition bu tarayıcıda desteklenmiyor');
      setIsSupported(false);
      setError('Speech Recognition bu tarayıcıda desteklenmiyor. Chrome veya Edge kullanın.');
      return;
    }

    setIsSupported(true);
    console.log('✅ Speech Recognition destekleniyor');
    
    const recognitionInstance = new SpeechRecognition();
    recognitionInstance.continuous = false;
    recognitionInstance.lang = 'tr-TR';
    recognitionInstance.interimResults = false;
    recognitionInstance.maxAlternatives = 3;

    recognitionInstance.onstart = () => {
      console.log('🎤 Mikrofon başlatıldı - konuşmaya başlayabilirsiniz');
      setError('');
    };

    // onresult handler'ı closure içinde handleVoiceCommand kullanır
    // handleVoiceCommand stable olduğu için sorun olmaz
    recognitionInstance.onresult = (event) => {
      const speechResult = event.results[0][0].transcript.toLowerCase();
      const confidence = event.results[0][0].confidence;
      console.log('🎯 Algılanan metin:', speechResult, '(güven:', confidence + ')');
      
      setTranscript(speechResult);
      setError('');
      handleVoiceCommand(speechResult);
    };

    recognitionInstance.onerror = (event) => {
      console.error('❌ Speech recognition hatası:', event.error);
      setIsListening(false);
      
      let errorMessage = '';
      if (event.error === 'no-speech') {
        errorMessage = 'Ses algılanamadı. Lütfen daha yüksek sesle konuşun.';
        ttsService.speak(errorMessage);
      } else if (event.error === 'not-allowed') {
        errorMessage = 'Mikrofon izni reddedildi. Lütfen tarayıcı ayarlarından mikrofon iznini verin.';
        ttsService.speak(errorMessage);
      } else if (event.error === 'network') {
        errorMessage = 'Ağ hatası. İnternet bağlantınızı kontrol edin.';
        ttsService.speak(errorMessage);
      } else if (event.error === 'aborted') {
        errorMessage = 'Mikrofon dinleme iptal edildi.';
      } else {
        errorMessage = `Hata: ${event.error}`;
        ttsService.speak('Bir hata oluştu.');
      }
      setError(errorMessage);
    };

    recognitionInstance.onend = () => {
      console.log('🛑 Mikrofon durdu');
      setIsListening(false);
    };

    recognitionRef.current = recognitionInstance;
    setIsSupported(true);

    return () => {
      try {
        if (recognitionRef.current) {
          recognitionRef.current.stop();
        }
      } catch (e) {
        // Ignore
      }
    };
  }, []); // Boş bağımlılık - sadece mount'ta çalışsın

  const startListening = useCallback(() => {
    console.log('🎤 startListening çağrıldı - enabled:', enabled);
    if (!enabled) {
      const msg = 'Sesli komut modu etkin değil';
      console.warn('⚠️', msg);
      ttsService.speak(msg).catch(() => {});
      return;
    }

    if (!recognitionRef.current) {
      const msg = 'Tarayıcınız sesli komut özelliğini desteklemiyor';
      console.error('❌', msg);
      ttsService.speak(msg);
      return;
    }

    if (!isListening) {
      try {
        console.log('🎤 Mikrofon başlatılıyor...');
        setTranscript('');
        setError('');
        recognitionRef.current.start();
        setIsListening(true);
        ttsService.speak('Dinliyorum');
      } catch (error) {
        console.error('❌ Mikrofon başlatma hatası:', error);
        const msg = 'Mikrofon başlatılamadı. Lütfen tekrar deneyin.';
        setError(msg);
        ttsService.speak(msg);
      }
    }
  }, [isListening, enabled]);

  const stopListening = useCallback(() => {
    if (recognitionRef.current && isListening) {
      recognitionRef.current.stop();
      setIsListening(false);
    }
  }, [isListening]);

  return {
    isListening,
    transcript,
    isSupported,
    error,
    startListening,
    stopListening,
    tts: ttsService
  };
};

/**
 * Hook for form voice commands
 */
export const useFormVoiceCommands = (formState, setFormState, categories = []) => {
  // Ref ile categories'i tutarak closure probleminden kurtulalım
  const categoriesRef = useRef(categories);
  const setFormStateRef = useRef(setFormState);
  
  // Her render'da güncelle
  useEffect(() => {
    categoriesRef.current = categories;
    setFormStateRef.current = setFormState;
  }, [categories, setFormState]);
  
  const handleCommand = useCallback(({ type, command }) => {
    console.log('📝 Form komutu:', command);
    console.log('📦 Mevcut kategoriler:', categoriesRef.current.length);
    
    if (type === 'custom') {
      // Parse form field commands
      // "ihlal türü: {text}" veya "ihlal türü {text}"
      if (command.includes('ihlal türü') || command.includes('kategori')) {
        // İki nokta üst üste varsa onu kullan, yoksa "ihlal türü" veya "kategori" kelimesinden sonrasını al
        let value = '';
        if (command.includes(':')) {
          value = command.split(':')[1]?.trim();
        } else if (command.includes('ihlal türü')) {
          value = command.replace('ihlal türü', '').trim();
        } else if (command.includes('kategori')) {
          value = command.replace('kategori', '').trim();
        }
        
        if (value) {
          console.log('🔍 Aranan değer:', value);
          
          // Kategori ismiyle eşleştir
          const matchedCategory = categoriesRef.current.find(cat => {
            const catNameLower = cat.name.toLowerCase();
            const valueLower = value.toLowerCase();
            
            // Tam eşleşme
            if (catNameLower === valueLower) return true;
            
            // Kategori adı değeri içeriyor
            if (catNameLower.includes(valueLower)) return true;
            
            // Değer kategori adını içeriyor
            if (valueLower.includes(catNameLower)) return true;
            
            // İlk 3 kelime eşleşiyor mu?
            const catWords = catNameLower.split(' ').slice(0, 3);
            const valueWords = valueLower.split(' ').slice(0, 3);
            const matchCount = catWords.filter(w => valueWords.includes(w)).length;
            if (matchCount >= 2) return true;
            
            return false;
          });
          
          if (matchedCategory) {
            console.log('✅ Kategori eşleşti:', matchedCategory.name);
            setFormStateRef.current(prev => ({ ...prev, categoryId: matchedCategory.id }));
            ttsService.speak(`İhlal türü ${matchedCategory.name} olarak seçildi`);
          } else {
            console.log('⚠️ Kategori eşleşmedi. Aranan:', value);
            console.log('📋 Mevcut kategoriler:', categoriesRef.current.map(c => c.name));
            ttsService.speak('Kategori bulunamadı. Lütfen menüden seçiniz.');
          }
        }
        return;
      }

      // "açıklama: {text}" veya "açıklama {text}"
      if (command.includes('açıklama')) {
        let value = '';
        if (command.includes(':')) {
          value = command.split(':')[1]?.trim();
        } else {
          value = command.replace('açıklama', '').trim();
        }
        
        if (value) {
          console.log('✅ Açıklama eklendi:', value);
          setFormStateRef.current(prev => ({ ...prev, description: value }));
          ttsService.speak('Açıklama eklendi');
        }
        return;
      }

      // "adres: {text}" veya "adres {text}"
      if (command.includes('adres')) {
        let value = '';
        if (command.includes(':')) {
          value = command.split(':')[1]?.trim();
        } else {
          value = command.replace('adres', '').trim();
        }
        
        if (value) {
          console.log('✅ Adres eklendi:', value);
          setFormStateRef.current(prev => ({ ...prev, addressText: value }));
          ttsService.speak('Adres eklendi');
        }
        return;
      }
    }

    return null;
  }, []); // Boş bağımlılık - ref'ler kullanıyoruz

  return useVoiceControl({ onCommand: handleCommand, enabled: true });
};

export default useVoiceControl;

