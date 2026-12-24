import { useRef, useState } from 'react';
import { Aperture, ArrowDownToLine, Camera, CheckCircle2, Clock3, FileImage, Fingerprint, Globe2, ImagePlus, Info, LoaderCircle, MapPin, ScanSearch, ShieldCheck, UploadCloud, X } from 'lucide-react';

type Analysis = { id:string; file:{name:string;size:number;mimeType:string;extension:string}; summary:Record<string,any>; gps:{latitude:number;longitude:number;mapsUrl:string}|null; metadata:Record<string,any>; metadataFound:boolean; notice:string };
const pretty = (key:string) => key.replace(/([a-z0-9])([A-Z])/g,'$1 $2').replace(/[_-]/g,' ').replace(/^./,s=>s.toUpperCase());
const display = (v:any) => v == null || v === '' ? 'Not available' : typeof v === 'object' ? JSON.stringify(v) : String(v);
const size = (n:number) => n < 1024 ? n+' B' : n < 1048576 ? (n/1024).toFixed(1)+' KB' : (n/1048576).toFixed(2)+' MB';
export default function App() {
  const input = useRef<HTMLInputElement>(null);
  const [file,setFile] = useState<File|null>(null);
  const [preview,setPreview] = useState('');
  const [result,setResult] = useState<Analysis|null>(null);
  const [error,setError] = useState('');
  const [busy,setBusy] = useState(false);
  const [tab,setTab] = useState<'summary'|'all'>('summary');
  const [drag,setDrag] = useState(false);
  const choose = (f?:File) => { if (!f) return; setFile(f); setResult(null); setError(''); setPreview(URL.createObjectURL(f)); };
  const analyze = async () => {
    if (!file) return;
    setBusy(true); setError('');
    try { const body = new FormData(); body.append('image',file); const response = await fetch('/api/analyze',{method:'POST',body}); const data = await response.json(); if (!response.ok) throw new Error(data.error || 'Analysis failed'); setResult(data); }
    catch(e) { setError(e instanceof Error ? e.message : 'Something went wrong.'); }
    finally { setBusy(false); }
  };
  const reset = () => { setFile(null); setResult(null); setError(''); setPreview(''); if(input.current) input.current.value=''; };
  const download = () => { if (!result) return; const blob = new Blob([JSON.stringify(result,null,2)],{type:'application/json'}); const url=URL.createObjectURL(blob); const a=document.createElement('a'); a.href=url; a.download='imgmeta-report.json'; a.click(); URL.revokeObjectURL(url); };
  const summary = result?.summary || {};
  return <main className="shell">
    <nav className="nav"><a className="brand" href="#"><span className="brand-icon"><ScanSearch size={21}/></span>IMG<span>meta</span></a><div className="nav-right"><span className="privacy"><ShieldCheck size={15}/> Private analysis</span><a href="https://github.com/harryklinten5-tech/IMGmeta" target="_blank" rel="noreferrer">GitHub ↗</a></div></nav>
    <section className="hero"><div className="eyebrow"><span/> IMAGE FORENSICS, MADE SIMPLE</div><h1>Every image has a<br/><em>story to tell.</em></h1><p className="sub">Reveal the details hiding inside your images. Explore camera information, capture dates, GPS coordinates and more.</p></section>
    <section className="workspace">
      {!result ? <div className="upload-card">
        <div className={'dropzone '+(drag?'drag':'')+(file?' has-file':'')} onDragOver={e=>{e.preventDefault();setDrag(true)}} onDragLeave={()=>setDrag(false)} onDrop={e=>{e.preventDefault();setDrag(false);choose(e.dataTransfer.files[0])}} onClick={()=>!file&&input.current?.click()}>
          <input ref={input} type="file" accept="image/*,.heic,.heif,.avif,.tif,.tiff,.dng,.cr2,.nef,.arw" hidden onChange={e=>choose(e.target.files?.[0])}/>
          {file ? <><div className="preview-wrap">{preview&&file.type.startsWith('image/')&&<img src={preview} alt="Selected image preview"/>}<div className="file-icon"><FileImage/></div></div><div className="selected-name">{file.name}</div><div className="muted">{size(file.size)} · Ready to inspect</div><button className="remove" onClick={e=>{e.stopPropagation();reset()}} aria-label="Remove file"><X size={16}/></button></> : <><div className="upload-icon"><UploadCloud size={27}/></div><h3>Drop your image here</h3><p>or <button className="text-button" onClick={e=>{e.stopPropagation();input.current?.click()}}>browse files</button> from your device</p><div className="formats">JPEG · PNG · WEBP · HEIC · TIFF · AVIF · RAW</div></>}
        </div>
        <div className="upload-footer"><span><ShieldCheck size={15}/> Your image is processed temporarily</span><span>Maximum 25 MB</span></div>
        {error&&<div className="error"><Info size={16}/>{error}</div>}
        <button className="primary" disabled={!file||busy} onClick={analyze}>{busy?<><LoaderCircle className="spin" size={18}/> Analyzing image…</>:<><ScanSearch size={18}/> Extract metadata <span>→</span></>}</button>
      </div> : <div className="report">
        <div className="report-head"><div><div className="success"><CheckCircle2 size={16}/> ANALYSIS COMPLETE</div><h2>Your image report</h2><p>{result.file.name} · {size(result.file.size)} · {result.file.mimeType}</p></div><div className="actions"><button className="secondary" onClick={download}><ArrowDownToLine size={16}/> JSON</button><button className="secondary" onClick={reset}><ImagePlus size={16}/> New image</button></div></div>
        <div className="report-grid">
          <div className="report-image">{preview&&<img src={preview} alt="Analyzed image"/>}<div className="image-caption"><FileImage size={15}/>{result.file.extension.toUpperCase()} · {summary.width&&summary.height?summary.width+' × '+summary.height:'Dimensions unavailable'}</div></div>
          <div className="facts">
            <div className="fact"><Camera/><div><small>DEVICE</small><strong>{[summary.make,summary.model].filter(Boolean).join(' ')||'Not identified'}</strong></div></div>
            <div className="fact"><Clock3/><div><small>CAPTURE DATE</small><strong>{display(summary.capturedAt)}</strong></div></div>
            <div className="fact"><Aperture/><div><small>CAMERA / LENS</small><strong>{summary.lens||'Lens not identified'}</strong><small>{summary.focalLength?summary.focalLength+' mm focal length':''}</small></div></div>
            <div className="fact"><MapPin/><div><small>GPS LOCATION</small><strong>{result.gps?'Coordinates found':'No GPS data found'}</strong>{result.gps&&<a href={result.gps.mapsUrl} target="_blank" rel="noreferrer">{result.gps.latitude.toFixed(6)}, {result.gps.longitude.toFixed(6)} · Open map ↗</a>}</div></div>
          </div>
        </div>
        <div className="tabs"><button className={tab==='summary'?'active':''} onClick={()=>setTab('summary')}>Key details</button><button className={tab==='all'?'active':''} onClick={()=>setTab('all')}>All metadata ({Object.keys(result.metadata).length})</button></div>
        <div className="metadata-list">{Object.entries(tab==='all'?result.metadata:summary).map(([k,v])=><div className="meta-row" key={k}><span>{pretty(k)}</span><strong>{display(v)}</strong></div>)}</div>
        {!result.metadataFound&&<p className="empty-note">No embedded metadata was found. This image may have been stripped of its EXIF information or may not contain camera metadata.</p>}
        <div className="notice"><Info size={17}/><span>{result.notice}</span></div>
      </div>}
    </section>
    <section className="features"><div className="feature"><Fingerprint/><div><b>Device details</b><p>Camera make, model and lens information.</p></div></div><div className="feature"><Globe2/><div><b>GPS coordinates</b><p>Find embedded location data on a map.</p></div></div><div className="feature"><ShieldCheck/><div><b>Privacy first</b><p>Uploads are analyzed in memory, not saved.</p></div></div></section>
    <footer><span>© {new Date().getFullYear()} IMGmeta</span><span>Metadata is evidence from a file, not proof of authenticity.</span></footer>
  </main>;
}
