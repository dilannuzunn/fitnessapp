using Google.Cloud.Firestore;
using System.Collections.Generic;

namespace ChatbotBackend.Models
{
    [FirestoreData]
    public class ChatbotCevap
    {
        [FirestoreProperty]
        public string gun { get; set; }

        [FirestoreProperty]
        public string intent { get; set; }

        [FirestoreProperty]
        public string hedef { get; set; }

        [FirestoreProperty]
        public string cevap { get; set; }

        [FirestoreProperty]
        public List<string> alternatifler { get; set; }
    }
}
