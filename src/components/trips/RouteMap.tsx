
import { Fragment, useEffect, useMemo, useState } from "react";

import {
    MapContainer,
    TileLayer,
    Polyline,
    Marker,
    Popup,
    useMap,
} from "react-leaflet";

import "leaflet/dist/leaflet.css";
import L from "leaflet";

import type { Trip } from "../../types/trip";
import {
    getRoadRoute,
    type RoadRoute,
} from "../../services/routeService";

const pickupIcon = L.divIcon({
    className: "",
    html: `
        <div style="
            width: 32px;
            height: 32px;
            background: #1557B0;
            border: 3px solid white;
            border-radius: 50% 50% 50% 0;
            transform: rotate(-45deg);
            box-shadow: 0 2px 6px rgba(0,0,0,0.3);
            display: flex;
            align-items: center;
            justify-content: center;
        ">
            <div style="
                width: 8px;
                height: 8px;
                background: white;
                border-radius: 50%;
            "></div>
        </div>
    `,
    iconSize: [32, 32],
    iconAnchor: [16, 32],
    popupAnchor: [0, -32],
});

const deliveryIcon = L.divIcon({
    className: "",
    html: `
        <div style="
            width: 32px;
            height: 32px;
            background: #E3182B;
            border: 3px solid white;
            border-radius: 50% 50% 50% 0;
            transform: rotate(-45deg);
            box-shadow: 0 2px 6px rgba(0,0,0,0.3);
            display: flex;
            align-items: center;
            justify-content: center;
        ">
            <div style="
                width: 8px;
                height: 8px;
                background: white;
                border-radius: 50%;
            "></div>
        </div>
    `,
    iconSize: [32, 32],
    iconAnchor: [16, 32],
    popupAnchor: [0, -32],
});

interface RouteMapProps {
    trips: Trip[];
}

function formatDistance(meters: number) {
    return `${(meters / 1000).toFixed(1)} km`;
}

function formatTripTime(value: string | null) {
    if (!value) return "Not yet recorded";

    const date = new Date(value);

    if (Number.isNaN(date.getTime())) return value;

    return date.toLocaleTimeString([], {
        hour: "2-digit",
        minute: "2-digit",
    });
}

function formatDuration(seconds: number) {
    const totalMinutes = Math.round(seconds / 60);
    const hours = Math.floor(totalMinutes / 60);
    const minutes = totalMinutes % 60;

    if (hours === 0) return `${minutes} min`;

    return `${hours} hr ${minutes} min`;
}


function MapFocus({
    trip,
    roadRoute,
}: {
    trip: {
        pickup: { latitude: number | null; longitude: number | null };
        delivery: { latitude: number | null; longitude: number | null };
    } | undefined;
    roadRoute: RoadRoute | undefined;
}) {
    const map = useMap();

    useEffect(() => {
        if (!trip) return;

        const { pickup, delivery } = trip;

        if (
            pickup.latitude === null ||
            pickup.longitude === null ||
            delivery.latitude === null ||
            delivery.longitude === null
        ) {
            return;
        }

        // Prefer the complete road geometry from OSRM.
        // Fall back to pickup and delivery coordinates if unavailable.
        const boundsCoordinates: [number, number][] =
            roadRoute?.coordinates.length
                ? roadRoute.coordinates
                : [
                    [pickup.latitude, pickup.longitude],
                    [delivery.latitude, delivery.longitude],
                ];

        map.fitBounds(boundsCoordinates, {
            padding: [50, 50],
            maxZoom: 10,
            animate: true,
        });
    }, [map, trip, roadRoute]);

    return null;
}

function RouteMap({ trips }: RouteMapProps) {

    const mappedTrips = useMemo(() => {
        return trips.flatMap((trip) => {
            const pickup = trip.pickup;
            const delivery = trip.delivery;

            if (
                !pickup ||
                !delivery ||
                pickup.latitude === null ||
                pickup.longitude === null ||
                delivery.latitude === null ||
                delivery.longitude === null
            ) {
                return [];
            }

            return [{ trip, pickup, delivery }];
        });
    }, [trips]);

    const [routes, setRoutes] = useState<Record<string, RoadRoute>>({});
    const [routeErrors, setRouteErrors] = useState<Record<string, string>>({});
    const [loadingRoutes, setLoadingRoutes] = useState(true);
    const [selectedTripId, setSelectedTripId] = useState<string | null>(null);

    // Fetch road routes when the mapped trips change.
    useEffect(() => {
        let active = true;

        async function loadRoutes() {
            setRoutes({});
            setRouteErrors({});

            if (mappedTrips.length === 0) {
                setLoadingRoutes(false);
                return;
            }

            setLoadingRoutes(true);

            // Sequential requests avoid sending a burst to the public demo server.
            for (const { trip, pickup, delivery } of mappedTrips) {
                try {
                    const route = await getRoadRoute(
                        pickup.latitude!,
                        pickup.longitude!,
                        delivery.latitude!,
                        delivery.longitude!
                    );

                    if (!active) return;

                    setRoutes((previous) => ({
                        ...previous,
                        [trip.id]: route,
                    }));
                } catch (error) {
                    if (!active) return;

                    const message =
                        error instanceof Error
                            ? error.message
                            : "Unable to calculate road route.";

                    setRouteErrors((previous) => ({
                        ...previous,
                        [trip.id]: message,
                    }));
                }
            }

            if (active) {
                setLoadingRoutes(false);
            }
        }

        loadRoutes();

        return () => {
            active = false;
        };
    }, [mappedTrips]);

    return (
        <section className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">

            <div className="p-5 border-b border-slate-200">
                <h2 className="text-lg font-semibold text-slate-800">
                    International Logistics Routes
                </h2>

                <p className="text-sm text-slate-500 mt-1">
                    Road routes calculated using OpenStreetMap data
                </p>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-[300px_minmax(0,1fr)]">
                <aside className="max-h-[480px] overflow-y-auto border-r border-slate-200 bg-white">
                    <div className="border-b border-slate-200 p-4">
                    <h3 className="font-semibold text-slate-800">Trips</h3>
                    <p className="mt-1 text-sm text-slate-500">
                        {mappedTrips.length} trips with mapped locations
                    </p>
                    </div>

                    <div className="divide-y divide-slate-100">
                    {mappedTrips.map(({ trip, pickup, delivery }) => {
                        const isSelected = trip.id === selectedTripId;

                        return (
                        <button
                            key={trip.id}
                            type="button"
                            onClick={() => setSelectedTripId(trip.id)}
                            className={`w-full p-3 text-left transition-colors ${
                            isSelected
                                ? "border-l-4 border-blue-600 bg-blue-50"
                                : "border-l-4 border-transparent hover:bg-slate-50"
                            }`}
                        >
                            <div className="flex items-center justify-between gap-2">
                            <span className="text-sm font-semibold text-slate-800">
                                Trip {trip.id.slice(0, 8)}
                            </span>
                            <span className="text-xs capitalize text-slate-500">
                                {trip.status.replace("_", " ")}
                            </span>
                            </div>

                            <p className="mt-2 text-sm text-slate-700">
                            {pickup.name} → {delivery.name}
                            </p>

                            <p className="mt-1 text-xs text-slate-500">
                            {trip.customers?.customer_name ?? "No customer"} ·{" "}
                            {trip.vehicles?.registration_number ?? "No vehicle"}
                            </p>
                        </button>
                        );
                    })}
                    </div>
                </aside>

                <div className="h-[480px] w-full min-w-0">

               <MapContainer
                    center={[-20, 25]}
                    zoom={4}
                    minZoom={3}
                    maxBounds={[
                        [-85, -180],
                        [85, 180],
                    ]}
                    maxBoundsViscosity={1.0}
                    scrollWheelZoom={true}
                    style={{ height: "100%", width: "100%" }}
                >

                    <TileLayer
                        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
                        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                        noWrap={true}
                    />

                    <MapFocus
                        trip={mappedTrips.find(
                            ({ trip }) => trip.id === selectedTripId
                        )}
                        roadRoute={
                            selectedTripId
                                ? routes[selectedTripId]
                                : undefined
                        }
                    />

                    {mappedTrips.map(({ trip, pickup, delivery }) => {

                        const isSelected = trip.id === selectedTripId;

                        const pickupCoordinates: [number, number] = [
                            pickup.latitude!,
                            pickup.longitude!,
                        ];

                        const deliveryCoordinates: [number, number] = [
                            delivery.latitude!,
                            delivery.longitude!,
                        ];

                        const roadRoute = routes[trip.id];
                        const routeError = routeErrors[trip.id];

                        // Use the road geometry when available.
                        // Otherwise, show a clearly identified straight-line fallback.
                        const routeCoordinates =
                            roadRoute?.coordinates ??
                            [pickupCoordinates, deliveryCoordinates];

                        const routeColor = isSelected
                            ? "#F59E0B"
                            : !roadRoute
                            ? "#D97706"
                            : trip.status === "completed"
                            ? "#16A34A"
                            : trip.status === "in_progress"
                            ? "#1557B0"
                            : trip.status === "cancelled"
                            ? "#94A3B8"
                            : "#64748B";

                        return (
                            <Fragment key={trip.id}>

                                {/* Road route or fallback connection */}
                                <Polyline
                                    positions={routeCoordinates}
                                    pathOptions={{
                                        color: routeColor,
                                        weight: isSelected ? 7 : 3,
                                        opacity: selectedTripId && !isSelected ? 0.25 : 0.8,
                                        dashArray:
                                            !roadRoute ||
                                            trip.status === "pending" ||
                                            trip.status === "cancelled"
                                                ? "8 8"
                                                : undefined,
                                    }}
                                >
                                    
                                
                                <Popup>
                                    <div className="min-w-[220px] space-y-2">

                                        <h3 className="font-bold text-base">
                                            Trip Details
                                        </h3>

                                        <div>
                                            <strong>Trip ID:</strong> {trip.id.slice(0, 8)}
                                        </div>

                                        <div>
                                            <strong>Route:</strong>
                                            <br />
                                            {pickup.name} → {delivery.name}
                                        </div>

                                        <div>
                                            <strong>Status:</strong>{" "}
                                            {trip.status.replace("_", " ").toUpperCase()}
                                        </div>

                                        <hr />

                                        <div>
                                            <strong>Customer:</strong>
                                            <br />
                                            {trip.customers?.customer_name ?? "Not assigned"}
                                        </div>

                                        <div>
                                            <strong>Driver:</strong>
                                            <br />
                                            {trip.drivers?.full_name ?? "Not assigned"}
                                        </div>

                                        <div>
                                            <strong>Vehicle:</strong>
                                            <br />
                                            {trip.vehicles
                                                ? `${trip.vehicles.registration_number} - ${trip.vehicles.make} ${trip.vehicles.model}`
                                                : "Not assigned"}
                                        </div>

                                        <div>
                                            <strong>Cargo:</strong>
                                            <br />
                                            {trip.cargo_description}
                                        </div>

                                        <hr />

                                        {roadRoute ? (
                                            <>
                                                <div>
                                                    <strong>Road distance:</strong>{" "}
                                                    {formatDistance(roadRoute.distanceMeters)}
                                                </div>

                                                <div>
                                                    <strong>Estimated driving time:</strong>{" "}
                                                    {formatDuration(roadRoute.durationSeconds)}
                                                </div>
                                            </>
                                        ) : (
                                            <div>
                                                <strong>Road route unavailable</strong>
                                                <br />
                                                {routeError ?? "Calculating road route..."}
                                            </div>
                                        )}

                                        <hr />

                                        <div>
                                            <strong>Trip date:</strong>
                                            <br />
                                            {trip.trip_date}
                                        </div>

                                        <div>
                                            <strong>Departure:</strong>
                                            <br />
                                            {formatTripTime(trip.departure_time)}
                                        </div>

                                        <div>
                                            <strong>Arrival:</strong>
                                            <br />
                                            {formatTripTime(trip.arrival_time)}
                                        </div>

                                    </div>
                                </Popup>


                                </Polyline>

                                {/* Pickup marker */}
                                <Marker
                                    position={pickupCoordinates}
                                    icon={pickupIcon}
                                >
                                    <Popup>
                                        <strong>Pickup</strong>
                                        <br />
                                        {pickup.name}
                                        <br />
                                        {pickup.city}, {pickup.country}
                                        <br />
                                        Precision: {pickup.precision}
                                        <br />
                                        Trip: {trip.id.slice(0, 8)}
                                    </Popup>
                                </Marker>

                                {/* Delivery marker */}
                                <Marker
                                    position={deliveryCoordinates}
                                    icon={deliveryIcon}
                                >
                                    <Popup>
                                        <strong>Delivery</strong>
                                        <br />
                                        {delivery.name}
                                        <br />
                                        {delivery.city}, {delivery.country}
                                        <br />
                                        Precision: {delivery.precision}
                                        <br />
                                        Trip: {trip.id.slice(0, 8)}
                                    </Popup>
                                </Marker>

                            </Fragment>
                        );
                    })}

                </MapContainer>
            </div>
            </div>

            {/* Map legend */}
            <div className="p-4 flex flex-wrap gap-5 text-sm text-slate-600 border-t border-slate-200">

                <div className="flex items-center gap-2">
                    <span className="w-3 h-3 rounded-full bg-blue-600" />
                    Pickup
                </div>

                <div className="flex items-center gap-2">
                    <span className="w-3 h-3 rounded-full bg-red-600" />
                    Delivery
                </div>

                <div className="flex items-center gap-2">
                    <span className="w-5 h-1 bg-green-600" />
                    Completed
                </div>

                <div className="flex items-center gap-2">
                    <span className="w-5 h-1 bg-blue-600" />
                    In progress
                </div>

                <div className="flex items-center gap-2">
                    <span className="w-5 border-t-2 border-dashed border-slate-500" />
                    Pending / Cancelled
                </div>

                <div className="flex items-center gap-2">
                    <span className="w-5 border-t-2 border-dashed border-amber-600" />
                    Direct-line fallback
                </div>

            </div>

            <div className="px-4 pb-4 text-xs text-slate-400">
                {loadingRoutes
                    ? "Calculating road routes..."
                    : "Road route calculation finished."}
                {` ${Object.keys(routes).length} road routes calculated.`}
                {` ${Object.keys(routeErrors).length} routes unavailable.`}
                {` ${mappedTrips.length} of ${trips.length} trips mapped.`}
                {" "}Driving times are estimates, not live traffic predictions.
            </div>

        </section>
    );
}

export default RouteMap;
