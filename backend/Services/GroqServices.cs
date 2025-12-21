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


    public async Task<string> ChatWithCoachAsync(Kullanici user, string userMessage)
    {
        var sonOlcum = user.Olcumler?.OrderByDescending(o => o.Tarih).FirstOrDefault();
        int yas = user.dogum_tarihi.HasValue ? DateTime.Now.Year - user.dogum_tarihi.Value.Year : 0;

        // Kendi oluşturduğun static sınıfı çağırıyoruz ve kullanıcı verileriyle birleştiriyoruz
        string finalSystemPrompt = $@"
        {FitnessSystemPrompt.Text}

        KULLANICI ÖZEL BİLGİLERİ:
        - İsim: {user.ad}
        - Fiziksel Durum: {yas} yaş, {sonOlcum?.Boy}cm boy, {sonOlcum?.Kilo}kg kilo.
        - Hedef/Notlar: {user.Notlar ?? "Genel fitness"}

        EK KISITLAMA: Cevapların toplamda 3-4 cümleyi ve 2-3 madde işaretini geçmesin. Çok kısa ve öz ol.";

        var requestBody = new
        {
            model = "llama-3.3-70b-versatile",
            messages = new[]
            {
            new { role = "system", content = finalSystemPrompt },
            new { role = "user", content = userMessage }
        },
            temperature = 0.6,
            max_tokens = 300 // Yanıtın fiziksel olarak çok uzamasını engeller
        };

        // ... HttpClient ve Response işlemleri aynı kalacak ...
        _httpClient.DefaultRequestHeaders.Clear();
        _httpClient.DefaultRequestHeaders.Add("Authorization", $"Bearer {_apiKey}");

        var response = await _httpClient.PostAsJsonAsync(ApiUrl, requestBody);
        var result = await response.Content.ReadFromJsonAsync<GroqResponseModel>();

        return result?.choices?[0]?.message?.content ?? "Bir sorun oluştu Dilara, tekrar dener misin?";
    }




}
