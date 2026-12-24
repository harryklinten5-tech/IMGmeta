import express from 'express';
import cors from 'cors';
import multer from 'multer';
import exifr from 'exifr';
import { fileTypeFromBuffer } from 'file-type';
import { randomUUID } from 'node:crypto';

const app = express();
const PORT = Number(process.env.PORT || 4000);
const MAX_FILE_SIZE = 25 * 1024 * 1024;
const allowed = new Set(['image/jpeg','image/png','image/webp','image/gif','image/tiff','image/heic','image/heif','image/avif','image/bmp','image/x-canon-cr2','image/x-nikon-nef','image/x-sony-arw','image/x-adobe-dng','image/jp2','image/jpx']);
app.use(cors());
app.use(express.json({ limit: '1mb' }));
const upload = multer({ storage: multer.memoryStorage(), limits: { fileSize: MAX_FILE_SIZE, files: 1 } });

function decimal(coords: any, ref: any) {
  if (typeof coords === 'number') return coords;
  if (!Array.isArray(coords) || coords.length < 3) return null;
  const value = Number(coords[0]) + Number(coords[1])/60 + Number(coords[2])/3600;
  return ref === 'S' || ref === 'W' ? -value : value;
}
function clean(value: any): any {
  if (value instanceof Date) return value.toISOString();
  if (typeof value === 'bigint') return value.toString();
  if (Array.isArray(value)) return value.map(clean);
  if (value && typeof value === 'object') {
    if (ArrayBuffer.isView(value)) return Array.from(value as any);
    return Object.fromEntries(Object.entries(value).map(([k,v]) => [k, clean(v)]));
  }
  if (typeof value === 'number' && !Number.isFinite(value)) return null;
  return value;
}
app.get('/api/health', (_req,res) => res.json({ status: 'ok', service: 'IMGmeta API' }));
app.post('/api/analyze', upload.single('image'), async (req,res) => {
  const file = req.file;
  if (!file) return res.status(400).json({ error: 'Choose an image to analyze.' });
  try {
    const detected = await fileTypeFromBuffer(file.buffer);
    if (!detected || !allowed.has(detected.mime)) {
      return res.status(415).json({ error: 'This file does not appear to be a supported image. Try JPEG, PNG, WebP, GIF, TIFF, HEIC/HEIF, AVIF, BMP or a supported camera RAW file.' });
    }
    const tags: any = await exifr.parse(file.buffer, { tiff: true, exif: true, gps: true, iptc: true, xmp: true, icc: true, jfif: true, ihdr: true, translateValues: true, reviveValues: true, sanitize: true });
    const metadata = tags ? clean(tags) : {};
    const latitude = decimal(tags?.latitude ?? tags?.GPSLatitude, tags?.GPSLatitudeRef);
    const longitude = decimal(tags?.longitude ?? tags?.GPSLongitude, tags?.GPSLongitudeRef);
    const gps = latitude !== null && longitude !== null ? { latitude, longitude, mapsUrl: `https://www.google.com/maps?q=${latitude},${longitude}` } : null;
    const result = {
      id: randomUUID(), file: { name: file.originalname, size: file.size, mimeType: detected.mime, extension: detected.ext },
      summary: { make: tags?.Make ?? null, model: tags?.Model ?? null, software: tags?.Software ?? null, capturedAt: tags?.DateTimeOriginal ?? tags?.CreateDate ?? tags?.DateTimeCreated ?? null, width: tags?.ExifImageWidth ?? tags?.ImageWidth ?? tags?.width ?? null, height: tags?.ExifImageHeight ?? tags?.ImageHeight ?? tags?.height ?? null, orientation: tags?.Orientation ?? null, lens: tags?.LensModel ?? tags?.Lens ?? null, focalLength: tags?.FocalLength ?? null, aperture: tags?.FNumber ?? tags?.ApertureValue ?? null, iso: tags?.ISO ?? null, exposureTime: tags?.ExposureTime ?? null, flash: tags?.Flash ?? null },
      gps, metadata, metadataFound: Object.keys(metadata).length > 0,
      notice: 'Metadata is supplied by the file and can be missing, stripped or edited. It does not independently verify the device, capture time or location.'
    };
    return res.json(result);
  } catch (error) {
    console.error('Metadata analysis failed:', error);
    return res.status(422).json({ error: 'Could not read metadata from this image. The image may be damaged or use an unsupported encoding.' });
  }
});
app.use((err: any, _req: express.Request, res: express.Response, _next: express.NextFunction) => {
  if (err instanceof multer.MulterError && err.code === 'LIMIT_FILE_SIZE') return res.status(413).json({ error: 'Image is too large. Maximum upload size is 25 MB.' });
  console.error(err);
  return res.status(400).json({ error: 'Upload failed. Please try another image.' });
});
app.listen(PORT, () => console.log(`IMGmeta API listening on http://localhost:${PORT}`));
