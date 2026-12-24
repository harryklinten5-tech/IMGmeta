import { useMemo, useState } from 'react';
import { Search } from 'lucide-react';
import { formatValue, prettyLabel } from '../lib/format';
type Props = { metadata: Record<string, unknown> };
export function MetadataTable({ metadata }: Props) {
  const [query, setQuery] = useState('');
  const entries = useMemo(() => Object.entries(metadata).filter(([key, value]) => `${key} ${formatValue(value)}`.toLowerCase().includes(query.toLowerCase())), [metadata, query]);
  return <div className="metadata-panel">
    <label className="metadata-search"><Search size={16}/><input value={query} onChange={e => setQuery(e.target.value)} placeholder="Search metadata fields…" aria-label="Search metadata fields"/></label>
    {entries.length ? <div className="metadata-list">{entries.map(([key, value]) => <div className="metadata-row" key={key}><span>{prettyLabel(key)}</span><strong>{formatValue(value)}</strong></div>)}</div> : <p className="no-results">No metadata fields match “{query}”.</p>}
    <p className="result-count">Showing {entries.length} of {Object.keys(metadata).length} fields</p>
  </div>;
}
