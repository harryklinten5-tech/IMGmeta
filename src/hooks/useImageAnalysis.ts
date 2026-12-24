import { useCallback, useEffect, useState } from 'react';
import exifr from 'exifr';
import type { Analysis } from '../types';

const MAX_SIZE = 25 * 1024 * 1024;
const ACCEPTED = /\.(jpe?g|png|webp|gif|tiff?|heic|heif|avif|bmp|dng|cr2|nef|arw)$/i;\nconst PREVIEWABLE_MIME = new Set(['image/jpeg', 'image/png', 'image/webp', 'image/gif', 'image/bmp', 'image/avif']);
const PREVIEWABLE = /\.(jpe?g|png|webp|gif|bmp|avif)$/i;

function clean(value: any): any {
  if (value instanceof Date) return value.toISOString();
  if (typeof value === 'bigint') return value.toString();
  if (Array.isArray(value)) return value.map(clean);
  if (value && typeof value === 'object') {
    if (ArrayBuffer.isView(value)) return Array.from(value as any);
    return Object.fromEntries(Object.entries(value).map(([key, item]) => [key, clean(item)]));
  }
  if (typeof value === 'number' && !Number.isFinite(value)) return null;
  return value;
}

export function useImageAnalysis() {
  const [file, setFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState('');
  const [result, setResult] = useState<Analysis | null>(null);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  useEffect(() => () => {
    if (previewUrl) URL.revokeObjectURL(previewUrl);
  }, [previewUrl]);

  const selectFile = useCallback((next?: File) => {
    if (!next) return;
    if (!(ACCEPTED.test(next.name) || ['image/jpeg','image/png','image/webp','image/gif','image/tiff','image/heic','image/heif','image/avif','image/bmp'].includes(next.type))) {
      setFile(null); setResult(null); setPreviewUrl(''); setError('Choose a supported image file.'); return;
    }
    if (next.size > MAX_SIZE) {
      setFile(null); setResult(null); setPreviewUrl(''); setError('Image is too large. The maximum file size is 25 MB.'); return;
    }
    if (next.size === 0) {
      setFile(null); setResult(null); setPreviewUrl(''); setError('This file is empty. Choose another image.'); return;
    }
    setError('');
    setResult(null);
    setFile(next);
    setPreviewUrl(PREVIEWABLE.test(next.name) || PREVIEWABLE_MIME.has(next.type) ? URL.createObjectURL(next) : '');
  }, []);

  const analyze = useCallback(async () => {
    if (!file || busy) return;
    setBusy(true);
    setError('');
    try {
      const tags: any = await exifr.parse(file, {
        tiff: true, exif: true, gps: true, iptc: true, xmp: true,
        icc: true, jfif: true, ihdr: true, translateValues: true,
        reviveValues: true, sanitize: true
      });
      const metadata = tags ? clean(tags) : {};
      const latitude = typeof tags?.latitude === 'number' ? tags.latitude : null;
      const longitude = typeof tags?.longitude === 'number' ? tags.longitude : null;
      const gps = latitude !== null && longitude !== null
        ? { latitude, longitude, mapsUrl: `https://www.google.com/maps?q=${latitude},${longitude}` }
        : null;
      const extension = file.name.includes('.') ? file.name.split('.').pop()!.toLowerCase() : 'image';
      setResult({
        id: crypto.randomUUID(),
        file: { name: file.name, size: file.size, mimeType: file.type || 'application/octet-stream', extension },
        summary: {
          make: tags?.Make ?? null, model: tags?.Model ?? null, software: tags?.Software ?? null,
          capturedAt: tags?.DateTimeOriginal ?? tags?.CreateDate ?? tags?.DateTimeCreated ?? null,
          width: tags?.ExifImageWidth ?? tags?.ImageWidth ?? tags?.width ?? null,
          height: tags?.ExifImageHeight ?? tags?.ImageHeight ?? tags?.height ?? null,
          orientation: tags?.Orientation ?? null, lens: tags?.LensModel ?? tags?.Lens ?? null,
          focalLength: tags?.FocalLength ?? null, aperture: tags?.FNumber ?? tags?.ApertureValue ?? null,
          iso: tags?.ISO ?? null, exposureTime: tags?.ExposureTime ?? null, flash: tags?.Flash ?? null
        },
        gps, metadata, metadataFound: Object.keys(metadata).length > 0,
        notice: 'Metadata is read directly from this file in your browser. It can be missing, stripped or edited and does not independently verify the device, capture time or location.'
      });
    } catch {
      setError('Could not read metadata from this image. The file may be damaged or use an unsupported encoding.');
    } finally {
      setBusy(false);
    }
  }, [file, busy]);

  const reset = useCallback(() => {
    setFile(null); setResult(null); setError(''); setPreviewUrl('');
  }, []);

  return { file, previewUrl, result, error, busy, selectFile, analyze, reset };
}
