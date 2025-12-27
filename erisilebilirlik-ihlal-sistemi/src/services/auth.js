import { 
  createUserWithEmailAndPassword, 
  signInWithEmailAndPassword, 
  signOut,
  sendPasswordResetEmail,
  updateProfile
} from 'firebase/auth';
import { auth, secondaryAuth } from './firebase';
import { createUser, getUserById } from './db';

/**
 * Register a new user
 */
export const registerUser = async (email, password, fullName, phone, ttsEnabled = false, role = 'User') => {
  try {
    const userCredential = await createUserWithEmailAndPassword(auth, email, password);
    const user = userCredential.user;

    // Update display name
    await updateProfile(user, { displayName: fullName });

    // Create user document in Firestore
    await createUser({
      id: user.uid,
      email: user.email,
      fullName,
      phone,
      role: role, // Parametre olarak alınan role
      isActive: true,
      ttsEnabled: ttsEnabled,
      voiceEnabled: ttsEnabled, // voiceEnabled de aynı değeri alsın
      preferredLanguage: 'tr',
      createdAt: new Date()
    });

    return user;
  } catch (error) {
    console.error('Registration error:', error);
    throw error;
  }
};

/**
 * Sign in existing user
 */
export const loginUser = async (email, password) => {
  try {
    const userCredential = await signInWithEmailAndPassword(auth, email, password);
    return userCredential.user;
  } catch (error) {
    console.error('Login error:', error);
    throw error;
  }
};

/**
 * Sign out current user
 */
export const logoutUser = async () => {
  try {
    await signOut(auth);
  } catch (error) {
    console.error('Logout error:', error);
    throw error;
  }
};

/**
 * Send password reset email
 */
export const resetPassword = async (email) => {
  try {
    await sendPasswordResetEmail(auth, email);
  } catch (error) {
    console.error('Password reset error:', error);
    throw error;
  }
};

/**
 * Get current user with full profile
 */
export const getCurrentUserProfile = async (uid) => {
  try {
    return await getUserById(uid);
  } catch (error) {
    console.error('Get user profile error:', error);
    throw error;
  }
};

/**
 * Create staff/admin user without affecting current user session
 * Uses secondary auth instance to prevent auto-login
 */
export const createStaffUser = async (email, password, fullName, phone, role = 'Staff') => {
  try {
    // İkinci auth instance ile kullanıcı oluştur
    const userCredential = await createUserWithEmailAndPassword(secondaryAuth, email, password);
    const user = userCredential.user;

    // Create user document in Firestore
    await createUser({
      id: user.uid,
      email: user.email,
      fullName,
      phone,
      role: role,
      isActive: true,
      ttsEnabled: false,
      voiceEnabled: false,
      preferredLanguage: 'tr',
      createdAt: new Date()
    });

    // İkinci auth'dan çıkış yap (ana oturumu etkilemez)
    await signOut(secondaryAuth);

    return user;
  } catch (error) {
    console.error('Create staff user error:', error);
    throw error;
  }
};

