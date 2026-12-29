namespace StripeMockup.Web.Controllers;

public class HomeController : Controller
{
    private readonly MockStripeStore _store;

    public HomeController(MockStripeStore store)
    {
        _store = store;
    }

    public IActionResult Index()
    {
        ViewBag.Sessions = _store.GetAllSessions();
        ViewBag.WebhookLogs = _store.GetWebhookLogs();
        return View();
    }
}
