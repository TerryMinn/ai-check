import React, { useState, useRef, useEffect } from 'react';
import { Download, FileText, FileSpreadsheet, Loader2, ChevronDown } from 'lucide-react';

/**
 * Reusable export dropdown.
 * Props:
 *   exports: Array<{ label: string, onExport: (format: 'csv'|'pdf') => Promise<void> }>
 */
export default function ExportButton({ exports = [] }) {
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(null); // "label-format"
  const ref = useRef(null);

  useEffect(() => {
    const handler = (e) => { if (ref.current && !ref.current.contains(e.target)) setOpen(false); };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  const handleExport = async (exportDef, format) => {
    const key = `${exportDef.label}-${format}`;
    setLoading(key);
    setOpen(false);
    try {
      await exportDef.onExport(format);
    } finally {
      setLoading(null);
    }
  };

  const isLoading = loading !== null;

  return (
    <div className="relative" ref={ref}>
      <button
        onClick={() => setOpen(o => !o)}
        disabled={isLoading}
        className="flex items-center gap-2 px-4 py-2 bg-white border border-gray-200 rounded-xl text-sm font-medium text-gray-700 hover:bg-gray-50 hover:border-amber-300 transition-all shadow-sm disabled:opacity-60"
      >
        {isLoading
          ? <Loader2 className="w-4 h-4 animate-spin text-amber-500" />
          : <Download className="w-4 h-4 text-amber-500" />
        }
        Export
        <ChevronDown className={`w-3.5 h-3.5 transition-transform ${open ? 'rotate-180' : ''}`} />
      </button>

      {open && (
        <div className="absolute right-0 top-full mt-2 w-64 bg-white rounded-2xl shadow-xl border border-gray-100 overflow-hidden z-50">
          <div className="px-4 py-2.5 border-b bg-gray-50">
            <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide">Download Report</p>
          </div>

          {exports.map((exportDef) => (
            <div key={exportDef.label} className="px-3 py-2 border-b last:border-0">
              <p className="text-xs font-medium text-gray-500 mb-1.5 px-1">{exportDef.label}</p>
              <div className="flex gap-2">
                <button
                  onClick={() => handleExport(exportDef, 'csv')}
                  className="flex-1 flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg text-xs font-semibold text-emerald-700 bg-emerald-50 hover:bg-emerald-100 transition-colors"
                >
                  <FileSpreadsheet className="w-3.5 h-3.5" />
                  CSV
                </button>
                <button
                  onClick={() => handleExport(exportDef, 'pdf')}
                  className="flex-1 flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg text-xs font-semibold text-red-700 bg-red-50 hover:bg-red-100 transition-colors"
                >
                  <FileText className="w-3.5 h-3.5" />
                  PDF
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}