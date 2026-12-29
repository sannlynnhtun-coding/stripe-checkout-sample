namespace MyanmarPayMockup.Web.Controllers;

public class HomeController : Controller
{
    private readonly MyanmarPayStore _store;

    public HomeController(MyanmarPayStore store)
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
