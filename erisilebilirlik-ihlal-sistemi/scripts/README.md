# 🚀 Firebase Setup Scripts

Firebase projenize otomatik olarak demo verileri ekleyen script'ler.

## 📋 İçerik

- `setup-all.js` - Tüm kurulum adımlarını otomatik yapar **(ÖNERİLEN)**
- `setup-demo-users.js` - Demo kullanıcıları oluşturur
- `setup-categories.js` - İhlal kategorilerini ekler

## ⚡ Hızlı Kullanım

### 1. Firebase Yapılandırması

Önce `.env` dosyasını oluşturun ve Firebase bilgilerinizi ekleyin:

```env
VITE_FIREBASE_API_KEY=your_api_key
VITE_FIREBASE_AUTH_DOMAIN=your_auth_domain
VITE_FIREBASE_PROJECT_ID=your_project_id
VITE_FIREBASE_STORAGE_BUCKET=your_storage_bucket
VITE_FIREBASE_MESSAGING_SENDER_ID=your_sender_id
VITE_FIREBASE_APP_ID=your_app_id
```

### 2. Komple Kurulum (Önerilen)

Tüm demo verilerini tek komutla ekleyin:

```bash
npm run setup:all
```

Bu komut:
✅ 5 ihlal kategorisini ekler
✅ 3 demo kullanıcı oluşturur (Admin, Staff, User)
✅ Her şeyi otomatik yapılandırır

### 3. Alternatif: Ayrı Ayrı Kurulum

İsterseniz adımları tek tek de çalıştırabilirsiniz:

```bash
# Sadece kategorileri ekle
npm run setup:categories

# Sadece kullanıcıları oluştur
npm run setup:users
```

## 👥 Demo Kullanıcılar

Script otomatik olarak şu kullanıcıları oluşturur:

### 👨‍💼 Admin (Belediye Yetkilisi)
- **Email:** admin@demo.com
- **Şifre:** admin123
- **Yetkiler:** Tüm sistemin yönetimi

### 👷 Saha Görevlisi
- **Email:** saha@demo.com
- **Şifre:** saha123
- **Yetkiler:** Atanan görevleri görüntüleme ve güncelleme

### 👤 Vatandaş
- **Email:** vatandas@demo.com
- **Şifre:** user123
- **Yetkiler:** Bildirim oluşturma ve takip etme

## 📦 İhlal Kategorileri

Script otomatik olarak şu kategorileri ekler:

1. Kaldırım rampası önü park
2. Engelli rampasının kapatılması
3. Engelli park alanına uygunsuz park
4. Yaya geçidi önü park
5. Kaldırım üstü park

## 🔍 Script Detayları

### setup-all.js

Komple kurulum script'i. Sırasıyla:
1. İhlal kategorilerini Firestore'a ekler
2. Demo kullanıcıları Authentication ve Firestore'a ekler
3. Detaylı çıktı ve özet rapor verir

**Kullanım:**
```bash
npm run setup:all
```

**Çıktı Örneği:**
```
█████████████████████████████████████████████████████████████████████
█  ERİŞİLEBİLİRLİK İHLAL SİSTEMİ - KOMPLE KURULUM                  █
█████████████████████████████████████████████████████████████████████

🚀 Adım 1/2: İhlal Kategorileri Kurulumu
=================================================================
📌 Ekleniyor: Kaldırım rampası önü park
   ✅ Eklendi
...

🚀 Adım 2/2: Demo Kullanıcılar Kurulumu
=================================================================
📝 Oluşturuluyor: admin@demo.com...
✅ Authentication'da oluşturuldu
✅ Firestore'da oluşturuldu
...

🎉 KURULUM BAŞARIYLA TAMAMLANDI!
```

### setup-demo-users.js

Sadece demo kullanıcıları oluşturur.

**Kullanım:**
```bash
npm run setup:users
```

**Ne Yapar:**
- Firebase Authentication'da kullanıcı oluşturur
- Firestore'da user dokümanı oluşturur (role, isActive, vs.)
- Her kullanıcı için UID ve role bilgisi rapor eder

### setup-categories.js

Sadece ihlal kategorilerini ekler.

**Kullanım:**
```bash
npm run setup:categories
```

**Ne Yapar:**
- Firestore'da `violation_categories` collection'ına kategorileri ekler
- Mevcut kategorileri kontrol eder
- Eklenen kategorileri listeler

## ⚠️ Önemli Notlar

### İlk Kurulum
Script'ler ilk kez çalıştırıldığında:
- ✅ Kullanıcılar oluşturulur
- ✅ Kategoriler eklenir

### Tekrar Çalıştırma
Eğer script'i tekrar çalıştırırsanız:
- ⚠️ Kullanıcılar zaten varsa "already-exists" hatası verir (sorun değil!)
- ✅ Kategoriler tekrar eklenir (duplicate olabilir)

### Kullanıcıları Silme
Eğer demo kullanıcıları silmek isterseniz:
1. Firebase Console → Authentication → Users
2. Her kullanıcıyı manuel olarak silin
3. Firestore → users collection → Dokümanları silin

## 🐛 Sorun Giderme

### "Firebase is not configured" Hatası
```
❌ HATA: Firebase yapılandırması bulunamadı!
```

**Çözüm:** `.env` dosyasını oluşturun ve Firebase bilgilerini ekleyin.

### "Email already in use" Hatası
```
⚠️ Kullanıcı zaten mevcut: admin@demo.com
```

**Çözüm:** Bu normal! Kullanıcı zaten oluşturulmuş. Firebase Console'dan silebilir veya olduğu gibi kullanabilirsiniz.

### "Permission denied" Hatası

**Çözüm:** 
1. Firebase Console'da Authentication etkinleştirilmiş mi?
2. Firestore Database oluşturulmuş mu?
3. Firestore Rules uygulanmış mı?

## 📚 Daha Fazla Bilgi

- Ana dokümantasyon: `../README.md`
- Hızlı başlangıç: `../QUICKSTART.md`
- Detaylı kurulum: `../SETUP_GUIDE.md`

## 🎯 Test Senaryosu

Kurulum tamamlandıktan sonra:

1. **Vatandaş olarak giriş yapın** (vatandas@demo.com)
   - Yeni bildirim oluşturun
   - Fotoğraf yükleyin
   - Durumu takip edin

2. **Admin olarak giriş yapın** (admin@demo.com)
   - Bildirimi görün
   - Saha görevlisine atayın
   - Analitik raporları inceleyin

3. **Saha görevlisi olarak giriş yapın** (saha@demo.com)
   - Atanan görevi görün
   - Durumu "Müdahale Edildi" yapın
   - "Çözüldü" olarak işaretleyin

4. **Tekrar vatandaş olarak giriş yapın**
   - Çözülen bildirimi görün
   - Değerlendirme yapın (1-5 yıldız)

## 💡 İpuçları

- 🔄 Development sırasında verileri sıfırlamak için script'leri tekrar çalıştırın
- 📊 Firebase Console'da Firestore'u canlı izleyin
- 🎤 Sesli komut özelliğini test etmeyi unutmayın
- 📱 Mobil görünümü test edin (F12 → Device toolbar)

---

**Başarılar!** 🚀

