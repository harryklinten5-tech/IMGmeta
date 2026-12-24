import { useMemo, useState } from 'react';
import { Aperture, ArrowDownToLine, Camera, CheckCircle2, Clock3, FileImage, ImagePlus, MapPin, Ruler, ShieldCheck } from 'lucide-react';
import type { Analysis } from '../types';
import { downloadJson, formatBytes, formatValue } from '../lib/format';
import { MetadataTable } from './MetadataTable';
type Props = { result: Analysis; previewUrl: string; onReset: () => void };
export function AnalysisReport({ result, previewUrl, onReset }: Props) {
  const [tab, setTab] = useState<'overview' | 'metadata'>('overview');
  const summary = result.summary || {};
  const device = [summary.make, summary.model].filter(Boolean).join(' ') || 'Device not identified';
  const facts = useMemo(() => [
    { icon: Camera, label: 'Camera', value: device },
    { icon: Clock3, label: 'Capture date', value: formatValue(summary.capturedAt) },
    { icon: Aperture, label: 'Lens', value: summary.lens || 'Lens not identified' },
    { icon: Ruler, label: 'Dimensions', value: summary.width && summary.height ? `${summary.width} × ${summary.height} px` : 'Not available' },
  ], [device, summary]);
  return <section className="report-card" aria-live="polite">
    <div className="report-header"><div><div className="status-label"><CheckCircle2 size={15}/> ANALYSIS COMPLETE</div><h2>Image report</h2><p>{result.file.name} · {formatBytes(result.file.size)} · {result.file.mimeType}</p></div><div className="report-actions"><button className="button button-secondary" onClick={() => downloadJson(result)}><ArrowDownToLine size={16}/> Export JSON</button><button className="button button-secondary" onClick={onReset}><ImagePlus size={16}/> New image</button></div></div>
    <div className="report-overview">
      <div className="report-image">{previewUrl ? <img src={previewUrl} alt="Analyzed image"/> : <div className="file-placeholder"><FileImage size={38}/><span>Preview unavailable for this format</span></div>}<div className="image-caption"><FileImage size={14}/>{result.file.extension.toUpperCase()} {summary.width && summary.height ? `· ${summary.width} × ${summary.height}` : ''}</div></div>
      <div className="fact-grid">{facts.map(({icon: Icon,label,value}) => <div className="fact-card" key={label}><Icon size={17}/><div><span>{label}</span><strong>{value}</strong></div></div>)}
        <div className="fact-card gps-card"><MapPin size={17}/><div><span>GPS location</span>{result.gps ? <><strong>Coordinates found</strong><a href={result.gps.mapsUrl} target="_blank" rel="noreferrer">{result.gps.latitude.toFixed(6)}, {result.gps.longitude.toFixed(6)} · Open map ↗</a></> : <strong>No GPS data found</strong>}</div></div>
      </div>
    </div>
    <div className="report-tabs" role="tablist" aria-label="Report sections"><button role="tab" aria-selected={tab === 'overview'} className={tab === 'overview' ? 'active' : ''} onClick={() => setTab('overview')}>Key details</button><button role="tab" aria-selected={tab === 'metadata'} className={tab === 'metadata' ? 'active' : ''} onClick={() => setTab('metadata')}>All metadata <span>{Object.keys(result.metadata).length}</span></button></div>
    {tab === 'overview' ? <div className="key-details">{Object.entries(summary).filter(([,value]) => value != null && value !== '').map(([key,value]) => <div className="metadata-row" key={key}><span>{key.replace(/([A-Z])/g,' $1').replace(/^./,c=>c.toUpperCase())}</span><strong>{formatValue(value)}</strong></div>)}</div> : <MetadataTable metadata={result.metadata}/>}
    {!result.metadataFound && <p className="empty-note">No embedded metadata was found. The image may have been stripped of EXIF data or may not contain camera information.</p>}
    <div className="notice"><ShieldCheck size={17}/><span>{result.notice}</span></div>
  </section>;
}
