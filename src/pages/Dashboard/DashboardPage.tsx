
import { useEffect, useState } from "react";

import { getTrips } from "../../services/tripService";
import { getInvoices } from "../../services/invoiceService";
import { getCustomers } from "../../services/customerService";
import { getVehicles } from "../../services/vehicleService";

import {
    Truck,
    FileText,
    Users,
    CarFront,
} from "lucide-react";

import {
    ResponsiveContainer,
    BarChart,
    Bar,
    LineChart,
    Line,
    XAxis,
    YAxis,
    CartesianGrid,
    Tooltip,
} from "recharts";

function DashboardPage() {
    const [stats, setStats] = useState({
        trips: 0,
        invoices: 0,
        customers: 0,
        vehicles: 0,
    });

    const [chartData, setChartData] = useState({
        monthlyTrips: [] as { month: string; trips: number }[],
        monthlyInvoices: [] as { month: string; amount: number }[],
        invoiceStatuses: [] as { status: string; count: number }[],
    });

    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    useEffect(() => {
        async function loadDashboardStats() {
            try {
                const [trips, invoices, customers, vehicles] =
                    await Promise.all([
                        getTrips(),
                        getInvoices(),
                        getCustomers(),
                        getVehicles(),
                    ]);

                setStats({
                    trips: trips.length,
                    invoices: invoices.length,
                    customers: customers.length,
                    vehicles: vehicles.length,
                });

                // Prepare the last six months
                const months = Array.from({ length: 6 }, (_, index) => {
                    const date = new Date();
                    date.setDate(1);
                    date.setMonth(date.getMonth() - (5 - index));

                    return {
                        key: `${date.getFullYear()}-${String(
                            date.getMonth() + 1
                        ).padStart(2, "0")}`,
                        month: date.toLocaleDateString("en", {
                            month: "short",
                        }),
                        trips: 0,
                        amount: 0,
                    };
                });

                // Count trips by month
                trips.forEach((trip) => {
                    const month = months.find(
                        (item) => item.key === trip.trip_date?.slice(0, 7)
                    );

                    if (month) {
                        month.trips += 1;
                    }
                });

                // Calculate invoiced totals by month
                invoices.forEach((invoice) => {
                    const month = months.find(
                        (item) => item.key === invoice.invoice_date?.slice(0, 7)
                    );

                    if (month) {
                        month.amount += Number(invoice.total_amount) || 0;
                    }
                });

                // Count invoices by payment status
                const statuses = [
                    { status: "Paid", count: 0 },
                    { status: "Partial", count: 0 },
                    { status: "Unpaid", count: 0 },
                    { status: "Overdue", count: 0 },
                ];

                invoices.forEach((invoice) => {
                    const status = statuses.find(
                        (item) =>
                            item.status.toLowerCase() ===
                            invoice.payment_status
                    );

                    if (status) {
                        status.count += 1;
                    }
                });

                setChartData({
                    monthlyTrips: months.map(({ month, trips }) => ({
                        month,
                        trips,
                    })),

                    monthlyInvoices: months.map(({ month, amount }) => ({
                        month,
                        amount,
                    })),

                    invoiceStatuses: statuses,
                });
            } catch (error) {
                console.error("Failed to load dashboard:", error);
                setError("Unable to load dashboard statistics.");
            } finally {
                setLoading(false);
            }
        }

        loadDashboardStats();
    }, []);

    const cards = [
        {
            title: "Total Trips",
            value: stats.trips,
            icon: Truck,
            color: "bg-blue-600",
            accent: "border-blue-500",
        },
        {
            title: "Total Invoices",
            value: stats.invoices,
            icon: FileText,
            color: "bg-red-600",
            accent: "border-red-500",
        },
        {
            title: "Customers",
            value: stats.customers,
            icon: Users,
            color: "bg-blue-700",
            accent: "border-blue-700",
        },
        {
            title: "Vehicles",
            value: stats.vehicles,
            icon: CarFront,
            color: "bg-slate-800",
            accent: "border-slate-600",
        },
    ];

    return (
        <div className="p-4 md:p-5 space-y-4">

            {/* Welcome Banner */}
            <section className="relative overflow-hidden rounded-xl bg-gradient-to-r from-[#071B3A] via-[#0D3670] to-[#1557B0] px-5 py-4 md:px-6 md:py-5 text-white shadow-md">

                <div className="relative z-10 max-w-2xl">
                    <p className="text-blue-200 text-xs md:text-sm font-semibold tracking-widest uppercase mb-2">
                        WCS Logistics
                    </p>

                    <h1 className="text-xl md:text-2xl font-bold mb-1">
                        Welcome to Wegona Logistics
                    </h1>

                    <p className="text-sm md:text-base text-blue-100">
                        Efficient. Reliable. On Time.
                    </p>

                    <p className="text-blue-200 text-sm mt-3">
                        Your logistics operations, managed in one place.
                    </p>
                </div>

                <div className="absolute -right-12 -top-16 h-48 w-48 rounded-full border-[24px] border-white/5" />

                <div className="absolute right-0 bottom-0 h-1.5 w-1/3 bg-[#E3182B]" />

            </section>

            {/* KPI Cards */}
            <section className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-3">

                {cards.map((card) => {
                    const Icon = card.icon;

                    return (
                        <div
                            key={card.title}
                            className={`min-w-0 bg-white rounded-xl border-b-[3px] ${card.accent} shadow-sm p-3 flex items-center gap-3`}
                        >
                            <div className={`${card.color} p-2.5 rounded-full text-white shrink-0`}>
                                <Icon size={20} />
                            </div>

                            <div className="min-w-0">
                                <p className="text-sm text-slate-500 font-medium">
                                    {card.title}
                                </p>

                                <h2 className="text-xl font-bold text-slate-900 mt-1">
                                    {loading ? "..." : card.value}
                                </h2>
                            </div>
                        </div>
                    );
                })}

            </section>

            {error && (
                <p className="text-red-600 text-sm">{error}</p>
            )}

            {/* Analytics Charts */}
            <section className="grid grid-cols-1 xl:grid-cols-2 gap-4">

                {/* Monthly Trips */}
                <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-4">
                    <h2 className="text-lg font-semibold text-slate-800">
                        Monthly Trips
                    </h2>

                    <p className="text-sm text-slate-500 mt-1 mb-3">
                        Trip activity over the last six months
                    </p>

                    <div className="h-[230px]">
                        <ResponsiveContainer width="100%" height="100%">
                            <BarChart data={chartData.monthlyTrips}>
                                <CartesianGrid
                                    strokeDasharray="3 3"
                                    vertical={false}
                                />

                                <XAxis dataKey="month" />

                                <YAxis allowDecimals={false} />

                                <Tooltip />

                                <Bar
                                    dataKey="trips"
                                    fill="#1557B0"
                                    radius={[5, 5, 0, 0]}
                                />
                            </BarChart>
                        </ResponsiveContainer>
                    </div>
                </div>

                {/* Invoice Status */}
                <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-4">
                    <h2 className="text-lg font-semibold text-slate-800">
                        Invoice Status
                    </h2>

                    <p className="text-sm text-slate-500 mt-1 mb-3">
                        Breakdown of invoice payment statuses
                    </p>

                    <div className="h-[230px]">
                        <ResponsiveContainer width="100%" height="100%">
                            <BarChart
                                data={chartData.invoiceStatuses}
                                margin={{ bottom: 5 }}
                            >
                                <CartesianGrid
                                    strokeDasharray="3 3"
                                    vertical={false}
                                />

                                <XAxis dataKey="status" />

                                <YAxis allowDecimals={false} />

                                <Tooltip />

                                <Bar
                                    dataKey="count"
                                    fill="#0D3670"
                                    radius={[5, 5, 0, 0]}
                                />
                            </BarChart>
                        </ResponsiveContainer>
                    </div>
                </div>

                {/* Monthly Invoice Totals */}
                <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-4 xl:col-span-2">
                    <h2 className="text-lg font-semibold text-slate-800">
                        Monthly Invoiced Totals
                    </h2>

                    <p className="text-sm text-slate-500 mt-1 mb-3">
                        Total value of invoices issued over the last six months
                    </p>

                    <div className="h-[250px]">
                        <ResponsiveContainer width="100%" height="100%">
                            <LineChart data={chartData.monthlyInvoices}>
                                <CartesianGrid
                                    strokeDasharray="3 3"
                                    vertical={false}
                                />

                                <XAxis dataKey="month" />

                                <YAxis />

                                <Tooltip />

                                <Line
                                    type="monotone"
                                    dataKey="amount"
                                    stroke="#1557B0"
                                    strokeWidth={3}
                                    dot={{ r: 4 }}
                                    activeDot={{ r: 6 }}
                                />
                            </LineChart>
                        </ResponsiveContainer>
                    </div>
                </div>

            </section>

        </div>
    );
}

export default DashboardPage;
