import { useCallback, useEffect, useState } from 'react';
import type { Analysis } from '../types';
const MAX_SIZE = 25 * 1024 * 1024;
const ACCEPTED = /\.(jpe?g|png|webp|gif|tiff?|heic|heif|avif|bmp|dng|cr2|nef|arw)$/i;
export function useImageAnalysis() {
  const [file, setFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState('');
  const [result, setResult] = useState<Analysis | null>(null);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  useEffect(() => () => { if (previewUrl) URL.revokeObjectURL(previewUrl); }, [previewUrl]);
  const selectFile = useCallback((next?: File) => {
    if (!next) return;
    if (!(next.type.startsWith('image/') || ACCEPTED.test(next.name))) { setError('Choose a supported image file.'); return; }
    if (next.size > MAX_SIZE) { setError('Image is too large. The maximum file size is 25 MB.'); return; }
    if (next.size === 0) { setError('This file is empty. Choose another image.'); return; }
    setError(''); setResult(null); setFile(next);
    setPreviewUrl(next.type.startsWith('image/') ? URL.createObjectURL(next) : '');
  }, []);
  const analyze = useCallback(async () => {
    if (!file || busy) return;
    setBusy(true); setError('');
    try {
      const body = new FormData(); body.append('image', file);
      const response = await fetch('/api/analyze', { method: 'POST', body });
      const contentType = response.headers.get('content-type') || '';
      const data = contentType.includes('application/json') ? await response.json() : null;
      if (!response.ok) throw new Error(data?.error || `Analysis failed (HTTP ${response.status}). Please try again.`);
      if (!data || !data.file || !data.metadata) throw new Error('The analysis service returned an unexpected response.');
      setResult(data as Analysis);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'Could not analyze this image. Check your connection and try again.');
    } finally { setBusy(false); }
  }, [file, busy]);
  const reset = useCallback(() => { setFile(null); setResult(null); setError(''); setPreviewUrl(''); }, []);
  return { file, previewUrl, result, error, busy, selectFile, analyze, reset, setError };
}
