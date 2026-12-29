namespace EcomStore.Web.Controllers;

public class SubscriptionsController : Controller
{
    private readonly StoreDataService _store;

    public SubscriptionsController(StoreDataService store)
    {
        _store = store;
    }

    public IActionResult Index()
    {
        return View(_store.GetSubscriptions());
    }

    [HttpPost]
    [ValidateAntiForgeryToken]
    public IActionResult Cancel(long id)
    {
        _store.CancelSubscription(id);
        return RedirectToAction(nameof(Index));
    }
}
