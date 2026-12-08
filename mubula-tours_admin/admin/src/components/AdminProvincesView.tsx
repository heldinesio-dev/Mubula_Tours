import React from 'react';
import { Province } from '@mubula/shared';

export interface AdminProvincesViewProps {
  provinces: Province[];
}

export const AdminProvincesView: React.FC<AdminProvincesViewProps> = ({ provinces }) => {
  return (
    <div className="space-y-4">
      <h3 className="text-xs font-bold text-white uppercase tracking-wider">
        21 Províncias de Angola e Municípios Cadastrados
      </h3>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {provinces.map(p => (
          <div
            key={p.id}
            className="p-4 rounded-2xl bg-slate-900 border border-slate-800 space-y-2 shadow-sm"
          >
            <div className="flex items-center justify-between">
              <h4 className="font-extrabold text-white text-sm">{p.name}</h4>
              <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-amber-500/10 text-amber-400 border border-amber-500/30">
                {p.code}
              </span>
            </div>
            <div className="text-xs text-slate-400">
              Terminal: <strong className="text-slate-300">{p.terminalName}</strong>
            </div>
            {p.municipalities && (
              <div className="text-[11px] text-slate-500 pt-1 border-t border-slate-800">
                Municípios: {p.municipalities.join(', ')}
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
};
