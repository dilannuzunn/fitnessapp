using Google.Cloud.Firestore;
using System.Collections.Generic;

namespace FitnessApp.Models
{
    [FirestoreData]
    public class ChatbotCevap
    {
        [FirestoreProperty]
        public string gun { get; set; } = string.Empty;

        [FirestoreProperty]
        public string intent { get; set; } = string.Empty;

        [FirestoreProperty]
        public string hedef { get; set; } = string.Empty;

        [FirestoreProperty]
        public string cevap { get; set; } = string.Empty;

        [FirestoreProperty]
        public List<string> alternatifler { get; set; } = new List<string>();
    }
}
