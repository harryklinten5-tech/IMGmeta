import { useRef, useState } from 'react';
import { FileImage, ImagePlus, ShieldCheck, UploadCloud, X } from 'lucide-react';
import { formatBytes } from '../lib/format';
type Props = { file: File | null; previewUrl: string; error: string; busy: boolean; onSelect: (file?: File) => void; onAnalyze: () => void; onReset: () => void };
export function UploadPanel({ file, previewUrl, error, busy, onSelect, onAnalyze, onReset }: Props) {
  const input = useRef<HTMLInputElement>(null);
  const [dragging, setDragging] = useState(false);
  return <section className="upload-card" aria-label="Image upload">
    <div className={`dropzone ${dragging ? 'is-dragging' : ''} ${file ? 'has-file' : ''}`}
      onDragOver={e => { e.preventDefault(); setDragging(true); }} onDragLeave={() => setDragging(false)}
      onDrop={e => { e.preventDefault(); setDragging(false); onSelect(e.dataTransfer.files[0]); }}
      onClick={() => !file && input.current?.click()} role="button" tabIndex={0}
      onKeyDown={e => { if (!file && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); input.current?.click(); } }}>
      <input ref={input} type="file" accept="image/*,.heic,.heif,.avif,.tif,.tiff,.dng,.cr2,.nef,.arw" hidden onChange={e => { onSelect(e.target.files?.[0]); e.currentTarget.value = ''; }} />
      {file ? <><div className="preview-wrap">{previewUrl ? <img src={previewUrl} alt="Selected image preview" /> : <FileImage size={34} />}</div><h3 className="selected-name">{file.name}</h3><p>{formatBytes(file.size)} · Ready to inspect</p><button className="icon-button remove-file" onClick={e => { e.stopPropagation(); onReset(); }} aria-label="Remove selected image"><X size={17}/></button></> :
      <><div className="upload-icon"><UploadCloud size={28}/></div><h3>Drop an image to get started</h3><p>or <span className="text-link">browse files</span> on your device</p><span className="format-list">JPEG · PNG · WEBP · HEIC · TIFF · AVIF · RAW</span></>}
    </div>
    <div className="upload-meta"><span><ShieldCheck size={15}/> Files are processed temporarily</span><span>Up to 25 MB</span></div>
    {error && <div className="error-message" role="alert">{error}</div>}
    <button className="button button-primary analyze-button" disabled={!file || busy} onClick={onAnalyze}>{busy ? <><span className="spinner"/> Analyzing image…</> : <><ImagePlus size={18}/> Analyze image <span aria-hidden="true">→</span></>}</button>
    <p className="privacy-footnote">Your image is analyzed in memory. It is not added to an image library.</p>
  </section>;
}
