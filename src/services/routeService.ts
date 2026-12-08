
export interface RoadRoute {
    coordinates: [number, number][];
    distanceMeters: number;
    durationSeconds: number;
}

interface OSRMResponse {
    code: string;
    message?: string;
    routes?: {
        distance: number;
        duration: number;
        geometry: {
            type: string;
            coordinates: [number, number][];
        };
    }[];
}

export async function getRoadRoute(
    pickupLatitude: number,
    pickupLongitude: number,
    deliveryLatitude: number,
    deliveryLongitude: number
): Promise<RoadRoute> {

    const coordinates =
        `${pickupLongitude},${pickupLatitude};` +
        `${deliveryLongitude},${deliveryLatitude}`;

    const url =
        `https://router.project-osrm.org/route/v1/driving/${coordinates}` +
        `?overview=full&geometries=geojson`;

    const response = await fetch(url);

    if (!response.ok) {
        throw new Error("Unable to contact the routing service.");
    }

    const data: OSRMResponse = await response.json();

    if (data.code !== "Ok" || !data.routes?.length) {
        throw new Error(data.message || "No road route found.");
    }

    const route = data.routes[0];

    return {
        coordinates: route.geometry.coordinates.map(
            ([longitude, latitude]) => [latitude, longitude]
        ),
        distanceMeters: route.distance,
        durationSeconds: route.duration,
    };
}
