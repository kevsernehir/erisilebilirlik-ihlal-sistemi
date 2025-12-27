# Deployment Kılavuzu

Bu belge, "Erişilebilirlik İhlal Bildirim ve Takip Sistemi" projesinin production ortamına nasıl deploy edileceğini açıklar.

## Deployment Seçenekleri

### 1. Firebase Hosting (Önerilen)

Firebase Hosting, Firebase projesiyle tam entegre olduğu için en kolay ve önerilen yöntemdir.

#### Gereksinimler
- Firebase CLI yüklü olmalı
- Firebase projesi oluşturulmuş olmalı

#### Adımlar

1. **Firebase CLI'yi yükleyin**
```bash
npm install -g firebase-tools
```

2. **Firebase'e giriş yapın**
```bash
firebase login
```

3. **Firebase projesini başlatın**
```bash
firebase init
```

Seçenekler:
- Hosting seçin (Space tuşu ile)
- Mevcut projenizi seçin
- Public directory: `dist`
- Single-page app: `Yes`
- GitHub Actions: `No` (opsiyonel)

4. **Production build oluşturun**
```bash
npm run build
```

5. **Deploy edin**
```bash
firebase deploy --only hosting
```

Uygulamanız `https://your-project-id.web.app` adresinde yayınlanacaktır.

### 2. Vercel

Vercel, React uygulamaları için harika bir alternatiftir.

#### Adımlar

1. [Vercel](https://vercel.com) hesabı oluşturun
2. GitHub'a projeyi yükleyin
3. Vercel dashboard'dan "New Project" seçin
4. GitHub repo'nuzu seçin
5. Environment variables ekleyin (.env dosyasındaki tüm değişkenler)
6. "Deploy" butonuna tıklayın

### 3. Netlify

Netlify de popüler bir alternatiftir.

#### Adımlar

1. [Netlify](https://netlify.com) hesabı oluşturun
2. GitHub'a projeyi yükleyin
3. Netlify dashboard'dan "New site from Git" seçin
4. GitHub repo'nuzu seçin
5. Build settings:
   - Build command: `npm run build`
   - Publish directory: `dist`
6. Environment variables ekleyin
7. "Deploy site" butonuna tıklayın

## Environment Variables

Production ortamında aşağıdaki environment variable'ları ayarlayın:

```
VITE_FIREBASE_API_KEY=your_production_api_key
VITE_FIREBASE_AUTH_DOMAIN=your_production_auth_domain
VITE_FIREBASE_PROJECT_ID=your_production_project_id
VITE_FIREBASE_STORAGE_BUCKET=your_production_storage_bucket
VITE_FIREBASE_MESSAGING_SENDER_ID=your_production_sender_id
VITE_FIREBASE_APP_ID=your_production_app_id
```

## Pre-Deployment Checklist

- [ ] Tüm testler başarılı
- [ ] Production Firebase projesi oluşturuldu
- [ ] Firebase güvenlik kuralları yüklendi
- [ ] Violation categories Firestore'a eklendi
- [ ] Environment variables doğru ayarlandı
- [ ] Admin kullanıcısı oluşturuldu
- [ ] Build başarılı (`npm run build`)
- [ ] Build dosyaları test edildi (`npm run preview`)

## Post-Deployment

1. **Domain Yapılandırması** (Opsiyonel)
   - Firebase Hosting'de custom domain ekleyin
   - SSL sertifikası otomatik olarak oluşturulur

2. **Monitoring Kurulumu**
   - Firebase Console'da Performance Monitoring etkinleştirin
   - Analytics'i kontrol edin

3. **İlk Kullanıcıları Oluşturun**
   - Admin hesabını oluşturun
   - Staff hesaplarını oluşturun
   - Test kullanıcıları oluşturun

## Güncelleme Yaparken

```bash
# Değişiklikleri yapın
git add .
git commit -m "feat: yeni özellik eklendi"
git push

# Build ve deploy
npm run build
firebase deploy --only hosting
```

## Rollback

Eğer bir sorun olursa, önceki versiyona dönebilirsiniz:

```bash
firebase hosting:rollback
```

## Performance Optimization

### Build Optimization

1. **Code Splitting**: React Router zaten otomatik code splitting yapar
2. **Lazy Loading**: Büyük componentleri lazy load edin
3. **Image Optimization**: Fotoğrafları yüklemeden önce optimize edin
4. **Bundle Analysis**: 
```bash
npm run build -- --analyze
```

### Caching

Firebase Hosting otomatik olarak dosyaları cache'ler. `firebase.json` dosyasında cache ayarlarını özelleştirebilirsiniz:

```json
{
  "hosting": {
    "public": "dist",
    "ignore": ["firebase.json", "**/.*", "**/node_modules/**"],
    "rewrites": [
      {
        "source": "**",
        "destination": "/index.html"
      }
    ],
    "headers": [
      {
        "source": "**/*.@(js|css)",
        "headers": [
          {
            "key": "Cache-Control",
            "value": "max-age=31536000"
          }
        ]
      }
    ]
  }
}
```

## Monitoring ve Analytics

### Firebase Performance Monitoring

```javascript
// src/services/firebase.js'e ekleyin
import { getPerformance } from 'firebase/performance';

const perf = getPerformance(app);
```

### Error Tracking

Production'da error tracking için Sentry gibi servisleri entegre edebilirsiniz:

```bash
npm install @sentry/react
```

## Security Checklist

- [ ] HTTPS etkin
- [ ] Firestore rules production'a uygun
- [ ] Storage rules production'a uygun
- [ ] API keys environment variables'da
- [ ] .env dosyası .gitignore'da
- [ ] CORS ayarları doğru
- [ ] Rate limiting düşünüldü mü?

## Bakım

### Regular Tasks

1. **Haftalık**
   - Analytics kontrolü
   - Error logs kontrolü
   - Performance metrics kontrolü

2. **Aylık**
   - Firebase kullanım kotalarını kontrol edin
   - Security rules'u gözden geçirin
   - Kullanıcı geri bildirimlerini değerlendirin

3. **3 Ayda Bir**
   - Dependencies güncellemeleri
   - Security audit
   - Performance optimization

### Update Dependencies

```bash
# Check for updates
npm outdated

# Update dependencies
npm update

# Update major versions (dikkatli olun!)
npm install package@latest
```

## Sorun Giderme

### Build Hatası
```bash
# Cache temizle
rm -rf node_modules
rm package-lock.json
npm install
npm run build
```

### Environment Variables Yüklenmedi
- Hosting provider'da environment variables'ı kontrol edin
- Variable isimlerinin `VITE_` prefix'i ile başladığından emin olun

### CORS Hatası
- Firebase Console'da Storage CORS ayarlarını kontrol edin

## Support

Deployment sırasında sorun yaşarsanız:
1. Firebase documentation: https://firebase.google.com/docs/hosting
2. Vite documentation: https://vitejs.dev/guide/
3. Proje README.md'yi kontrol edin

