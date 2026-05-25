using FirebaseAdmin;
using Google.Apis.Auth.OAuth2;
using Google.Cloud.Storage.V1;

namespace FitnessApp.Helpers
{
    public class FirebaseUploader
    {
        private readonly StorageClient _storage;
        private readonly string _bucketName;

        public FirebaseUploader(IConfiguration configuration)
        {
            _bucketName = configuration["Firebase:BucketName"]
                ?? throw new InvalidOperationException("Firebase:BucketName yapılandırması eksik.");

            // Firebase App sadece 1 kere initialize edilmeli
            if (FirebaseApp.DefaultInstance == null)
            {
                FirebaseApp.Create(new AppOptions()
                {
                    Credential = GoogleCredential.FromFile(
                        Path.Combine(Directory.GetCurrentDirectory(), "serviceAccountKey.json")
                    )
                });
            }

            _storage = StorageClient.Create(
                GoogleCredential.FromFile(Path.Combine(Directory.GetCurrentDirectory(), "serviceAccountKey.json"))
            );
        }

        public async Task<string> UploadFileAsync(Stream fileStream, string fileName, string folderName)
        {
            string fullPath = $"{folderName}/{fileName}";

            string contentType = "application/octet-stream";
            string extension = Path.GetExtension(fileName).ToLower();

            switch (extension)
            {
                case ".jpg":
                case ".jpeg":
                    contentType = "image/jpeg";
                    break;
                case ".png":
                    contentType = "image/png";
                    break;
                case ".pdf":
                    contentType = "application/pdf";
                    break;
            }


            var options = new UploadObjectOptions
            {
                PredefinedAcl = PredefinedObjectAcl.PublicRead,
            };

            await _storage.UploadObjectAsync(_bucketName, fullPath, contentType, fileStream, options);
            string publicUrl = $"https://storage.googleapis.com/{_bucketName}/{fullPath}";

            return publicUrl;
        }
        public async Task DeleteFileAsync(string fileUrl)
        {
            if (string.IsNullOrWhiteSpace(fileUrl)) return;

            try
            {
                // URL'den sadece dosya yolunu (Object Name) ayıklar
                // Örnek: "antrenorler/1/profil.jpg"
                string objectName = fileUrl.Replace($"https://storage.googleapis.com/{_bucketName}/", "");

                await _storage.DeleteObjectAsync(_bucketName, objectName);
            }
            catch (Exception ex)
            {
                // Dosya bulunamadığında işlemin devam etmesi için loglayıp geçebilirsiniz
                Console.WriteLine($"Silme hatası: {ex.Message}");
            }
        }




    }
}