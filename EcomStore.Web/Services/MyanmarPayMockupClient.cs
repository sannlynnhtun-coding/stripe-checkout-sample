namespace EcomStore.Web.Services;

public class MyanmarPayMockupClient
{
    private readonly HttpClient _httpClient;

    public MyanmarPayMockupClient(HttpClient httpClient)
    {
        _httpClient = httpClient;
    }

    public async Task<CreateMockSessionResponse?> CreatePaymentSessionAsync(CreateMockSessionRequest request)
    {
        var response = await _httpClient.PostAsJsonAsync("/v1/payments/sessions", request);
        if (!response.IsSuccessStatusCode)
            return null;

        return await response.Content.ReadFromJsonAsync<CreateMockSessionResponse>();
    }
}
