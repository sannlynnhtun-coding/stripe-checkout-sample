namespace EcomStore.Web.Services;

public class StripeMockupClient
{
    private readonly HttpClient _httpClient;

    public StripeMockupClient(HttpClient httpClient)
    {
        _httpClient = httpClient;
    }

    public async Task<CreateMockSessionResponse?> CreateCheckoutSessionAsync(CreateMockSessionRequest request)
    {
        var response = await _httpClient.PostAsJsonAsync("/v1/checkout/sessions", request);
        if (!response.IsSuccessStatusCode)
            return null;

        return await response.Content.ReadFromJsonAsync<CreateMockSessionResponse>();
    }
}
