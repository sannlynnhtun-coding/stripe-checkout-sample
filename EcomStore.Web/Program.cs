var builder = WebApplication.CreateBuilder(args);

builder.Services.AddControllersWithViews();
builder.Services.AddSingleton<StoreDataService>();
builder.Services.AddHttpClient<StripeMockupClient>(client =>
{
    var baseUrl = builder.Configuration["StripeMockup:BaseUrl"] ?? "http://localhost:5101";
    client.BaseAddress = new Uri(baseUrl);
});
builder.Services.AddHttpClient<MyanmarPayMockupClient>(client =>
{
    var baseUrl = builder.Configuration["MyanmarPayMockup:BaseUrl"] ?? "http://localhost:5201";
    client.BaseAddress = new Uri(baseUrl);
});

var app = builder.Build();

if (!app.Environment.IsDevelopment())
{
    app.UseExceptionHandler("/Home/Error");
    app.UseHsts();
}

app.UseStaticFiles();
app.UseRouting();
app.UseAuthorization();

app.MapControllers();
app.MapControllerRoute(
    name: "default",
    pattern: "{controller=Products}/{action=Index}/{id?}");

app.Run();
