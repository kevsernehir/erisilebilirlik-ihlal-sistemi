import { createContext, useContext, useState, useEffect } from 'react';
import { onAuthStateChanged } from 'firebase/auth';
import { auth } from '../services/firebase';
import { getUserById } from '../services/db';
import ttsService from '../utils/tts';

const AuthContext = createContext({});

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within AuthProvider');
  }
  return context;
};

export const AuthProvider = ({ children }) => {
  const [currentUser, setCurrentUser] = useState(null);
  const [userProfile, setUserProfile] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      setCurrentUser(user);
      
      if (user) {
        try {
          const profile = await getUserById(user.uid);
          setUserProfile(profile);
          
          // Kullanıcı profilindeki ttsEnabled durumuna göre TTS'yi aç/kapat
          if (profile?.ttsEnabled) {
            ttsService.setEnabled(true);
            console.log('✅ TTS etkinleştirildi - Kullanıcı:', profile?.fullName || 'Bilinmiyor');
          } else {
            ttsService.setEnabled(false);
            console.log('❌ TTS devre dışı bırakıldı - Kullanıcı:', profile?.fullName || 'Bilinmiyor');
          }
        } catch (error) {
          console.error('Error fetching user profile:', error);
          setUserProfile(null);
          ttsService.setEnabled(false);
        }
      } else {
        setUserProfile(null);
        // Kullanıcı logout olduğunda TTS'yi kapat
        ttsService.setEnabled(false);
      }
      
      setLoading(false);
    });

    return unsubscribe;
  }, []);

  const value = {
    currentUser,
    userProfile,
    loading,
    isAdmin: userProfile?.role === 'Admin',
    isStaff: userProfile?.role === 'Staff',
    isUser: userProfile?.role === 'User'
  };

  return (
    <AuthContext.Provider value={value}>
      {!loading && children}
    </AuthContext.Provider>
  );
};

