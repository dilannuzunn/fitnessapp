# 💪 FitnessApp

Spor salonları için geliştirilmiş tam kapsamlı yönetim ve üye takip uygulaması. ASP.NET Core backend ve React Native (Expo) mobil uygulama içerir.

---

## 📋 İçindekiler

- [Proje Hakkında](#-proje-hakkında)
- [Özellikler](#-özellikler)
- [Teknoloji Yığını](#-teknoloji-yığını)
- [Proje Yapısı](#-proje-yapısı)
- [Kurulum](#-kurulum)
- [Ortam Değişkenleri](#-ortam-değişkenleri)
- [API Endpoints](#-api-endpoints)
- [Roller ve Yetkiler](#-roller-ve-yetkiler)

---

## 🏋️ Proje Hakkında

FitnessApp, spor salonlarının günlük operasyonlarını dijitalleştiren full-stack bir uygulamadır. **Yönetici (Admin)**, **Antrenör** ve **Üye** olmak üzere üç farklı kullanıcı rolüne sahiptir. Mobil uygulama üzerinden randevu, abonelik, QR kod ile giriş/çıkış, AI destekli chatbot ve daha fazlasını yönetebilirsiniz.

---

## ✨ Özellikler

### 👑 Admin Paneli
- Üye ve antrenör ekleme, düzenleme, silme
- Aktif / pasif üye listesi yönetimi
- Salon paketi ve kupon yönetimi
- Grup dersi oluşturma ve yönetimi
- Hareketler (egzersiz) kütüphanesi yönetimi
- QR kod yönetimi ve salon giriş/çıkış takibi
- Salon bilgileri düzenleme
- Üye paket dağılımı ve istatistikleri

### 🏃 Antrenör Paneli
- Özel ders yönetimi (talep alma, onaylama, reddetme)
- Grup dersi oluşturma ve katılımcı yönetimi
- Telafi dersi takibi
- Hazır antrenman programı oluşturma ve paylaşma
- Üye müsaitlik ve randevu takvimi
- İzin yönetimi
- QR kod ile kimlik doğrulama
- Bildirim sistemi

### 👤 Üye Paneli
- Profil yönetimi (fotoğraf, ölçüm, kişisel bilgiler)
- Antrenör listesi ve özel ders randevusu alma
- Grup derslerine kayıt olma
- Abonelik detayları ve kalan gün takibi
- Kupon ve indirim yönetimi
- Salon bilgileri ve paketleri görüntüleme
- Spor programı takibi
- QR kod ile salon girişi
- AI destekli fitness chatbot (Groq / LLaMA)
- Bildirim merkezi

### 🤖 Arka Plan Servisleri (Hangfire)
- Günlük QR kod yenileme
- Kupon bildirimleri (her 10 dakikada)
- Süresi dolmuş kupon deaktivasyonu
- Abonelik son bulma hatırlatmaları
- Doğum günü bildirimleri
- Grup dersi hatırlatmaları
- Antrenör izin durum güncellemesi

---

## 🛠 Teknoloji Yığını

### Backend
| Teknoloji | Versiyon | Kullanım Amacı |
|---|---|---|
| ASP.NET Core | .NET 9 | Web API |
| Entity Framework Core | 9.x | ORM / Veritabanı |
| PostgreSQL | 17 | Ana veritabanı |
| Hangfire | 1.8 | Arka plan işleri |
| Firebase Admin SDK | 3.4 | Firestore (chatbot verileri) |
| Google Cloud Storage | 4.x | Dosya/fotoğraf depolama |
| MailKit / MimeKit | 4.x | E-posta gönderimi |
| Groq API (LLaMA 3.3) | - | AI chatbot |
| QRCoder | 1.7 | QR kod üretimi |
| Swashbuckle | 6.5 | Swagger/OpenAPI |
| Dapper | 2.1 | Ham SQL sorguları |

### Mobil (React Native)
| Teknoloji | Versiyon | Kullanım Amacı |
|---|---|---|
| React Native | 0.81.5 | Mobil uygulama |
| Expo | ~54 | Build & geliştirme |
| Expo Router | ~6 | Dosya tabanlı navigasyon |
| TypeScript | ~5.9 | Tip güvenliği |
| NativeWind + TailwindCSS | 4.x | Stil sistemi |
| Zustand | 5.x | Global state yönetimi |
| React Navigation | 7.x | Navigasyon |
| AsyncStorage | 2.x | Lokal token saklama |
| Expo Camera | ~17 | QR kod okuma |
| Expo Image Picker | ~17 | Fotoğraf seçimi |
| React Native Reanimated | ~4 | Animasyonlar |

---

## 📁 Proje Yapısı

```
fitnessapp/
├── backend/                          # ASP.NET Core Web API
│   ├── Controllers/
│   │   ├── Admin/                    # Admin endpoint'leri
│   │   │   ├── AntrenorController    # Antrenör CRUD
│   │   │   ├── GrupDersController    # Grup dersi yönetimi
│   │   │   ├── HareketlerController  # Egzersiz kütüphanesi
│   │   │   ├── KuponController       # Kupon sistemi
│   │   │   ├── PaketController       # Üyelik paketleri
│   │   │   ├── RandevuController     # Randevu yönetimi
│   │   │   ├── SalonController       # Salon bilgileri
│   │   │   └── UyeController         # Üye yönetimi
│   │   ├── Antrenor/                 # Antrenör endpoint'leri
│   │   │   ├── GrupDersController
│   │   │   ├── HazirProgramController
│   │   │   ├── MusaitlikController
│   │   │   ├── OzelDersController
│   │   │   └── TelafiDersController
│   │   ├── Uye/                      # Üye endpoint'leri
│   │   │   ├── AbonelikDetaylariController
│   │   │   ├── GrupDersController
│   │   │   ├── HareketController
│   │   │   ├── HazirProgramController
│   │   │   ├── MusaitlikController
│   │   │   ├── RandevularController
│   │   │   └── TelafiDersController
│   │   ├── BildirimlerController     # Bildirim sistemi
│   │   ├── ChatController            # AI chatbot
│   │   ├── DogrulamaKodlariController # E-posta doğrulama
│   │   ├── KullaniciController       # Kullanıcı profili
│   │   └── SalonGirisCikisController # QR giriş/çıkış
│   ├── Services/
│   │   ├── FirebaseService           # Firestore işlemleri
│   │   ├── GroqService               # AI chatbot servisi
│   │   ├── MailService               # E-posta servisi
│   │   ├── BildirimService           # Bildirim & Hangfire
│   │   ├── QrService                 # QR kod servisi
│   │   └── UserProfileService        # Kullanıcı profil
│   ├── Helpers/
│   │   ├── FirebaseHelper            # Firebase Storage yükleme
│   │   ├── AuthHelper                # Token doğrulama
│   │   ├── TokenAuthMiddleware       # Kimlik doğrulama middleware
│   │   └── AdminAuthorizeAttribute   # Admin yetki attribute
│   ├── Data/                         # EF Core DbContext
│   ├── Models/                       # Veritabanı modelleri
│   ├── Dto/                          # Data Transfer Objects
│   ├── Migrations/                   # EF Core migrations
│   ├── Prompts/                      # AI prompt metinleri
│   ├── appsettings.json              # Uygulama yapılandırması (değerler env'den okunur)
│   ├── docker-compose.yml            # PostgreSQL Docker
│   ├── .env                          # 🔒 Gizli anahtarlar (git'e push etme!)
│   └── .env.example                  # Örnek env dosyası
│
└── fitness-RN/                       # React Native (Expo)
    ├── app/
    │   ├── (auth)/                   # Kimlik doğrulama ekranları
    │   └── (main)/
    │       ├── admin/                # Admin ekranları
    │       ├── member/               # Üye ekranları
    │       ├── trainer/              # Antrenör ekranları
    │       └── shared/               # Ortak ekranlar
    ├── services/
    │   └── apiClient.ts              # HTTP istemcisi
    ├── store/                        # Zustand global state
    ├── components/                   # Yeniden kullanılabilir bileşenler
    ├── constants/                    # Renkler, tema
    ├── hooks/                        # Custom React hooks
    ├── types/                        # TypeScript tip tanımları
    ├── utils/                        # Yardımcı fonksiyonlar
    ├── .env                          # 🔒 Ortam değişkenleri (git'e push etme!)
    └── .env.example                  # Örnek env dosyası
```

---

## 🚀 Kurulum

### Gereksinimler
- [.NET 9 SDK](https://dotnet.microsoft.com/download)
- [Node.js 18+](https://nodejs.org/)
- [Docker Desktop](https://www.docker.com/products/docker-desktop/) (PostgreSQL için)
- [Expo CLI](https://docs.expo.dev/get-started/installation/)
- Firebase projesi (Firestore + Storage)
- Groq API anahtarı

---

### 1. Repository'yi Klonla

```bash
git clone https://github.com/kullanici-adi/fitnessapp.git
cd fitnessapp
```

---

### 2. Backend Kurulumu

#### 2a. Ortam Değişkenlerini Ayarla

```bash
cd backend
cp .env.example .env
```

`.env` dosyasını düzenle (bkz. [Ortam Değişkenleri](#-ortam-değişkenleri)):

```env
CONNECTIONSTRINGS__POSTGRESQL=Host=localhost;Port=5432;Database=fitnessApp5;Username=postgres;Password=1234
FIREBASE__PROJECTID=your-firebase-project-id
FIREBASE__BUCKETNAME=your-project.firebasestorage.app
MAILSETTINGS__FROM=your-email@gmail.com
MAILSETTINGS__PASSWORD=your-gmail-app-password
GROQ__APIKEY=your-groq-api-key
```

#### 2b. Firebase Service Account

Firebase Console'dan `serviceAccountKey.json` dosyasını indir ve `backend/` klasörüne koy:

```
backend/
└── serviceAccountKey.json   ← buraya koy (git'e push edilmez!)
```

#### 2c. PostgreSQL'i Docker ile Başlat

```bash
docker-compose up -d
```

#### 2d. Veritabanı Migration'larını Uygula

```bash
dotnet ef database update
```

#### 2e. Backend'i Çalıştır

```bash
dotnet run
```

API `http://localhost:5196` adresinde çalışacak.
Swagger UI: `http://localhost:5196/swagger`

---

### 3. Mobil Uygulama Kurulumu

#### 3a. Bağımlılıkları Yükle

```bash
cd fitness-RN
npm install
```

#### 3b. Ortam Değişkenlerini Ayarla

```bash
cp .env.example .env
```

`.env` dosyasını düzenle:

```env
EXPO_PUBLIC_API_BASE_URL_ANDROID=http://10.0.2.2:5196/api
EXPO_PUBLIC_API_BASE_URL_IOS=http://192.168.x.x:5196/api   # Kendi lokal IP'n
EXPO_PUBLIC_API_BASE_URL_PROD=https://api.yourdomain.com/api
```

> **Not:** iOS fiziksel cihaz veya gerçek ağ için `EXPO_PUBLIC_API_BASE_URL_IOS` değerini yerel IP adresinle güncelle.

#### 3c. Uygulamayı Başlat

```bash
# Genel başlatma (QR kod ile Expo Go)
npm start

# Android emülatör
npm run android

# iOS simülatör
npm run ios
```

---

## 🔐 Ortam Değişkenleri

### Backend (`backend/.env`)

| Değişken | Açıklama | Örnek |
|---|---|---|
| `CONNECTIONSTRINGS__POSTGRESQL` | PostgreSQL bağlantı stringi | `Host=localhost;Port=5432;...` |
| `FIREBASE__PROJECTID` | Firebase proje ID | `fitnessapp-ai` |
| `FIREBASE__BUCKETNAME` | Firebase Storage bucket | `fitnessapp-ai.firebasestorage.app` |
| `MAILSETTINGS__FROM` | Gönderici e-posta | `app@gmail.com` |
| `MAILSETTINGS__SMTPSERVER` | SMTP sunucusu | `smtp.gmail.com` |
| `MAILSETTINGS__PORT` | SMTP portu | `465` |
| `MAILSETTINGS__USERNAME` | SMTP kullanıcısı | `app@gmail.com` |
| `MAILSETTINGS__PASSWORD` | Gmail uygulama şifresi | `xxxx xxxx xxxx xxxx` |
| `GROQ__APIKEY` | Groq AI API anahtarı | `gsk_...` |
| `TESTMODE__ENABLED` | Test modunu aç/kapa | `false` |
| `TESTMODE__STATICCODE` | Test modu sabit kodu | `111111` |
| `POSTGRES_DB` | Docker DB adı | `fitnessApp5` |
| `POSTGRES_USER` | Docker DB kullanıcısı | `postgres` |
| `POSTGRES_PASSWORD` | Docker DB şifresi | `1234` |

> **ASP.NET Core Notu:** `FIREBASE__PROJECTID` formatındaki ortam değişkenleri otomatik olarak `Firebase:ProjectId` olarak `appsettings.json`'a eşlenir. Kod değişikliği gerekmez.

### React Native (`fitness-RN/.env`)

| Değişken | Açıklama |
|---|---|
| `EXPO_PUBLIC_API_BASE_URL_ANDROID` | Android emülatör API URL'i |
| `EXPO_PUBLIC_API_BASE_URL_IOS` | iOS / fiziksel cihaz API URL'i |
| `EXPO_PUBLIC_API_BASE_URL_PROD` | Production API URL'i |

---

## 📡 API Endpoints

### Kimlik Doğrulama
Tüm korumalı endpoint'ler `Authorization: Bearer <token>` header'ı gerektirir. Token, GUID formatındadır.

### Ana Endpoint Grupları

| Grup | Prefix | Açıklama |
|---|---|---|
| Admin - Üye | `api/admin/uye` | Üye yönetimi |
| Admin - Antrenör | `api/admin/antrenor` | Antrenör yönetimi |
| Admin - Paket | `api/admin/paket` | Üyelik paketleri |
| Admin - Grup Dersi | `api/admin/grupders` | Grup dersi yönetimi |
| Admin - Kupon | `api/admin/kupon` | Kupon yönetimi |
| Admin - Salon | `api/admin/salon` | Salon bilgileri |
| Admin - Hareketler | `api/admin/hareketler` | Egzersiz kütüphanesi |
| Antrenör - Özel Ders | `api/antrenor/ozelders` | Özel ders talepleri |
| Antrenör - Grup Ders | `api/antrenor/grupders` | Grup dersi |
| Antrenör - Telafi | `api/antrenor/telafiDers` | Telafi dersleri |
| Antrenör - Hazır Program | `api/antrenor/hazirprogram` | Antrenman programları |
| Üye - Antrenörler | `api/uye/musaitlik` | Antrenör ve randevu |
| Üye - Grup Ders | `api/uye/grupders` | Grup ders kayıt |
| Üye - Abonelik | `api/uye/abonelikdetaylari` | Abonelik bilgisi |
| Kullanıcı | `api/kullanici` | Profil yönetimi |
| Chatbot | `api/chat` | AI chatbot |
| Salon Giriş | `api/salongiriscikis` | QR giriş/çıkış |

Tüm endpoint detayları için: `http://localhost:5196/swagger`

---

## 👥 Roller ve Yetkiler

| Rol | Token | Yetkiler |
|---|---|---|
| **Admin** | GUID token (DB'de `rol = admin`) | Tüm yönetim işlemleri, tüm endpoint'ler |
| **Antrenör** | GUID token (DB'de `rol = antrenor`) | Kendi dersleri, üye randevuları, program oluşturma |
| **Üye** | GUID token (DB'de `rol = uye`) | Kendi profili, randevu alma, derslere kayıt |

Kimlik doğrulama `TokenAuthMiddleware` tarafından yapılır. Admin endpoint'leri ek olarak `[AdminAuthorize]` attribute ile korunur.

---

## 🐳 Docker

Sadece PostgreSQL için Docker kullanılmaktadır:

```bash
# Başlat
docker-compose up -d

# Durdur
docker-compose down

# Logları görüntüle
docker-compose logs -f postgres
```

PostgreSQL `localhost:5433` portunda çalışır (container içi 5432).

---

## 📧 Gmail Uygulama Şifresi Alma

`MAILSETTINGS__PASSWORD` için Gmail'in normal şifresini değil, **Uygulama Şifresi** kullanılmalıdır:

1. Google Hesabı → Güvenlik → 2 Adımlı Doğrulama'yı aç
2. Güvenlik → Uygulama Şifreleri
3. "Uygulama seç: Diğer" → "FitnessApp" → Oluştur
4. Oluşan 16 haneli şifreyi `.env` dosyasına yaz

---

## 🤖 Groq API Anahtarı

[console.groq.com](https://console.groq.com) adresinden ücretsiz hesap açarak API anahtarı alabilirsiniz. Chatbot `llama-3.3-70b-versatile` modelini kullanır.

---

## ⚠️ Güvenlik Notları

- `.env` ve `serviceAccountKey.json` dosyaları `.gitignore`'a eklenmiştir, **kesinlikle git'e push etme**
- Gerçek ortamda PostgreSQL şifresini güçlü bir değerle değiştir
- Production'da HTTPS zorunlu hale getirilmiştir
- Groq API anahtarını ve Gmail şifresini kimseyle paylaşma

---

## 📄 Lisans

Bu proje özel kullanım için geliştirilmiştir.
