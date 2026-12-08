
import type { Trip } from "../../types/trip";

interface Props {
    trips: Trip[];
    onEdit: (trip: Trip) => void;
    onDelete: (trip: Trip) => void;
}

function TripTable({ trips, onEdit, onDelete }: Props) {
    const getStatusClass = (status: Trip["status"]) => {
        switch (status) {
            case "completed":
                return "bg-green-50 text-green-700 ring-green-600/20";

            case "in_progress":
                return "bg-blue-50 text-blue-700 ring-blue-600/20";

            case "pending":
                return "bg-amber-50 text-amber-700 ring-amber-600/20";

            case "cancelled":
                return "bg-red-50 text-red-700 ring-red-600/20";

            default:
                return "bg-slate-100 text-slate-700 ring-slate-600/20";
        }
    };

    const formatDate = (date: string) => {
        return new Date(date).toLocaleDateString("en-GB", {
            day: "2-digit",
            month: "short",
            year: "numeric",
        });
    };

    return (
        <div className="rounded-xl border border-slate-200 bg-white shadow-sm">
            <div className="max-h-[420px] overflow-auto rounded-xl">
                <table className="w-full min-w-[1100px] text-sm text-left">
                    <thead className="sticky top-0 z-10 bg-slate-50 border-b border-slate-200">
                        <tr className="text-xs uppercase tracking-wider text-slate-500">
                            <th className="px-6 py-4 font-semibold">Route</th>
                            <th className="px-6 py-4 font-semibold">Customer</th>
                            <th className="px-6 py-4 font-semibold">Driver</th>
                            <th className="px-6 py-4 font-semibold">Vehicle</th>
                            <th className="px-6 py-4 font-semibold">Cargo</th>
                            <th className="px-6 py-4 font-semibold">Date</th>
                            <th className="px-6 py-4 font-semibold">Status</th>
                            <th className="px-6 py-4 text-center font-semibold">Actions</th>
                        </tr>
                    </thead>

                    <tbody className="divide-y divide-slate-100">
                        {trips.length > 0 ? (
                            trips.map((trip) => (
                                <tr
                                    key={trip.id}
                                    className="transition-colors hover:bg-slate-50/80"
                                >
                                    <td className="px-6 py-4">
                                        <div className="font-medium text-slate-800">
                                            {trip.pickup_location}
                                        </div>
                                        <div className="mt-1 text-xs text-slate-500">
                                            → {trip.delivery_location}
                                        </div>
                                    </td>

                                    <td className="px-6 py-4 text-slate-600">
                                        {trip.customers?.customer_name ?? "—"}
                                    </td>

                                    <td className="px-6 py-4 text-slate-600">
                                        {trip.drivers?.full_name ?? "—"}
                                    </td>

                                    <td className="px-6 py-4 text-slate-600">
                                        {trip.vehicles?.registration_number ?? "—"}
                                    </td>

                                    <td className="px-6 py-4 text-slate-600">
                                        {trip.cargo_description}
                                    </td>

                                    <td className="px-6 py-4 whitespace-nowrap text-slate-600">
                                        {formatDate(trip.trip_date)}
                                    </td>

                                    <td className="px-6 py-4">
                                        <span
                                            className={`inline-flex rounded-full px-3 py-1 text-xs font-medium capitalize ring-1 ring-inset ${getStatusClass(trip.status)}`}
                                        >
                                            {trip.status.replace("_", " ")}
                                        </span>
                                    </td>

                                    <td className="px-6 py-4">
                                        <div className="flex justify-center gap-2">
                                            <button
                                                onClick={() => onEdit(trip)}
                                                className="rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-medium text-slate-600 transition hover:border-blue-200 hover:bg-blue-50 hover:text-blue-700"
                                            >
                                                Edit
                                            </button>

                                            <button
                                                onClick={() => onDelete(trip)}
                                                className="rounded-lg border border-red-100 px-3 py-1.5 text-xs font-medium text-red-600 transition hover:bg-red-50"
                                            >
                                                Delete
                                            </button>
                                        </div>
                                    </td>
                                </tr>
                            ))
                        ) : (
                            <tr>
                                <td
                                    colSpan={8}
                                    className="px-6 py-12 text-center text-sm text-slate-500"
                                >
                                    No trips found. Try another search.
                                </td>
                            </tr>
                        )}
                    </tbody>
                </table>
            </div>
        </div>
    );
}

export default TripTable;
