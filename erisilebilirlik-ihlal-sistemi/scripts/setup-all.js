/**
 * Complete Firebase Setup Script
 * 
 * Bu script tüm Firebase kurulum adımlarını otomatik olarak yapar:
 * 1. İhlal kategorilerini ekler
 * 2. Demo kullanıcıları oluşturur
 * 
 * Kullanım: npm run setup:all
 */

import { spawn } from 'child_process';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

/**
 * Run a script
 */
function runScript(scriptName, description) {
  return new Promise((resolve, reject) => {
    console.log(`\n${'='.repeat(70)}`);
    console.log(`🚀 ${description}`);
    console.log('='.repeat(70));
    
    const scriptPath = join(__dirname, scriptName);
    const child = spawn('node', [scriptPath], {
      stdio: 'inherit',
      shell: true,
      env: process.env
    });
    
    child.on('close', (code) => {
      if (code === 0) {
        console.log(`\n✅ ${description} tamamlandı!`);
        resolve();
      } else {
        console.error(`\n❌ ${description} başarısız oldu (exit code: ${code})`);
        reject(new Error(`Script failed with code ${code}`));
      }
    });
    
    child.on('error', (error) => {
      console.error(`\n❌ Script çalıştırma hatası:`, error);
      reject(error);
    });
  });
}

/**
 * Main setup function
 */
async function setupAll() {
  console.log('\n' + '█'.repeat(70));
  console.log('█' + ' '.repeat(68) + '█');
  console.log('█  ERİŞİLEBİLİRLİK İHLAL SİSTEMİ - KOMPLE KURULUM  █'.padEnd(69) + '█');
  console.log('█' + ' '.repeat(68) + '█');
  console.log('█'.repeat(70));
  
  try {
    // Step 1: Setup categories
    await runScript('setup-categories.js', 'Adım 1/2: İhlal Kategorileri Kurulumu');
    
    // Wait a bit
    await new Promise(resolve => setTimeout(resolve, 2000));
    
    // Step 2: Setup demo users
    await runScript('setup-demo-users.js', 'Adım 2/2: Demo Kullanıcılar Kurulumu');
    
    // Success message
    console.log('\n' + '█'.repeat(70));
    console.log('█' + ' '.repeat(68) + '█');
    console.log('█  🎉 KURULUM BAŞARIYLA TAMAMLANDI!                              █');
    console.log('█' + ' '.repeat(68) + '█');
    console.log('█'.repeat(70));
    
    console.log('\n📝 SONRAKİ ADIMLAR:\n');
    console.log('1. Tarayıcınızda http://localhost:3000/login adresine gidin');
    console.log('2. Demo kullanıcılardan biriyle giriş yapın:');
    console.log('   - Admin: admin@demo.com / admin123');
    console.log('   - Saha: saha@demo.com / saha123');
    console.log('   - Vatandaş: vatandas@demo.com / user123');
    console.log('\n3. Sistemi test edin ve keyfini çıkarın! 🚀\n');
    
  } catch (error) {
    console.error('\n❌ Kurulum sırasında hata oluştu:', error.message);
    console.error('\n💡 Öneriler:');
    console.error('   - .env dosyasının doğru yapılandırıldığından emin olun');
    console.error('   - Firebase Console\'da Authentication ve Firestore\'un etkin olduğunu kontrol edin');
    console.error('   - Internet bağlantınızı kontrol edin');
    console.error('\n📚 Daha fazla bilgi için SETUP_GUIDE.md dosyasına bakın\n');
    process.exit(1);
  }
}

// Run the complete setup
setupAll()
  .then(() => {
    console.log('✅ Tüm kurulum adımları başarıyla tamamlandı!\n');
    process.exit(0);
  })
  .catch((error) => {
    console.error('❌ Kurulum hatası:', error);
    process.exit(1);
  });

