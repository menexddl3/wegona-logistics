
import { Search } from "lucide-react";

interface Props {
    searchTerm: string;
    onSearchChange: (value: string) => void;
}

function TripSearch({ searchTerm, onSearchChange }: Props) {
    return (
        <div className="relative">
            <Search
                size={18}
                className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400"
            />

            <input
                type="text"
                placeholder="Search trips by route, customer, driver, vehicle..."
                value={searchTerm}
                onChange={(event) => onSearchChange(event.target.value)}
                className="w-full h-11 rounded-lg border border-slate-200 bg-white pl-11 pr-4 text-sm text-slate-800 placeholder:text-slate-400 shadow-sm outline-none transition focus:border-[var(--wcs-blue)] focus:ring-2 focus:ring-blue-100"
            />
        </div>
    );
}

export default TripSearch;
