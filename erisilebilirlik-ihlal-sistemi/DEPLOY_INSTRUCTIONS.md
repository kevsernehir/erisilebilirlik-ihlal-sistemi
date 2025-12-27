# 🚀 Deployment Talimatları

Projeniz deploy için hazır! İşte adım adım yapmanız gerekenler:

## ✅ Hazırlık Tamamlandı

- ✅ `firebase.json` dosyası oluşturuldu
- ✅ Firestore rules tanımlandı
- ✅ Storage rules tanımlandı
- ✅ Firestore indexes tanımlandı

## 📋 Deployment Adımları

### 1. Build Oluşturun

```bash
npm run build
```

Bu komut `dist` klasörü oluşturacak.

### 2. Firebase CLI Kurulumu (İlk Kez İçin)

Eğer Firebase CLI yüklü değilse:

```bash
npm install -g firebase-tools
```

### 3. Firebase'e Giriş Yapın

```bash
firebase login
```

Tarayıcıda Google hesabınızla giriş yapın.

### 4. Firebase Projesini Bağlayın

```bash
firebase use --add
```

- Firebase projenizi seçin
- Alias olarak "default" yazın

Veya manuel olarak `.firebaserc` dosyası oluşturun:

```json
{
  "projects": {
    "default": "YOUR_FIREBASE_PROJECT_ID"
  }
}
```

`YOUR_FIREBASE_PROJECT_ID` yerine kendi Firebase Project ID'nizi yazın.

### 5. Firestore Rules ve Indexes Deploy Edin

```bash
firebase deploy --only firestore:rules
firebase deploy --only firestore:indexes
firebase deploy --only storage
```

### 6. Hosting'i Deploy Edin

```bash
firebase deploy --only hosting
```

### 7. Tüm Servisleri Tek Seferde Deploy Edin (Opsiyonel)

```bash
firebase deploy
```

## 🌐 Deploy Sonrası

Deploy başarılı olduktan sonra:

1. **URL**: `https://YOUR_PROJECT_ID.web.app` veya `https://YOUR_PROJECT_ID.firebaseapp.com`
2. **Console**: Firebase Console'dan hosting durumunu kontrol edin

## 🔧 İlk Kurulum (Production'da)

Deploy sonrası uygulamaya erişin ve:

1. `/setup` sayfasına gidin
2. "Tüm Demo Verileri Yükle" butonuna tıklayın
3. Kategoriler ve demo kullanıcılar oluşturulacak

### Demo Kullanıcılar:

**Admin:**
- Email: admin@erisilebilir.gov.tr
- Şifre: Admin123

**Personel:**
- Email: personel@erisilebilir.gov.tr
- Şifre: Personel123

**Vatandaş:**
- Email: vatandas@erisilebilir.gov.tr
- Şifre: Vatandas123
- **TTS Aktif:** ✅ (Sesli komutlar çalışır)

## 🔄 Güncelleme Yaparken

Kod değişikliklerini deploy etmek için:

```bash
# 1. Build oluştur
npm run build

# 2. Deploy et
firebase deploy --only hosting
```

## ⚙️ Environment Variables

Production için ayrı bir Firebase projesi kullanıyorsanız:

1. Yeni bir `.env.production` dosyası oluşturun:

```env
VITE_FIREBASE_API_KEY=your_production_api_key
VITE_FIREBASE_AUTH_DOMAIN=your_production_auth_domain
VITE_FIREBASE_PROJECT_ID=your_production_project_id
VITE_FIREBASE_STORAGE_BUCKET=your_production_storage_bucket
VITE_FIREBASE_MESSAGING_SENDER_ID=your_production_sender_id
VITE_FIREBASE_APP_ID=your_production_app_id
```

2. Production build:

```bash
npm run build -- --mode production
```

## 🔐 Güvenlik Kontrol Listesi

- [x] Firestore security rules aktif
- [x] Storage security rules aktif
- [ ] Production Firebase projesinde Authentication etkin
- [ ] Production'da demo verileri yüklendi
- [ ] Admin hesabı oluşturuldu

## 📊 Monitoring

Firebase Console'dan:
- **Hosting**: Ziyaretçi istatistikleri
- **Authentication**: Kullanıcı sayısı
- **Firestore**: Veritabanı kullanımı
- **Storage**: Dosya depolama kullanımı

## 🆘 Sorun Giderme

### Build Hatası

```bash
rm -rf node_modules dist
npm install
npm run build
```

### Firestore Rules Hatası

Firebase Console → Firestore → Rules bölümünden manuel yükleme yapın.

### Deployment Hatası

```bash
firebase deploy --debug
```

## 📱 Custom Domain (Opsiyonel)

Firebase Console → Hosting → Add custom domain

SSL sertifikası otomatik oluşturulur.

## 🔙 Rollback

Önceki versiyona dönmek için:

```bash
firebase hosting:rollback
```

## 📞 Destek

Deployment sırasında sorun yaşarsanız:
- Firebase Hosting Docs: https://firebase.google.com/docs/hosting
- Proje README.md
- DEPLOYMENT.md

---

**Başarılı deploylar! 🎉**

