# Erişilebilirlik İhlal Bildirim ve Takip Sistemi

Vatandaşların kaldırım, rampa, yaya geçidi ve diğer erişilebilirlik ihlallerini belediyeye bildirebilmesi ve takip edebilmesi için geliştirilmiş modern bir web uygulaması.

## 📋 İçindekiler

- [Özellikler](#-özellikler)
- [Teknolojiler](#-teknolojiler)
- [Kurulum](#-kurulum)
- [Kullanım](#-kullanım)
- [Roller ve Yetkiler](#-roller-ve-yetkiler)
- [Proje Yapısı](#-proje-yapısı)
- [Firebase Yapılandırması](#-firebase-yapılandırması)
- [Sesli Komutlar](#-sesli-komutlar)
- [Demo Hesaplar](#-demo-hesaplar)

## 🚀 Özellikler

### Genel Özellikler
- ✅ Rol tabanlı erişim kontrolü (User, Staff, Admin)
- ✅ Firebase Authentication ile güvenli giriş/kayıt
- ✅ Firestore ile gerçek zamanlı veri yönetimi
- ✅ Firebase Storage ile fotoğraf yükleme
- ✅ Responsive tasarım (mobil uyumlu)
- ✅ Türkçe sesli komut desteği (Speech Recognition API)
- ✅ Türkçe sesli geri bildirim (Text-to-Speech API)

### Kullanıcı (Vatandaş) Özellikleri
- Erişilebilirlik ihlali bildirimi oluşturma
- Fotoğraf ve detaylı adres bilgisi ekleme
- Bildirim durumunu takip etme
- İşlem geçmişini görüntüleme
- Çözüm sonrası değerlendirme (1-5 yıldız + yorum)

### Admin (Belediye Yetkilisi) Özellikleri
- Tüm bildirimleri görüntüleme ve filtreleme
- Bildirimleri inceleme ve durum güncelleme
- Personel atama
- Personel yönetimi (ekleme/pasif etme)
- Analitik raporlar ve istatistikler

### Staff (Saha Ekibi) Özellikleri
- Atanan görevleri görüntüleme
- Görev durumu güncelleme
- Not ve açıklama ekleme
- Sahaya müdahale kaydı oluşturma

## 🛠️ Teknolojiler

- **Frontend:** React 18 + Vite
- **Routing:** React Router v6
- **Backend:** Firebase (Authentication, Firestore, Storage)
- **Styling:** Vanilla CSS (inline styles)
- **Voice:** Web Speech API (SpeechRecognition, SpeechSynthesis)

## 📦 Kurulum

### Gereksinimler
- Node.js (v16 veya üzeri)
- npm veya yarn
- Firebase hesabı

### Adımlar

1. **Projeyi klonlayın veya indirin**
```bash
cd erisilebilirlik-ihlal-sistemi
```

2. **Bağımlılıkları yükleyin**
```bash
npm install
```

3. **Firebase projesi oluşturun**
   - [Firebase Console](https://console.firebase.google.com/) adresine gidin
   - Yeni bir proje oluşturun
   - Authentication'ı etkinleştirin (Email/Password)
   - Firestore Database oluşturun
   - Storage'ı etkinleştirin

4. **Ortam değişkenlerini yapılandırın**

`.env` dosyası oluşturun:
```env
VITE_FIREBASE_API_KEY=your_api_key_here
VITE_FIREBASE_AUTH_DOMAIN=your_auth_domain_here
VITE_FIREBASE_PROJECT_ID=your_project_id_here
VITE_FIREBASE_STORAGE_BUCKET=your_storage_bucket_here
VITE_FIREBASE_MESSAGING_SENDER_ID=your_messaging_sender_id_here
VITE_FIREBASE_APP_ID=your_app_id_here
```

5. **Firebase güvenlik kurallarını uygulayın**

Firestore Rules (`firestore.rules`):
```bash
firebase deploy --only firestore:rules
```

Storage Rules (`storage.rules`):
```bash
firebase deploy --only storage:rules
```

6. **Demo verileri ve kullanıcıları otomatik oluşturun** 🚀

**EN KOLAY YÖNTEM - Tarayıcıdan Kurulum (ÖNERİLEN):**

1. Uygulamayı başlatın: `npm run dev`
2. Tarayıcıda `http://localhost:3000/setup` adresine gidin
3. "Kurulumu Başlat" butonuna tıklayın
4. Tamamdır! 🎉

Bu otomatik olarak:
- ✅ 5 ihlal kategorisini Firestore'a ekler
- ✅ 3 demo kullanıcı oluşturur (Admin, Staff, User)
- ✅ Gerçek zamanlı log gösterir

**Demo Kullanıcılar:**
- 👨‍💼 Admin: admin@demo.com / admin123
- 👷 Saha: saha@demo.com / saha123
- 👤 Vatandaş: vatandas@demo.com / user123

> 💡 **Alternatif:** Terminal komutu `npm run setup:all` veya manuel kurulum için `scripts/README.md` dosyasına bakın.

7. **Uygulamayı başlatın**
```bash
npm run dev
```

Uygulama varsayılan olarak `http://localhost:3000` adresinde çalışacaktır.

## 🎯 Kullanım

### İlk Kullanıcı Oluşturma

1. Kayıt sayfasından (`/register`) yeni bir hesap oluşturun
2. Varsayılan olarak "User" rolü atanır
3. Admin hesabı oluşturmak için Firestore'da manuel olarak `role` alanını "Admin" olarak değiştirin
4. Staff hesabı için de aynı şekilde `role` alanını "Staff" olarak değiştirin

### Workflow

**1. Vatandaş Bildirimi Oluşturur:**
- Yeni Bildirim sayfasına gider
- İhlal türünü seçer
- Açıklama yazar
- Fotoğraf yükler (opsiyonel ama önerilir)
- Adres bilgilerini girer
- Bildirimi gönderir

**2. Admin İnceler ve Atar:**
- Tüm Bildirimler sayfasından bildirimi görür
- Bildirimi inceler
- Uygun görürse bir personele atar
- Durum otomatik olarak "EkipYönlendirildi" olur

**3. Personel Müdahale Eder:**
- Görevlerim sayfasından atanan görevi görür
- Sahaya gider
- "Müdahale Edildi" durumuna günceller
- İşlem tamamlandığında "Çözüldü" olarak işaretler

**4. Vatandaş Değerlendirir:**
- Bildirim "Çözüldü" durumuna gelince değerlendirme formu görünür
- 1-5 yıldız puan verir
- Yorum ekleyebilir (opsiyonel)

## 👥 Roller ve Yetkiler

### User (Vatandaş)
- ✅ Yeni bildirim oluşturma
- ✅ Kendi bildirimlerini görüntüleme
- ✅ Bildirim durumunu takip etme
- ✅ Değerlendirme yapma
- ❌ Başkalarının bildirimlerini görme
- ❌ Personel yönetimi

### Staff (Saha Ekibi)
- ✅ Kendine atanan görevleri görüntüleme
- ✅ Görev durumunu güncelleme
- ✅ Not ve açıklama ekleme
- ❌ Başka personele ait görevleri görme
- ❌ Personel yönetimi
- ❌ Analitik raporlar

### Admin (Belediye Yetkilisi)
- ✅ Tüm bildirimleri görüntüleme ve filtreleme
- ✅ Bildirimleri inceleme
- ✅ Personele görev atama
- ✅ Durum güncelleme
- ✅ Personel ekleme/pasif etme
- ✅ Analitik raporlar ve istatistikler
- ✅ Tüm yetkilere sahip

## 📁 Proje Yapısı

```
erisilebilirlik-ihlal-sistemi/
├── public/
├── src/
│   ├── components/          # Paylaşılan componentler
│   │   ├── Layout.jsx
│   │   ├── ProtectedRoute.jsx
│   │   ├── StatusBadge.jsx
│   │   ├── LoadingSpinner.jsx
│   │   └── VoiceControlButton.jsx
│   ├── contexts/            # React Context'ler
│   │   └── AuthContext.jsx
│   ├── hooks/               # Custom hooks
│   │   └── useVoiceControl.js
│   ├── pages/               # Sayfa componentleri
│   │   ├── Login.jsx
│   │   ├── Register.jsx
│   │   ├── Home.jsx
│   │   ├── user/
│   │   │   ├── UserReports.jsx
│   │   │   ├── NewReport.jsx
│   │   │   └── ReportDetail.jsx
│   │   ├── admin/
│   │   │   ├── AdminReports.jsx
│   │   │   ├── AdminReportDetail.jsx
│   │   │   ├── AdminStaff.jsx
│   │   │   └── AdminAnalytics.jsx
│   │   └── staff/
│   │       ├── StaffTasks.jsx
│   │       └── StaffTaskDetail.jsx
│   ├── services/            # Firebase servisleri
│   │   ├── firebase.js
│   │   ├── auth.js
│   │   ├── db.js
│   │   └── storage.js
│   ├── utils/               # Yardımcı fonksiyonlar
│   │   └── tts.js
│   ├── App.jsx              # Ana uygulama
│   ├── main.jsx             # Entry point
│   └── index.css            # Global stiller
├── firestore.rules          # Firestore güvenlik kuralları
├── storage.rules            # Storage güvenlik kuralları
├── package.json
├── vite.config.js
└── README.md
```

## 🔥 Firebase Yapılandırması

### Firestore Collections

**users**
```javascript
{
  id: string,              // Auth UID
  fullName: string,
  email: string,
  phone: string,
  role: 'User' | 'Staff' | 'Admin',
  isActive: boolean,
  ttsEnabled: boolean,
  voiceEnabled: boolean,
  preferredLanguage: 'tr',
  createdAt: timestamp
}
```

**violation_categories**
```javascript
{
  id: string,
  name: string,
  description: string
}
```

**reports**
```javascript
{
  id: string,
  userId: string,
  categoryId: string,
  description: string,
  photoUrl: string,
  photoPath: string,
  city: string,
  district: string,
  neighborhood: string,
  street: string,
  addressText: string,
  lat: number | null,
  lng: number | null,
  status: 'Yeni' | 'İnceleniyor' | 'EkipYönlendirildi' | 'MüdahaleEdildi' | 'Çözüldü' | 'Reddedildi',
  assignedStaffId: string,
  createdAt: timestamp,
  updatedAt: timestamp,
  closedAt: timestamp,
  satisfactionScore: number (1-5),
  satisfactionComment: string
}
```

**report_actions**
```javascript
{
  id: string,
  reportId: string,
  userId: string,
  actionType: 'StatusChange' | 'Comment' | 'Assignment' | 'VoiceCommandUsed',
  description: string,
  createdAt: timestamp
}
```

### Storage Structure
```
reports/
  └── {reportId}/
      └── original.jpg (or .png)
```

## 🗣️ Sesli Komutlar

### Genel Komutlar
- "ana sayfaya git" / "anasayfa" - Ana sayfaya yönlendirir
- "yeni bildirim oluştur" / "bildirim oluştur" - Yeni bildirim sayfasına gider
- "bildirimleri göster" / "bildirimler" - Bildirimler sayfasına gider
- "çıkış yap" / "çıkış" - Sistemden çıkış yapar

### Form Komutları
- "ihlal türü: {kategori adı}" - İhlal türünü seçer
- "açıklama: {metin}" - Açıklama alanını doldurur
- "adres: {metin}" - Adres bilgisini ekler
- "gönder" - Formu gönderir

### Sesli Modu Etkinleştirme
1. Sağ altta bulunan 🔊 butonuna tıklayın
2. Mikrofon butonu belirir
3. Mikrofon butonuna tıklayarak komut verin

**Not:** Sesli komut özelliği modern tarayıcılarda (Chrome, Edge) çalışır. Firefox ve Safari'de sınırlı destek olabilir.

## 🎭 Demo Hesaplar

Sistemi test etmek için aşağıdaki demo hesapları kullanabilirsiniz:

### Admin Hesabı
- **E-posta:** admin@test.com
- **Şifre:** admin123
- **Yetkiler:** Tüm yetkilere sahip

### Staff Hesabı
- **E-posta:** staff@test.com
- **Şifre:** staff123
- **Yetkiler:** Atanan görevleri görüntüleme ve güncelleme

### User Hesabı
- **E-posta:** user@test.com
- **Şifre:** user123
- **Yetkiler:** Bildirim oluşturma ve takip etme

**Not:** Bu demo hesapları Firebase'de manuel olarak oluşturulmalıdır.

## 🔒 Güvenlik

- ✅ Firebase Authentication ile güvenli kimlik doğrulama
- ✅ Firestore Security Rules ile rol tabanlı erişim kontrolü
- ✅ Storage Rules ile dosya yükleme güvenliği
- ✅ Frontend'de route guard'lar
- ✅ Backend'de veri validasyonu
- ✅ XSS ve CSRF koruması

## 📱 Responsive Tasarım

Uygulama tüm cihazlarda (mobil, tablet, masaüstü) sorunsuz çalışacak şekilde tasarlanmıştır:
- Mobil öncelikli tasarım
- Flexbox ve CSS Grid kullanımı
- Responsive navigation
- Touch-friendly butonlar

## 🚧 Gelecek Özellikler (Sprint 2+)

- 🗺️ Harita entegrasyonu (Google Maps / OpenStreetMap)
- 🔥 Isı haritası görselleştirmesi
- 📊 Gelişmiş analitikler ve grafikler
- 📧 E-posta bildirimleri
- 📱 Push notification desteği
- 🌐 Çoklu dil desteği
- 📥 PDF rapor oluşturma
- 🔍 Gelişmiş arama ve filtreleme

## 🐛 Bilinen Sorunlar

- Sesli komut özelliği bazı tarayıcılarda çalışmayabilir
- Safari'de Speech Recognition API desteği sınırlı
- Offline mode henüz desteklenmiyor

## 📄 Lisans

Bu proje eğitim amaçlı geliştirilmiştir.

## 👨‍💻 Geliştirici Notları

### Development
```bash
npm run dev
```

### Production Build
```bash
npm run build
```

### Preview Production Build
```bash
npm run preview
```

### Linting
```bash
npm run lint
```

## 📞 İletişim

Sorularınız için lütfen proje yöneticisi ile iletişime geçin.

---

**Sistem Analizi Dersi - 2024**

