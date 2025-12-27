/**
 * Firebase Violation Categories Setup Script
 * 
 * Bu script Firebase Firestore'a ihlal kategorilerini otomatik olarak ekler.
 * 
 * Kullanım: npm run setup:categories
 */

import { initializeApp } from 'firebase/app';
import { getFirestore, collection, addDoc, getDocs } from 'firebase/firestore';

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
const db = getFirestore(app);

// Violation categories
const CATEGORIES = [
  {
    name: 'Kaldırım rampası önü park',
    description: 'Kaldırım rampası önüne yapılan park ihlali'
  },
  {
    name: 'Engelli rampasının kapatılması',
    description: 'Engelli rampasının erişime kapatılması'
  },
  {
    name: 'Engelli park alanına uygunsuz park',
    description: 'Engelli park alanına izinsiz park edilmesi'
  },
  {
    name: 'Yaya geçidi önü park',
    description: 'Yaya geçidi önüne park edilmesi'
  },
  {
    name: 'Kaldırım üstü park',
    description: 'Kaldırım üzerine araç park edilmesi'
  }
];

/**
 * Check if categories already exist
 */
async function checkExistingCategories() {
  const querySnapshot = await getDocs(collection(db, 'violation_categories'));
  return querySnapshot.size;
}

/**
 * Setup violation categories
 */
async function setupCategories() {
  console.log('🚀 İhlal Kategorileri Kurulumu Başlıyor...\n');
  console.log('=' .repeat(60));
  
  // Check Firebase config
  if (!firebaseConfig.apiKey) {
    console.error('\n❌ HATA: Firebase yapılandırması bulunamadı!');
    console.error('   .env dosyasını oluşturup Firebase bilgilerini ekleyin.\n');
    process.exit(1);
  }
  
  console.log(`📦 Proje: ${firebaseConfig.projectId}`);
  
  try {
    // Check if categories already exist
    const existingCount = await checkExistingCategories();
    
    if (existingCount > 0) {
      console.log(`\n⚠️  Dikkat: ${existingCount} kategori zaten mevcut!`);
      console.log('   Yeni kategoriler eklenecek (mevcut kategoriler korunacak).\n');
    }
    
    console.log(`📝 ${CATEGORIES.length} kategori eklenecek...\n`);
    
    // Add each category
    let addedCount = 0;
    for (const category of CATEGORIES) {
      console.log(`📌 Ekleniyor: ${category.name}`);
      await addDoc(collection(db, 'violation_categories'), category);
      addedCount++;
      console.log(`   ✅ Eklendi\n`);
    }
    
    console.log('=' .repeat(60));
    console.log(`\n✅ ${addedCount} kategori başarıyla eklendi!`);
    console.log('\n📋 EKLENEN KATEGORİLER:');
    console.log('─'.repeat(60));
    
    CATEGORIES.forEach((cat, index) => {
      console.log(`\n${index + 1}. ${cat.name}`);
      console.log(`   ${cat.description}`);
    });
    
    console.log('\n' + '─'.repeat(60));
    console.log('\n✨ Kurulum tamamlandı!\n');
    
  } catch (error) {
    console.error('\n❌ Hata:', error.message);
    throw error;
  }
}

/**
 * Run the setup
 */
setupCategories()
  .then(() => {
    console.log('✅ Script başarıyla tamamlandı');
    process.exit(0);
  })
  .catch((error) => {
    console.error('\n❌ Script hatası:', error);
    process.exit(1);
  });

