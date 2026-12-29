namespace EcomStore.Web.Controllers;

public class OrdersController : Controller
{
    private readonly StoreDataService _store;

    public OrdersController(StoreDataService store)
    {
        _store = store;
    }

    public IActionResult Index()
    {
        return View(_store.GetOrders());
    }
}
