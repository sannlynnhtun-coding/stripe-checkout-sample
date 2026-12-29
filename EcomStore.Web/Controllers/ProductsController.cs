namespace EcomStore.Web.Controllers;

public class ProductsController : Controller
{
    private readonly StoreDataService _store;

    public ProductsController(StoreDataService store)
    {
        _store = store;
    }

    public IActionResult Index()
    {
        return View(_store.GetCatalog());
    }
}
