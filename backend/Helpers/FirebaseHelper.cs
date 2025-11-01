using FirebaseAdmin;
using Google.Apis.Auth.OAuth2;
using Google.Cloud.Storage.V1;

namespace FitnessApp.Helpers
{
    public class FirebaseUploader
    {
        private readonly StorageClient _storage;
        private readonly string _bucketName = "fitnessapp-ai.firebasestorage.app";

        public FirebaseUploader()
        {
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
            // Firebase klasör yapısı sadece isimle oluşur (örnek: "antrenor_fotolar/dosya.jpg")
            string fullPath = $"{folderName}/{fileName}";

            await _storage.UploadObjectAsync(_bucketName, fullPath, null, fileStream, new UploadObjectOptions
            {
                PredefinedAcl = PredefinedObjectAcl.PublicRead // herkes görebilsin
            });

            string publicUrl = $"https://storage.googleapis.com/{_bucketName}/{fullPath}";
            return publicUrl;
        }
        
    }
}
