# 🚀 Hızlı Başlangıç Kılavuzu

Bu kılavuz, projeyi 10 dakikada çalıştırmanızı sağlar.

## ⚡ 5 Adımda Başlangıç

### 1️⃣ Bağımlılıkları Yükle (1 dakika)

```bash
npm install
```

### 2️⃣ Firebase Projesi Oluştur (3 dakika)

1. [Firebase Console](https://console.firebase.google.com/) → "Add project"
2. Proje adı girin ve oluşturun
3. Authentication → "Get started" → "Email/Password" etkinleştirin
4. Firestore Database → "Create database" → "Start in production mode"
5. Storage → "Get started"

### 3️⃣ .env Dosyası Oluştur (1 dakika)

Proje kök dizininde `.env` dosyası oluşturun:

```env
VITE_FIREBASE_API_KEY=your_api_key_here
VITE_FIREBASE_AUTH_DOMAIN=your_project_id.firebaseapp.com
VITE_FIREBASE_PROJECT_ID=your_project_id
VITE_FIREBASE_STORAGE_BUCKET=your_project_id.appspot.com
VITE_FIREBASE_MESSAGING_SENDER_ID=your_sender_id
VITE_FIREBASE_APP_ID=your_app_id
```

**Firebase Config Bilgilerini Almak İçin:**
- Firebase Console → Project Settings (⚙️) → "Your apps" → Web app ekle
- Config bilgilerini kopyalayın

### 4️⃣ Demo Verilerini Otomatik Oluştur (30 saniye) 🚀

**EN KOLAY YÖNTEM - Tarayıcıdan (ÖNERİLEN):**

1. Tarayıcıda `http://localhost:3000/setup` adresine gidin
2. "Kurulumu Başlat" butonuna tıklayın
3. Canlı logları izleyin
4. Otomatik olarak giriş sayfasına yönlendirileceksiniz

Bu otomatik olarak:
- ✅ 5 ihlal kategorisini ekler
- ✅ 3 demo kullanıcı oluşturur (Admin, Staff, User)
- ✅ Gerçek zamanlı log gösterir

**Demo Kullanıcılar:**
- 👨‍💼 Admin: admin@demo.com / admin123
- 👷 Saha: saha@demo.com / saha123
- 👤 Vatandaş: vatandas@demo.com / user123

> 💡 **Alternatif:** Terminal komutu `npm run setup:all` veya giriş/kayıt sayfalarındaki "Demo Verileri Yükle" linkine tıklayın.

### 5️⃣ Uygulamayı Başlat (1 dakika)

```bash
npm run dev
```

Tarayıcınızda `http://localhost:3000` adresini açın.

## ✅ İlk Test (3 dakika)

### 1. Demo Kullanıcı ile Giriş Yap
1. `http://localhost:3000/login` sayfasına gidin
2. Vatandaş hesabı ile giriş yapın:
   - Email: `vatandas@demo.com`
   - Şifre: `user123`

### 2. İlk Bildirimi Oluştur
1. "Yeni Bildirim" butonuna tıklayın
2. Formu doldurun:
   - Kategori seçin
   - Açıklama yazın: "Test bildirimi"
   - Adres: İstanbul, Kadıköy, Test Sokak No:1
3. "Bildirim Gönder"

### 3. Bildirimi Görüntüle
1. "Bildirimlerim" sayfasına gidin
2. Az önce oluşturduğunuz bildirimi görün
3. Bildirime tıklayarak detayları inceleyin

## 🎯 Admin Panelini Test Et (1 dakika)

Demo kullanıcılar otomatik oluşturulduğu için hemen admin paneline erişebilirsiniz:

1. Çıkış yapın
2. Admin hesabı ile giriş yapın:
   - Email: `admin@demo.com`
   - Şifre: `admin123`
3. Artık admin paneline tam erişiminiz var! 🎉

## 🗣️ Sesli Komutları Test Et (1 dakika)

1. Chrome veya Edge kullandığınızdan emin olun
2. Sağ altta 🔇 butonuna tıklayın → 🔊 olacak
3. 🎤 mikrofon butonuna tıklayın
4. "yeni bildirim oluştur" deyin
5. Yeni bildirim sayfasına yönlendirileceksiniz!

## 📊 Güvenlik Kuralları (Opsiyonel - 2 dakika)

Firestore ve Storage güvenlik kurallarını uygulayın:

**Firestore:**
1. Firestore → Rules sekmesi
2. `firestore.rules` dosyasının içeriğini kopyalayın
3. Yapıştırın ve "Publish"

**Storage:**
1. Storage → Rules sekmesi
2. `storage.rules` dosyasının içeriğini kopyalayın
3. Yapıştırın ve "Publish"

## 🎉 Tamamlandı!

Artık sisteminiz çalışıyor! 

### Sonraki Adımlar:

1. **Daha Fazla Kullanıcı Ekle:**
   - Staff hesabı oluşturun
   - Admin panelinden personel ekleyin

2. **Tüm Özellikleri Test Edin:**
   - Admin panelini inceleyin
   - Personel atama yapın
   - Analitik raporları görün

3. **Dokümantasyonu Okuyun:**
   - README.md - Detaylı bilgi
   - SETUP_GUIDE.md - Kapsamlı kurulum
   - DEPLOYMENT.md - Production'a alma

## 🆘 Sorun mu Yaşıyorsunuz?

### "Firebase is not configured"
- `.env` dosyasını oluşturup oluşturmadığınızı kontrol edin
- Environment variable isimlerinin `VITE_` ile başladığından emin olun
- Development server'ı yeniden başlatın

### "Permission denied"
- Firestore ve Storage rules'u uyguladınız mı?
- Kullanıcının `isActive: true` olduğunu kontrol edin

### Sesli Komut Çalışmıyor
- Chrome veya Edge kullanın
- HTTPS veya localhost üzerinde olduğunuzdan emin olun
- Tarayıcıya mikrofon izni verdiğinizi kontrol edin

### Kategoriler Görünmüyor
- Firestore'da `violation_categories` collection'ını oluşturduğunuzdan emin olun
- 5 kategoriyi de eklediniz mi?

## 📚 Daha Fazla Bilgi

- **Detaylı Kurulum:** `SETUP_GUIDE.md`
- **Deployment:** `DEPLOYMENT.md`
- **Proje Özeti:** `PROJECT_SUMMARY.md`
- **Ana Dokümantasyon:** `README.md`

## 🎓 İpuçları

1. **Chrome DevTools kullanın** - Console'da hataları görebilirsiniz
2. **Firebase Console'u açık tutun** - Real-time data görebilirsiniz
3. **Sesli modu test edin** - Erişilebilirlik özelliğini deneyin
4. **Mobil görünümü test edin** - F12 → Device toolbar
5. **Farklı rollerle test edin** - User, Staff, Admin

Başarılar! 🚀

