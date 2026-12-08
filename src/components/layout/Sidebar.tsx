
import { NavLink } from "react-router-dom";

import {
    LayoutDashboard,
    Users,
    Truck,
    Car,
    Route,
    FileText,
    Settings,
} from "lucide-react";

const menu = [
    { name: "Dashboard", path: "/", icon: LayoutDashboard },
    { name: "Customers", path: "/customers", icon: Users },
    { name: "Drivers", path: "/drivers", icon: Truck },
    { name: "Vehicles", path: "/vehicles", icon: Car },
    { name: "Trips", path: "/trips", icon: Route },
    { name: "Invoices", path: "/invoices", icon: FileText },
    { name: "Settings", path: "/settings", icon: Settings },
];

function Sidebar() {
    return (
        <aside className="w-56 shrink-0 bg-[#111827] text-white min-h-screen p-4">

            {/* Company Branding */}
            <div className="mb-6 flex flex-col items-center">
                <div className="w-[135px] h-[110px] overflow-hidden flex items-center justify-center">
                    <img
                        src="/wegona-logo.png"
                        alt="WCS Logistics"
                        className="w-[135px] h-[135px] max-w-none object-contain scale-[1.2]"
                    />
                </div>

                <p className="text-[11px] text-slate-400 text-center mt-0 tracking-wider">
                    Wegona Chitova & Sons
                </p>
            </div>

            {/* Navigation */}
            <nav className="space-y-1.5">
                {menu.map((item) => {
                    const Icon = item.icon;

                    return (
                        <NavLink
                            key={item.name}
                            to={item.path}
                            className={({ isActive }) =>
                                `flex items-center gap-3 w-full px-3 py-2.5 text-sm rounded-lg transition ${
                                    isActive
                                        ? "bg-[#1557B0] text-white shadow-md"
                                        : "text-slate-300 hover:bg-slate-800 hover:text-white"
                                }`
                            }
                        >
                            <Icon size={18} />
                            {item.name}
                        </NavLink>
                    );
                })}
            </nav>
        </aside>
    );
}

export default Sidebar;
