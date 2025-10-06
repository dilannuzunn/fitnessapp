using Google.Cloud.Firestore;
using Microsoft.Extensions.Configuration;
using System;
using System.IO;
using System.Collections.Generic;
using System.Threading.Tasks;
using ChatbotBackend.Models;

namespace ChatbotBackend.Services
{
    public class FirebaseService
    {
        private readonly FirestoreDb _db;

        public FirebaseService(IConfiguration config)
        {
            string path = Path.Combine(Directory.GetCurrentDirectory(), "serviceAccountKey.json");
            Environment.SetEnvironmentVariable("GOOGLE_APPLICATION_CREDENTIALS", path);

            string projectId = config["Firebase:ProjectId"];
            _db = FirestoreDb.Create(projectId);
        }

        // 🔹 Tüm chatbot cevaplarını getir
        public async Task<List<ChatbotCevap>> GetAllAsync()
        {
            var result = new List<ChatbotCevap>();
            var snapshot = await _db.Collection("chatbot_cevaplari").GetSnapshotAsync();

            foreach (var doc in snapshot.Documents)
            {
                if (doc.Exists)
                {
                    var data = doc.ConvertTo<ChatbotCevap>();
                    result.Add(data);
                }
            }
            return result;
        }

        // 🔹 Belirli bir belgeyi getir
        public async Task<ChatbotCevap> GetByIdAsync(string id)
        {
            DocumentReference docRef = _db.Collection("chatbot_cevaplari").Document(id);
            DocumentSnapshot snapshot = await docRef.GetSnapshotAsync();

            if (snapshot.Exists)
                return snapshot.ConvertTo<ChatbotCevap>();
            else
                return null;
        }
    }

}

