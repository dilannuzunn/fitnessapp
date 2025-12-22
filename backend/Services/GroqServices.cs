using System.Net.Http.Json;
using System.Text.Json;
using backend.Models;
using FitnessApp.Models;
using Microsoft.Extensions.Configuration;

public class GroqService
{
    private readonly HttpClient _httpClient;
    private readonly string _apiKey;
    private const string ApiUrl = "https://api.groq.com/openai/v1/chat/completions";

    public GroqService(HttpClient httpClient, IConfiguration configuration)
    {
        _httpClient = httpClient;
        _apiKey = configuration["Groq:ApiKey"]; 
    }


    public async Task<string> ChatWithCoachAsync(Kullanici user, List<SohbetMesaj> gecmis, string userMessage)
    {
        var sonOlcum = user.Olcumler?.OrderByDescending(o => o.Tarih).FirstOrDefault();
        int yas = user.dogum_tarihi.HasValue ? DateTime.Now.Year - user.dogum_tarihi.Value.Year : 0;

        // 1. Sistem Mesajı (Kurallar ve Kişi Bilgileri)
        string finalSystemPrompt = $@"
        {FitnessSystemPrompt.Text}
        KULLANICI ÖZEL BİLGİLERİ:
        - İsim: {user.ad}
        - Fiziksel Durum: {yas} yaş, {sonOlcum?.Boy}cm boy, {sonOlcum?.Kilo}kg kilo.
        - Hedef/Notlar: {user.Notlar ?? "Genel fitness"}";

        // 2. Mesaj Listesini Oluştur
        var messages = new List<object>();

        // İlk olarak kuralları ekle
        messages.Add(new { role = "system", content = finalSystemPrompt });

        // Varsa Veritabanından gelen geçmiş mesajları ekle
        if (gecmis != null && gecmis.Any())
        {
            // Tarihe göre eskiden yeniye sıralayıp ekliyoruz
            foreach (var m in gecmis.OrderBy(x => x.tarih))
            {
                messages.Add(new { role = m.Role, content = m.Icerik });
            }
        }

        // En sona kullanıcının o an yazdığı yeni mesajı ekle
        messages.Add(new { role = "user", content = userMessage });

        // 3. İsteği Hazırla
        var requestBody = new
        {
            model = "llama-3.3-70b-versatile",
            messages = messages.ToArray(), // Listeyi diziye çeviriyoruz
            temperature = 0.6,
            max_tokens = 400
        };

        _httpClient.DefaultRequestHeaders.Clear();
        _httpClient.DefaultRequestHeaders.Add("Authorization", $"Bearer {_apiKey}");

        try
        {
            var response = await _httpClient.PostAsJsonAsync(ApiUrl, requestBody);

            if (!response.IsSuccessStatusCode)
            {
                var error = await response.Content.ReadAsStringAsync();
                return $"Groq Hatası: {error}";
            }

            var result = await response.Content.ReadFromJsonAsync<GroqResponseModel>();
            return result?.choices?[0]?.message?.content ?? "Üzgünüm, şu an yanıt üretemiyorum.";
        }
        catch (Exception ex)
        {
            return $"Hata oluştu: {ex.Message}";
        }
    }





}
