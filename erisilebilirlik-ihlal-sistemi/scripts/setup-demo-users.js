/**
 * Firebase Demo Users Setup Script
 * 
 * Bu script Firebase projenize demo kullanıcıları otomatik olarak ekler.
 * 
 * Kullanım:
 * 1. Firebase Admin SDK için service account key indirin
 * 2. .env dosyasına Firebase bilgilerini ekleyin
 * 3. npm run setup:demo-users
 */

import { initializeApp } from 'firebase/app';
import { 
  getAuth, 
  createUserWithEmailAndPassword, 
  signInWithEmailAndPassword,
  signOut 
} from 'firebase/auth';
import { getFirestore, doc, setDoc, serverTimestamp } from 'firebase/firestore';

// Firebase config from environment variables
const firebaseConfig = {
  apiKey: process.env.VITE_FIREBASE_API_KEY,
  authDomain: process.env.VITE_FIREBASE_AUTH_DOMAIN,
  projectId: process.env.VITE_FIREBASE_PROJECT_ID,
  storageBucket: process.env.VITE_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: process.env.VITE_FIREBASE_MESSAGING_SENDER_ID,
  appId: process.env.VITE_FIREBASE_APP_ID
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getFirestore(app);

// Demo users configuration
const DEMO_USERS = [
  {
    email: 'admin@demo.com',
    password: 'admin123',
    fullName: 'Ahmet Yönetici',
    phone: '05551111111',
    role: 'Admin'
  },
  {
    email: 'saha@demo.com',
    password: 'saha123',
    fullName: 'Mehmet Saha',
    phone: '05552222222',
    role: 'Staff'
  },
  {
    email: 'vatandas@demo.com',
    password: 'user123',
    fullName: 'Ayşe Vatandaş',
    phone: '05553333333',
    role: 'User'
  }
];

/**
 * Create a user in Firebase Auth and Firestore
 */
async function createDemoUser(userData) {
  try {
    console.log(`\n📝 Oluşturuluyor: ${userData.email}...`);
    
    // Create user in Firebase Auth
    const userCredential = await createUserWithEmailAndPassword(
      auth,
      userData.email,
      userData.password
    );
    
    const user = userCredential.user;
    console.log(`✅ Authentication'da oluşturuldu (UID: ${user.uid})`);
    
    // Create user document in Firestore
    const userDoc = {
      fullName: userData.fullName,
      email: userData.email,
      phone: userData.phone,
      role: userData.role,
      isActive: true,
      ttsEnabled: false,
      voiceEnabled: false,
      preferredLanguage: 'tr',
      createdAt: serverTimestamp()
    };
    
    await setDoc(doc(db, 'users', user.uid), userDoc);
    console.log(`✅ Firestore'da oluşturuldu`);
    console.log(`   Role: ${userData.role}`);
    
    // Sign out after creating user
    await signOut(auth);
    
    return {
      success: true,
      email: userData.email,
      role: userData.role,
      uid: user.uid
    };
  } catch (error) {
    if (error.code === 'auth/email-already-in-use') {
      console.log(`⚠️  Kullanıcı zaten mevcut: ${userData.email}`);
      return {
        success: false,
        email: userData.email,
        error: 'already-exists'
      };
    }
    
    console.error(`❌ Hata: ${error.message}`);
    return {
      success: false,
      email: userData.email,
      error: error.message
    };
  }
}

/**
 * Main setup function
 */
async function setupDemoUsers() {
  console.log('🚀 Firebase Demo Kullanıcıları Kurulumu Başlıyor...\n');
  console.log('=' .repeat(60));
  
  // Check if Firebase is configured
  if (!firebaseConfig.apiKey) {
    console.error('\n❌ HATA: Firebase yapılandırması bulunamadı!');
    console.error('   .env dosyasını oluşturup Firebase bilgilerini ekleyin.');
    console.error('   Detaylar için QUICKSTART.md dosyasına bakın.\n');
    process.exit(1);
  }
  
  console.log(`📦 Proje: ${firebaseConfig.projectId}`);
  console.log(`📧 ${DEMO_USERS.length} kullanıcı oluşturulacak\n`);
  
  const results = [];
  
  // Create each demo user
  for (const userData of DEMO_USERS) {
    const result = await createDemoUser(userData);
    results.push(result);
    
    // Wait a bit between requests
    await new Promise(resolve => setTimeout(resolve, 1000));
  }
  
  // Print summary
  console.log('\n' + '='.repeat(60));
  console.log('\n📊 ÖZET:');
  console.log('='.repeat(60));
  
  const successful = results.filter(r => r.success).length;
  const failed = results.filter(r => !r.success).length;
  
  console.log(`\n✅ Başarılı: ${successful}`);
  console.log(`❌ Başarısız: ${failed}\n`);
  
  if (successful > 0) {
    console.log('🎉 Demo kullanıcılar oluşturuldu!\n');
    console.log('📋 GİRİŞ BİLGİLERİ:');
    console.log('─'.repeat(60));
    
    results.filter(r => r.success).forEach(result => {
      const user = DEMO_USERS.find(u => u.email === result.email);
      console.log(`\n${getRoleIcon(result.role)} ${result.role}:`);
      console.log(`   Email   : ${result.email}`);
      console.log(`   Şifre   : ${user.password}`);
    });
    
    console.log('\n' + '─'.repeat(60));
    console.log('\n🌐 Giriş için: http://localhost:3000/login\n');
  }
  
  console.log('✨ Kurulum tamamlandı!\n');
}

/**
 * Get emoji icon for role
 */
function getRoleIcon(role) {
  const icons = {
    'Admin': '👨‍💼',
    'Staff': '👷',
    'User': '👤'
  };
  return icons[role] || '👤';
}

/**
 * Run the setup
 */
setupDemoUsers()
  .then(() => {
    console.log('✅ Script başarıyla tamamlandı');
    process.exit(0);
  })
  .catch((error) => {
    console.error('\n❌ Script hatası:', error);
    process.exit(1);
  });

