
import { useLocation } from "react-router-dom";

const pageTitles: Record<string, string> = {
    "/": "Dashboard",
    "/customers": "Customers",
    "/drivers": "Drivers",
    "/vehicles": "Vehicles",
    "/trips": "Trips",
    "/invoices": "Invoices",
    "/settings": "Settings",
};

function NavBar() {
    const location = useLocation();

    const pageTitle = pageTitles[location.pathname] ?? "WCS Logistics";

    return (
        <header className="sticky top-0 z-30 h-16 bg-white border-b border-slate-200 flex items-center justify-between px-8 shadow-sm">
            <h2 className="text-lg font-semibold text-slate-800">
                {pageTitle}
            </h2>

            <div className="text-sm font-medium text-slate-600">
                Welcome, Admin
            </div>
        </header>
    );
}

export default NavBar;
