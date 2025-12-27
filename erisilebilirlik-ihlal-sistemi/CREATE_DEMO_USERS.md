# Demo Kullanıcıları Oluşturma Rehberi

## Hızlı Yöntem: Web Arayüzünden

### 1. Admin Kullanıcısı Oluştur

1. Tarayıcıda `http://localhost:3000/register` adresine gidin
2. Şu bilgilerle kayıt olun:
   - **Ad Soyad:** Admin User
   - **E-posta:** admin@test.com
   - **Telefon:** 05551234567
   - **Şifre:** admin123
   - **Şifre Tekrar:** admin123
3. "Kayıt Ol" butonuna tıklayın

**ÖNEMLİ:** Kayıt olduktan sonra:
1. Firebase Console'a gidin: https://console.firebase.google.com/
2. Projenizi seçin
3. Firestore Database → `users` collection
4. admin@test.com kullanıcısını bulun
5. Düzenle butonuna tıklayın
6. `role` alanını `"User"` yerine `"Admin"` yapın
7. Kaydet
8. Uygulamadan çıkış yapıp tekrar giriş yapın

### 2. Staff Kullanıcısı Oluştur

1. Çıkış yapın (sağ üst)
2. `http://localhost:3000/register` adresine gidin
3. Şu bilgilerle kayıt olun:
   - **Ad Soyad:** Staff User
   - **E-posta:** staff@test.com
   - **Telefon:** 05551234568
   - **Şifre:** staff123
   - **Şifre Tekrar:** staff123
4. "Kayıt Ol" butonuna tıklayın

**Role Değiştirme:**
1. Firebase Console → Firestore → `users`
2. staff@test.com kullanıcısını bulun
3. `role` alanını `"Staff"` yapın
4. Kaydet

### 3. User Kullanıcısı Oluştur

1. Çıkış yapın
2. `http://localhost:3000/register` adresine gidin
3. Şu bilgilerle kayıt olun:
   - **Ad Soyad:** Test User
   - **E-posta:** user@test.com
   - **Telefon:** 05551234569
   - **Şifre:** user123
   - **Şifre Tekrar:** user123
4. "Kayıt Ol" butonuna tıklayın
5. Bu kullanıcı için role değişikliği gerekmez (varsayılan "User")

## Alternatif: Firebase Console'dan Oluşturma

### Authentication'dan Kullanıcı Ekle

1. Firebase Console → Authentication → Users
2. "Add user" butonuna tıklayın
3. Her kullanıcı için:
   - Email ve password girin
   - "Add user" tıklayın

**Eklenecek Kullanıcılar:**
- admin@test.com / admin123
- staff@test.com / staff123
- user@test.com / user123

### Firestore'da User Dokümanları Oluştur

Her kullanıcı için `users` collection'ına manuel doküman ekleyin:

**Admin için:**
```
Document ID: [Firebase Auth UID'si]
fullName: "Admin User"
email: "admin@test.com"
phone: "05551234567"
role: "Admin"
isActive: true
ttsEnabled: false
voiceEnabled: false
preferredLanguage: "tr"
createdAt: [timestamp]
```

**Staff için:**
```
Document ID: [Firebase Auth UID'si]
fullName: "Staff User"
email: "staff@test.com"
phone: "05551234568"
role: "Staff"
isActive: true
ttsEnabled: false
voiceEnabled: false
preferredLanguage: "tr"
createdAt: [timestamp]
```

**User için:**
```
Document ID: [Firebase Auth UID'si]
fullName: "Test User"
email: "user@test.com"
phone: "05551234569"
role: "User"
isActive: true
ttsEnabled: false
voiceEnabled: false
preferredLanguage: "tr"
createdAt: [timestamp]
```

## Test Etme

### Admin Testi
- Email: admin@test.com
- Şifre: admin123
- Beklenen: "Tüm Bildirimler", "Personel Yönetimi", "Raporlar" menüleri görünmeli

### Staff Testi
- Email: staff@test.com
- Şifre: staff123
- Beklenen: "Görevlerim" menüsü görünmeli

### User Testi
- Email: user@test.com
- Şifre: user123
- Beklenen: "Bildirimlerim", "Yeni Bildirim" menüleri görünmeli

## Sorun Giderme

### "E-posta veya şifre hatalı"
- Firebase Console'da kullanıcının Authentication'da olduğunu kontrol edin
- Email/Password authentication'ın etkin olduğunu kontrol edin

### "Hesap Devre Dışı"
- Firestore'da kullanıcının `isActive: true` olduğunu kontrol edin

### Menüler Görünmüyor
- Firestore'da kullanıcının `role` alanını kontrol edin
- Çıkış yapıp tekrar giriş yapın (cache temizlenir)

