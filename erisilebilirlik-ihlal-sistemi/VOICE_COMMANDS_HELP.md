# 🎤 Sesli Komutlar Yardım Rehberi

## 🔍 Sorun Giderme

### Mikrofon Sesi Algılamıyor?

#### 1. Tarayıcı Kontrolü
✅ **Chrome veya Edge kullanın** - Firefox ve Safari'de sınırlı destek var

#### 2. Mikrofon İzni
1. Adres çubuğunun solundaki **kilit** simgesine tıklayın
2. "Mikrofon" izninin **İzin Ver** olduğundan emin olun
3. Sayfayı yenileyin (F5)

#### 3. Mikrofon Testi
- Windows Ayarlar → Sistem → Ses → Mikrofon testi yapın
- Mikrofon seviyesinin %50'nin üzerinde olduğundan emin olun

#### 4. HTTPS/Localhost
- Speech Recognition sadece HTTPS veya localhost'ta çalışır
- `http://localhost:3000` kullanıyorsanız sorun yok ✅

### Console Loglarını Kontrol Edin

1. **F12** tuşuna basın (Developer Tools)
2. **Console** sekmesini açın
3. Mikrofon butonuna tıklayın
4. Şu logları görmeli siniz:

```
✅ Speech Recognition destekleniyor
🎤 Mikrofon başlatılıyor...
🎤 Mikrofon başlatıldı - konuşmaya başlayabilirsiniz
🎯 Algılanan metin: "yeni bildirim" (güven: 0.95)
🎤 Algılanan komut: yeni bildirim
```

### Yaygın Hatalar ve Çözümleri

#### ❌ "no-speech" Hatası
**Sorun:** Mikrofon ses algılamıyor
**Çözüm:** 
- Daha yüksek sesle konuşun
- Mikrofona daha yakın olun
- Arka plan gürültüsünü azaltın
- Mikrofon seviyesini artırın (Windows Ayarları)

#### ❌ "not-allowed" Hatası
**Sorun:** Mikrofon izni reddedildi
**Çözüm:**
1. Adres çubuğu → Kilit simgesi → Mikrofon → İzin Ver
2. Chrome: `chrome://settings/content/microphone`
3. Siteye mikrofon izni verin
4. Sayfayı yenileyin

#### ❌ "network" Hatası
**Sorun:** İnternet bağlantısı gerekli
**Çözüm:**
- İnternet bağlantınızı kontrol edin
- Chrome'un Speech Recognition API'si internet gerektirir

#### ❌ "aborted" Hatası
**Sorun:** Mikrofon aniden durdu
**Çözüm:**
- Tekrar deneyin
- Başka bir uygulama mikrofonu kullanıyor olabilir

## 🎯 Desteklenen Sesli Komutlar

### Navigasyon Komutları

| Komut | Alternatifler | Sonuç |
|-------|--------------|-------|
| "yeni bildirim" | "bildirim oluştur" | Yeni bildirim sayfasına gider |
| "bildirimleri göster" | "bildirimler" | Bildirim listesine gider |
| "ana sayfaya git" | "anasayfa" | Ana sayfaya gider |
| "çıkış yap" | "çıkış" | Sistemden çıkış yapar |

### Bildirim Listesi Komutları

Bildirimlerim sayfasındayken:

| Komut | Örnek | Sonuç |
|-------|-------|-------|
| "[kategori] bildirimi aç" | "kaldırım bildirimi aç", "rampa bildirimi göster" | O kategorideki ilk bildirimi açar |
| "birinci bildirimi aç" | "ikinci bildirimi göster" | Sıradaki bildirimi açar |
| "ilk bildirimi aç" | "ilk bildirim" | İlk bildirimi açar |
| "son bildirimi aç" | "son bildirim" | Son bildirimi açar |

**Not:** 
- Kategori ismiyle arama yaparken tam isim gerekmez, kısmi eşleşme yeterli (örn: "kaldırım" yerine "kaldırım rampası")
- Desteklenen sayılar: birinci, ikinci, üçüncü, dördüncü, beşinci, altıncı, yedinci, sekizinci, dokuzuncu, onuncu

### Bildirim Detay Sayfası Komutları

Bildirim detay sayfasında değerlendirme yaparken (çözülmüş bildirimler için):

| Komut | Örnek | Sonuç |
|-------|-------|-------|
| "[sayı] yıldız" | "beş yıldız", "4 yıldız", "3 yıldız ver" | Puan verir |
| "yorum: [metin]" | "yorum: çok hızlı çözüldü" | Yorum ekler |
| "değerlendirmeyi gönder" | "gönder" | Değerlendirmeyi kaydeder |

**Not:** 
- Yıldız sayısı hem kelime hem rakam olarak söylenebilir: "beş yıldız" veya "5 yıldız"
- Desteklenen sayılar: bir/1, iki/2, üç/3, dört/4, beş/5
- Sonuna "ver" eklenebilir: "4 yıldız ver" ✅
- Yorum eklerken "yorum:" kelimesinden sonra istediğiniz metni söyleyin
- Değerlendirme göndermeden önce en az bir yıldız vermelisiniz

### Form Komutları

Yeni bildirim sayfasındayken:

| Komut | Örnek | Sonuç |
|-------|-------|-------|
| "ihlal türü: [metin]" | "ihlal türü: kaldırım" | Kategori seçer |
| "açıklama: [metin]" | "açıklama: araç park etmiş" | Açıklama ekler |
| "adres: [metin]" | "adres: Kadıköy Moda" | Adres bilgisi ekler |
| "gönder" | - | Formu gönderir |

## 💡 Kullanım İpuçları

### En İyi Sonuçlar İçin:

1. **Net Konuşun**
   - Yavaş ve anlaşılır konuşun
   - Kelimeleri bitirin
   - Kısa, net komutlar verin

2. **Sessiz Ortam**
   - Arka plan gürültüsünü azaltın
   - Müzik varsa kapatın
   - Pencereyi kapatın

3. **Mikrofon Mesafesi**
   - 10-30 cm arası ideal
   - Çok yakın olursanız patlama sesi olabilir
   - Çok uzak olursanız ses algılanmaz

4. **Tek Komut**
   - Bir seferde bir komut verin
   - Mikrofonun durmasını bekleyin
   - Sonra yeni komut verin

### Örnek Kullanım Senaryoları:

#### Senaryo 1: Yeni Bildirim Oluşturma
```
1. Mikrofon butonuna tıklayın
2. "yeni bildirim" deyin
3. Sayfa değişir ✅
```

#### Senaryo 2: Bildirimleri Görüntüleme
```
1. Mikrofon butonuna tıklayın
2. "bildirimleri göster" deyin
3. Liste açılır ✅
```

#### Senaryo 3: Form Doldurma
```
1. Yeni bildirim sayfasına gidin
2. Mikrofon butonuna tıklayın
3. "ihlal türü: kaldırım rampası" deyin
4. Mikrofon butonuna tekrar tıklayın
5. "açıklama: kaldırım önüne araç park edilmiş" deyin
6. Mikrofon butonuna tekrar tıklayın
7. "adres: Kadıköy Moda Caddesi" deyin
```

#### Senaryo 4: Bildirim Detayını Açma (Kategori İsmiyle)
```
1. "bildirimleri göster" deyin → Liste açılır
2. Mikrofon butonuna tıklayın
3. "kaldırım bildirimi aç" deyin
4. Kaldırım kategorisindeki bildirim açılır ✅
5. Bildirim durumu sesli olarak söylenir (örn: "Kaldırım Rampası bildirimi yüklendi. Durum: İnceleniyor")
```

#### Senaryo 5: Bildirim Detayını Açma (Sıra Numarasıyla)
```
1. "bildirimleri göster" deyin → Liste açılır
2. Mikrofon butonuna tıklayın
3. "ikinci bildirimi aç" deyin
4. İkinci sıradaki bildirim açılır ✅
5. Bildirim durumu sesli olarak söylenir
```

#### Senaryo 6: Çözülen Bildirimi Değerlendirme
```
1. Çözülen bir bildirimin detay sayfasını açın
2. Değerlendirme bölümü göründüğünde mikrofona tıklayın
3. "5 yıldız ver" deyin → 5 yıldız verilir ⭐⭐⭐⭐⭐
   (veya "beş yıldız", "4 yıldız", "dört yıldız" gibi)
4. Mikrofon butonuna tekrar tıklayın
5. "yorum: çok hızlı çözüldü teşekkürler" deyin → Yorum eklenir ✅
6. Mikrofon butonuna tekrar tıklayın
7. "değerlendirmeyi gönder" deyin → Kaydedilir 🎉
```

## 🐛 Debug Modu

### Console'da Ne Görmeli siniz:

**Başarılı Dinleme:**
```
✅ Speech Recognition destekleniyor
🎤 Mikrofon başlatılıyor...
🎤 Mikrofon başlatıldı - konuşmaya başlayabilirsiniz
🎯 Algılanan metin: "yeni bildirim" (güven: 0.95)
🎤 Algılanan komut: yeni bildirim
🛑 Mikrofon durdu
```

**Komut Tanınmadı:**
```
🎯 Algılanan metin: "xyz abc" (güven: 0.45)
🎤 Algılanan komut: xyz abc
❌ Tanınmayan komut: xyz abc
```

**Mikrofon Hatası:**
```
❌ Speech recognition hatası: no-speech
```

## 📱 Ekran Geri Bildirimi

Mikrofon butonunun yanında bir kutu belirecek:

### Dinleniyor:
```
🎤 Dinleniyor...
```

### Algılandı:
```
Algılanan: "yeni bildirim"
```

### Hata:
```
⚠️ Ses algılanamadı. Lütfen daha yüksek sesle konuşun.
```

## 🔧 Sistem Gereksinimleri

- ✅ **Tarayıcı:** Chrome 25+ veya Edge 79+
- ✅ **Bağlantı:** İnternet bağlantısı (API çalışması için)
- ✅ **Mikrofon:** Çalışan bir mikrofon
- ✅ **İzinler:** Mikrofon izni verilmiş
- ✅ **Protokol:** HTTPS veya localhost

## ❓ SSS (Sık Sorulan Sorular)

### S: Neden sadece Chrome/Edge?
**C:** Firefox ve Safari'de Speech Recognition desteği sınırlı veya deneysel aşamada.

### S: İnternetsiz çalışır mı?
**C:** Hayır, Chrome'un Speech Recognition API'si Google sunucularını kullanır.

### S: Komutları nasıl değiştirebilirim?
**C:** `src/hooks/useVoiceControl.js` dosyasında `handleVoiceCommand` fonksiyonunu düzenleyin.

### S: Başka diller eklenebilir mi?
**C:** Evet, `recognitionInstance.lang` değerini değiştirin (örn: 'en-US', 'de-DE').

### S: Neden sürekli dinlemiyor?
**C:** Güvenlik nedeniyle. Her komut için butona tekrar tıklamanız gerekir.

## 📞 Hala Çalışmıyor mu?

1. **Tarayıcıyı yeniden başlatın**
2. **Farklı bir tarayıcı deneyin** (Chrome önerilir)
3. **Mikrofon ayarlarını kontrol edin** (Windows Ayarları)
4. **Console loglarını inceleyin** (F12)
5. **İnternet bağlantısını test edin**

## 🎉 Başarı İpuçları

- ✅ Kısa ve net komutlar verin
- ✅ Türkçe söyleyin (sistem Türkçe dinliyor)
- ✅ Her komuttan sonra mikrofon durur, tekrar tıklayın
- ✅ Console'u açık tutun (debugging için)
- ✅ Sakin bir ortamda test edin

---

**İyi Kullanımlar!** 🚀

