# Filo Rota Takip

GitHub Pages üzerinde statik olarak yayınlanabilen, Firebase Firestore (v13 Modular Web SDK + kalıcı çevrimdışı önbellek) destekli, mobil uyumlu filo ve 4 günlük sefer takip uygulaması.

## Öne Çıkan Özellikler

- **Sabit Sol Sütunlar:** `PLAKA` (maks. 120px, solda sabit/sticky) ve `SÜRÜCÜ`.
- **Maksimum 4 Tarih Sütunu & Kronolojik Sıralama:** Tarihler veritabanında `YYYY-MM-DD` formatında tutulup kronolojik sıralanır, arayüzde `DD.MM.YYYY (Toplam : N)` olarak gösterilir. 4 tarih doluyken yeni bir tarih eklendiğinde, en eski tarihin ve altındaki verilerin silineceğine dair açık onay modalı açılır.
- **Veri İçe Aktarma & Önizleme Ekranı:** Excel'den kopyala-yapıştır (TSV), `.xlsx`, `.xls`, `.csv` ve `.txt` desteği. `,`, `;`, `\t` ayraçları ile UTF-8 / Windows-1254 (Türkçe) karakter kodlamasını otomatik algılar. Veritabanına yazmadan önce önizleme sunar. SheetJS resmi CDN (`v0.20.3`) ile örnek `.xlsx` şablonu indirilebilir.
- **4 Görünüm Modu & 14 Tema:** `Kompakt`, `Standart`, `Geniş`, mobil için `Kart Görümü` ve `Zinc Light`, `Carbon Dark`, `Logistics Navy`, `Emerald Ops`, `Tema-1`..`Tema-10` renk paletleri (`localStorage` kalıcılığı).
- **Oturumsuz Kullanım & Düzenleme Kilidi:** Açılışta giriş/kayıt gerekmez. Her türlü ekleme, silme, güncelleme ve içe aktarma öncesinde `ENLOG` veya `FASDAT` (büyük-küçük harf duyarsız) parola kilidi istenir; doğrulama tarayıcı oturumu boyunca (`sessionStorage`) açık kalır.

## GitHub Pages Yayınlama

1. Tüm proje dosyalarını (`.github/workflows/deploy.yml`, `src/`, `index.html`, `package.json`, `vite.config.ts`, `firebase-applet-config.json` vb.) `main` dalına pushlayın.
2. GitHub deposunda **Settings > Pages > Build and deployment > Source** seçeneğini **Deploy from a branch** yerine **GitHub Actions** olarak ayarlayın.
3. `.github/workflows/deploy.yml` dosyası `main` dalına yapılan her push sonrası depo adına göre (`/Filo-Takip/`) otomatik derleme alıp yayınlar.
4. Farklı bir alt dizin için `GITHUB_PAGES_BASE=/ozel-yol/ npm run build` komutunu kullanabilirsiniz.

## Örnek Firebase Firestore Security Rules (Şema Bütünlüğü)

Aşağıdaki kurallar `board_meta` ve `vehicles` koleksiyonlarının veri tiplerini, maksimum alan uzunluklarını, 4 tarih sütunu sınırını ve tarih formatını (`YYYY-MM-DD`) veritabanı katmanında doğrular:

```javascript
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    match /{document=**} {
      allow read, write: if false;
    }

    function isValidId(id) {
      return id is string && id.size() >= 1 && id.size() <= 64 && id.matches('^[a-zA-Z0-9_\\-]+$');
    }

    function isValidIsoDate(val) {
      return val is string && val.size() == 10 && val.matches('^[0-9]{4}-[0-9]{2}-[0-9]{2}$');
    }

    function isValidBoardMeta(data) {
      return data.keys().hasAll(['dates', 'updatedAt'])
        && data.keys().hasOnly(['dates', 'updatedAt'])
        && data.dates is list
        && data.dates.size() <= 4
        && (data.dates.size() == 0 || isValidIsoDate(data.dates[0]))
        && (data.dates.size() <= 1 || isValidIsoDate(data.dates[1]))
        && (data.dates.size() <= 2 || isValidIsoDate(data.dates[2]))
        && (data.dates.size() <= 3 || isValidIsoDate(data.dates[3]))
        && data.updatedAt is string && data.updatedAt.size() >= 10 && data.updatedAt.size() <= 40;
    }

    function isValidVehicle(data) {
      return data.keys().hasAll(['plaka', 'surucu', 'durum', 'order', 'entries', 'musaitlik', 'not', 'updatedAt'])
        && data.keys().hasOnly(['plaka', 'surucu', 'durum', 'order', 'entries', 'musaitlik', 'not', 'updatedAt'])
        && data.plaka is string && data.plaka.size() >= 2 && data.plaka.size() <= 16 && data.plaka.matches('^[A-Z0-9]+$')
        && data.surucu is string && data.surucu.size() <= 80
        && data.durum is string && data.durum in ['normal', 'priority', 'warning', 'inactive']
        && data.order is int && data.order >= 0 && data.order <= 100000
        && data.entries is map && data.entries.size() <= 4
        && data.musaitlik is string && data.musaitlik.size() <= 80
        && data.not is string && data.not.size() <= 500
        && data.updatedAt is string && data.updatedAt.size() >= 10 && data.updatedAt.size() <= 40;
    }

    function isValidActivityLog(data) {
      return data.keys().hasAll(['actor', 'action', 'target', 'detail', 'createdAt'])
        && data.keys().hasOnly(['actor', 'action', 'target', 'detail', 'createdAt'])
        && data.actor is string && data.actor in ['ENLOG', 'FASDAT']
        && data.action is string && data.action.size() >= 1 && data.action.size() <= 40
        && data.target is string && data.target.size() >= 1 && data.target.size() <= 120
        && data.detail is string && data.detail.size() <= 240
        && data.createdAt is string && data.createdAt.size() >= 10 && data.createdAt.size() <= 40;
    }

    match /test/connection {
      allow get: if true;
    }

    match /board_meta/{metaId} {
      allow get: if isValidId(metaId);
      allow list: if true;
      allow create: if metaId == 'main' && isValidBoardMeta(request.resource.data);
      allow update: if metaId == 'main'
        && isValidBoardMeta(request.resource.data)
        && request.resource.data.diff(resource.data).affectedKeys().hasOnly(['dates', 'updatedAt']);
      allow delete: if false;
    }

    match /vehicles/{vehicleId} {
      allow get: if isValidId(vehicleId);
      allow list: if true;
      allow create: if isValidId(vehicleId)
        && isValidVehicle(request.resource.data)
        && request.resource.data.plaka == vehicleId;
      allow update: if isValidId(vehicleId)
        && isValidVehicle(request.resource.data)
        && request.resource.data.plaka == resource.data.plaka
        && request.resource.data.diff(resource.data).affectedKeys().hasOnly(['surucu', 'durum', 'order', 'entries', 'musaitlik', 'not', 'updatedAt']);
      allow delete: if isValidId(vehicleId);
    }

    match /activity_logs/{logId} {
      allow get: if isValidId(logId);
      allow list: if true;
      allow create: if isValidId(logId) && isValidActivityLog(request.resource.data);
      allow update, delete: if false;
    }
  }
}
```
