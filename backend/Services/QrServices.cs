using FitnessApp.Data;
using Microsoft.EntityFrameworkCore;
using QRCoder;
using FirebaseAdmin;

using Google.Apis.Auth.OAuth2;
using Google.Cloud.Storage.V1;

namespace FitnessApp.Services
{
    public class QrService
    {
        private readonly FitnessDbContext _context;
        private readonly StorageClient _storage;
        private readonly string _bucketName = "fitnessapp-ai.firebasestorage.app";

        public QrService(FitnessDbContext context)
        {
            _context = context;

            if (FirebaseApp.DefaultInstance == null)
            {
                FirebaseApp.Create(new AppOptions()
                {
                    Credential = GoogleCredential.FromFile(Path.Combine(Directory.GetCurrentDirectory(), "serviceAccountKey.json"))
                });
            }

            _storage = StorageClient.Create(
                GoogleCredential.FromFile(Path.Combine(Directory.GetCurrentDirectory(), "serviceAccountKey.json"))
            );
        }


        public async Task GenerateAndUploadQrAsync(int salonId)
        {
            var salon = await _context.Salonlar.FirstOrDefaultAsync(s => s.salon_id == salonId);
            if (salon == null)
                throw new Exception("Salon bulunamadı.");

            // 1️⃣ Token yenile
            salon.Qr_kod = Guid.NewGuid();

            // 2️⃣ QR kodu oluştur
            using var qrGenerator = new QRCodeGenerator();
            var qrData = qrGenerator.CreateQrCode(salon.Qr_kod.ToString(), QRCodeGenerator.ECCLevel.Q);
            var qrCode = new PngByteQRCode(qrData);
            var qrBytes = qrCode.GetGraphic(20);

            // 3️⃣ Firebase Storage’a yükle
            string fileName = $"salon_qr/{salon.salon_id}_{DateTime.UtcNow:yyyyMMdd}.png";
            using var ms = new MemoryStream(qrBytes);

            await _storage.UploadObjectAsync(_bucketName, fileName, "image/png", ms, new UploadObjectOptions
            {
                PredefinedAcl = PredefinedObjectAcl.PublicRead // 🔹 public erişim
            });

            string publicUrl = $"https://storage.googleapis.com/{_bucketName}/{fileName}";

            // 4️⃣ URL'yi veritabanına kaydet
            salon.qr_foto = publicUrl;
            await _context.SaveChangesAsync();
        }

        // 🔁 Tüm salonları otomatik yenilemek için:
        public async Task RefreshAllQrAsync()
        {
            var salonlar = await _context.Salonlar.ToListAsync();

            foreach (var salon in salonlar)
            {
                await GenerateAndUploadQrAsync(salon.salon_id);
            }
        }
    }
}
