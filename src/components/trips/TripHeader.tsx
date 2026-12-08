
import { Plus } from "lucide-react";

interface Props {
    onAddTrip: () => void;
}

function TripHeader({ onAddTrip }: Props) {
    return (
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
                <h1 className="text-2xl font-bold tracking-tight text-slate-900">
                    Trips
                </h1>

                <p className="text-sm text-slate-500 mt-1">
                    Manage and monitor all company trips
                </p>
            </div>

            <button
                onClick={onAddTrip}
                className="inline-flex items-center justify-center gap-2 bg-[var(--wcs-blue)] text-white px-4 py-2.5 rounded-lg text-sm font-medium shadow-sm hover:bg-[var(--wcs-blue-hover)] transition-colors"
            >
                <Plus size={18} />
                Add Trip
            </button>
        </div>
    );
}

export default TripHeader;
