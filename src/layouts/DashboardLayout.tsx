
import { Outlet } from "react-router-dom";
import Sidebar from "../components/layout/Sidebar";
import Navbar from "../components/layout/Navbar";

function DashboardLayout() {
    return (
        <div className="flex min-h-screen bg-slate-100">
            <Sidebar />

            <div className="flex-1 min-w-0 min-h-screen">
                <Navbar />

                <main className="w-full">
                    <Outlet />
                </main>
            </div>
        </div>
    );
}

export default DashboardLayout;
