export type ImageFile = { name: string; size: number; mimeType: string; extension: string };
export type GpsData = { latitude: number; longitude: number; mapsUrl: string } | null;
export type ImageSummary = { make?: string | null; model?: string | null; software?: string | null; capturedAt?: string | null; width?: number | null; height?: number | null; orientation?: string | number | null; lens?: string | null; focalLength?: number | null; aperture?: number | null; iso?: number | null; exposureTime?: string | number | null; flash?: string | number | null };
export type Analysis = { id: string; file: ImageFile; summary: ImageSummary; gps: GpsData; metadata: Record<string, unknown>; metadataFound: boolean; notice: string };
