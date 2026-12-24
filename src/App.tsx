import { ScanSearch, ShieldCheck, Fingerprint, Globe2, Image as ImageIcon, Github } from 'lucide-react';
import { UploadPanel } from './components/UploadPanel';
import { AnalysisReport } from './components/AnalysisReport';
import { useImageAnalysis } from './hooks/useImageAnalysis';
import './style.css';
export default function App() {
  const { file, previewUrl, result, error, busy, selectFile, analyze, reset } = useImageAnalysis();
  return <main className="app-shell">
    <header className="topbar"><a className="brand" href="/" aria-label="IMGmeta home"><span className="brand-mark"><ScanSearch size={20}/></span><span>IMG<span className="brand-accent">meta</span></span></a><div className="topbar-right"><span className="privacy-pill"><ShieldCheck size={15}/> Private by design</span><a className="github-link" href="https://github.com/harryklinten5-tech/IMGmeta" target="_blank" rel="noreferrer"><Github size={16}/> Source</a></div></header>
    <section className="hero"><div className="eyebrow"><span/> IMAGE METADATA EXPLORER</div><h1>Look closer.<br/><em>Know the details.</em></h1><p>Discover the information embedded in your images — camera settings, capture dates, GPS coordinates and more. No guesswork, just the data.</p></section>
    <section className="workspace">{result ? <AnalysisReport result={result} previewUrl={previewUrl} onReset={reset}/> : <UploadPanel file={file} previewUrl={previewUrl} error={error} busy={busy} onSelect={selectFile} onAnalyze={analyze} onReset={reset}/>}</section>
    <section className="feature-strip" aria-label="Product benefits"><article><Fingerprint size={20}/><div><strong>Camera insights</strong><p>Make, model, lens and exposure settings.</p></div></article><article><Globe2 size={20}/><div><strong>Location data</strong><p>Find GPS coordinates when they exist.</p></div></article><article><ShieldCheck size={20}/><div><strong>Privacy focused</strong><p>Temporary processing, no image archive.</p></div></article></section>
    <footer className="footer"><span>© {new Date().getFullYear()} IMGmeta</span><span><ImageIcon size={13}/> Metadata can be edited or removed; it is not proof of authenticity.</span></footer>
  </main>;
}
