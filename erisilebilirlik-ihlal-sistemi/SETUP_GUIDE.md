# Firebase Kurulum ve Yapılandırma Kılavuzu

Bu belge, projenin Firebase ortamında çalışması için gereken adımları detaylı olarak açıklar.

## 1. Firebase Projesi Oluşturma

1. [Firebase Console](https://console.firebase.google.com/) adresine gidin
2. "Add project" / "Proje ekle" butonuna tıklayın
3. Proje adı girin: "Erisilebilirlik İhlal Sistemi"
4. Google Analytics'i etkinleştirin (opsiyonel)
5. "Create project" / "Proje oluştur" butonuna tıklayın

## 2. Authentication Kurulumu

1. Firebase Console'da projenizi açın
2. Sol menüden "Authentication" seçin
3. "Get started" / "Başla" butonuna tıklayın
4. "Sign-in method" sekmesine gidin
5. "Email/Password" seçeneğini etkinleştirin
6. "Email link (passwordless sign-in)" seçeneğini devre dışı bırakın

## 3. Firestore Database Kurulumu

1. Sol menüden "Firestore Database" seçin
2. "Create database" / "Veritabanı oluştur" butonuna tıklayın
3. "Start in production mode" seçin (güvenlik kurallarını sonra ekleyeceğiz)
4. Sunucu konumunu seçin (örn: europe-west1)
5. "Enable" / "Etkinleştir" butonuna tıklayın

### Firestore Güvenlik Kurallarını Yükleme

1. Firestore Database sayfasında "Rules" sekmesine gidin
2. `firestore.rules` dosyasının içeriğini kopyalayın
3. Rules editörüne yapıştırın
4. "Publish" / "Yayınla" butonuna tıklayın

## 4. Storage Kurulumu

1. Sol menüden "Storage" seçin
2. "Get started" / "Başla" butonuna tıklayın
3. "Start in production mode" seçin
4. Sunucu konumunu seçin (Firestore ile aynı bölge önerilir)
5. "Done" / "Tamam" butonuna tıklayın

### Storage Güvenlik Kurallarını Yükleme

1. Storage sayfasında "Rules" sekmesine gidin
2. `storage.rules` dosyasının içeriğini kopyalayın
3. Rules editörüne yapıştırın
4. "Publish" / "Yayınla" butonuna tıklayın

## 5. Web App Yapılandırması

1. Firebase Console ana sayfasında, proje ayarlarına gidin (⚙️ simgesi)
2. "Your apps" / "Uygulamalarınız" bölümünde "</>" (Web) simgesine tıklayın
3. App nickname girin: "Erisilebilirlik Web App"
4. "Register app" / "Uygulamayı kaydet" butonuna tıklayın
5. Firebase SDK configuration bilgilerini kopyalayın

### .env Dosyası Oluşturma

Proje kök dizininde `.env` dosyası oluşturun ve aşağıdaki bilgileri ekleyin:

```env
VITE_FIREBASE_API_KEY=your_api_key_here
VITE_FIREBASE_AUTH_DOMAIN=your_project_id.firebaseapp.com
VITE_FIREBASE_PROJECT_ID=your_project_id
VITE_FIREBASE_STORAGE_BUCKET=your_project_id.appspot.com
VITE_FIREBASE_MESSAGING_SENDER_ID=your_sender_id
VITE_FIREBASE_APP_ID=your_app_id
```

## 6. İlk Veri Girişi (Seed Data)

### Violation Categories Ekleme

Firestore Console'da manuel olarak şu kategorileri ekleyin:

**Collection:** `violation_categories`

**Document 1:**
```json
{
  "name": "Kaldırım rampası önü park",
  "description": "Kaldırım rampası önüne yapılan park ihlali"
}
```

**Document 2:**
```json
{
  "name": "Engelli rampasının kapatılması",
  "description": "Engelli rampasının erişime kapatılması"
}
```

**Document 3:**
```json
{
  "name": "Engelli park alanına uygunsuz park",
  "description": "Engelli park alanına izinsiz park edilmesi"
}
```

**Document 4:**
```json
{
  "name": "Yaya geçidi önü park",
  "description": "Yaya geçidi önüne park edilmesi"
}
```

**Document 5:**
```json
{
  "name": "Kaldırım üstü park",
  "description": "Kaldırım üzerine araç park edilmesi"
}
```

### Demo Kullanıcılar Oluşturma

#### Admin Kullanıcı

1. Web uygulamasında `/register` sayfasına gidin
2. Aşağıdaki bilgilerle kayıt olun:
   - Ad Soyad: Admin User
   - E-posta: admin@test.com
   - Telefon: 0555 000 00 01
   - Şifre: admin123

3. Firestore Console'da `users` koleksiyonuna gidin
4. admin@test.com kullanıcısını bulun
5. `role` alanını `"Admin"` olarak değiştirin

#### Staff Kullanıcı

1. Web uygulamasında `/register` sayfasına gidin
2. Aşağıdaki bilgilerle kayıt olun:
   - Ad Soyad: Staff User
   - E-posta: staff@test.com
   - Telefon: 0555 000 00 02
   - Şifre: staff123

3. Firestore Console'da `users` koleksiyonuna gidin
4. staff@test.com kullanıcısını bulun
5. `role` alanını `"Staff"` olarak değiştirin

#### User Kullanıcı

1. Web uygulamasında `/register` sayfasına gidin
2. Aşağıdaki bilgilerle kayıt olun:
   - Ad Soyad: Test User
   - E-posta: user@test.com
   - Telefon: 0555 000 00 03
   - Şifre: user123

(Varsayılan rol zaten "User" olarak atanır)

## 7. Test Etme

### User (Vatandaş) Testi

1. `user@test.com` ile giriş yapın
2. "Yeni Bildirim" butonuna tıklayın
3. Bildirim formunu doldurun:
   - Kategori seçin
   - Açıklama yazın
   - Fotoğraf yükleyin (opsiyonel)
   - Adres bilgilerini girin
4. "Bildirim Gönder" butonuna tıklayın
5. "Bildirimlerim" sayfasında yeni bildirimi görmelisiniz

### Admin Testi

1. Çıkış yapın ve `admin@test.com` ile giriş yapın
2. "Tüm Bildirimler" sayfasında kullanıcının oluşturduğu bildirimi görmelisiniz
3. Bildirime tıklayın ve detaylarını inceleyin
4. "Personel Ata" bölümünden staff kullanıcısını seçin
5. "Personele Ata" butonuna tıklayın
6. Durum "EkipYönlendirildi" olarak değişmeli

### Staff Testi

1. Çıkış yapın ve `staff@test.com` ile giriş yapın
2. "Görevlerim" sayfasında size atanan görevi görmelisiniz
3. Göreve tıklayın
4. "Durum Güncelle" bölümünden "Müdahale Edildi" seçin
5. Not ekleyin: "Sahaya gidildi, işlem başlatıldı"
6. "Güncelle" butonuna tıklayın
7. Tekrar "Çözüldü" olarak güncelleyin

### User Değerlendirme Testi

1. Çıkış yapın ve `user@test.com` ile tekrar giriş yapın
2. Bildiriminizin durumu "Çözüldü" olmalı
3. Detay sayfasında değerlendirme formu görünmeli
4. Yıldız verin ve yorum ekleyin
5. "Değerlendirmeyi Gönder" butonuna tıklayın

## 8. Sesli Komut Testi

1. Modern bir tarayıcıda (Chrome veya Edge önerilir) uygulamayı açın
2. Sağ altta 🔇 butonuna tıklayarak sesli modu etkinleştirin
3. 🎤 mikrofon butonuna tıklayın
4. "Yeni bildirim oluştur" deyin
5. Yeni bildirim sayfasına yönlendirilmelisiniz

## 9. Analitik Testi

1. Admin hesabıyla giriş yapın
2. "Raporlar" menüsüne tıklayın
3. İstatistikleri ve grafikleri görmelisiniz:
   - Toplam bildirim sayısı
   - Durum dağılımı
   - Kategori dağılımı
   - Ortalama çözüm süresi

## 10. Personel Yönetimi Testi

1. Admin hesabıyla "Personel Yönetimi" sayfasına gidin
2. "Yeni Personel Ekle" butonuna tıklayın
3. Yeni bir staff kullanıcısı ekleyin:
   - Ad Soyad: Saha Ekibi 2
   - E-posta: staff2@test.com
   - Telefon: 0555 000 00 04
   - Şifre: staff123
   - Rol: Personel
4. "Personel Ekle" butonuna tıklayın
5. Listede yeni personeli görmelisiniz
6. "Pasif Et" butonuna tıklayarak test edin

## 11. Mobil Test

1. Tarayıcınızın developer tools'unu açın (F12)
2. Device toolbar'ı etkinleştirin (Ctrl+Shift+M)
3. Farklı cihaz boyutlarını test edin:
   - iPhone SE
   - iPhone 12 Pro
   - iPad
   - Galaxy S20

## Sorun Giderme

### "Permission denied" Hatası

- Firestore ve Storage güvenlik kurallarının doğru yüklendiğinden emin olun
- Kullanıcının `isActive` alanının `true` olduğunu kontrol edin

### Sesli Komut Çalışmıyor

- HTTPS veya localhost üzerinde çalıştığınızdan emin olun
- Tarayıcınızın mikrofon iznini verdiğinizi kontrol edin
- Chrome veya Edge kullanın (Firefox ve Safari'de destek sınırlı)

### Fotoğraf Yüklenmiyor

- Dosya boyutunun 5MB'dan küçük olduğundan emin olun
- Dosya formatının JPG veya PNG olduğunu kontrol edin
- Storage güvenlik kurallarının doğru olduğundan emin olun

### Authentication Hatası

- `.env` dosyasındaki Firebase config bilgilerini kontrol edin
- Firebase Console'da Email/Password authentication'ın etkin olduğundan emin olun

## İletişim

Kurulum sırasında sorun yaşarsanız, lütfen proje dokümantasyonunu kontrol edin veya destek ekibi ile iletişime geçin.

