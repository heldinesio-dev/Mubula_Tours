import React from 'react';
import { TransportCompany } from '@mubula/shared';
import { AdminApi } from '../services/adminApi';

export interface AdminCompaniesViewProps {
  companies: TransportCompany[];
  authToken: string;
  onReload: () => void;
  onShowSuccess: (msg: string) => void;
}

export const AdminCompaniesView: React.FC<AdminCompaniesViewProps> = ({
  companies,
  authToken,
  onReload,
  onShowSuccess
}) => {
  return (
    <div className="space-y-4">
      <h3 className="text-xs font-bold text-white uppercase tracking-wider">
        Operadoras e Gestão de Tarifários Oficiais (Kz/km)
      </h3>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {companies.map(c => (
          <div
            key={c.id}
            className="p-5 rounded-3xl bg-slate-900 border border-slate-800 space-y-4 shadow-lg"
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div
                  className="w-10 h-10 rounded-xl flex items-center justify-center font-black text-white"
                  style={{ backgroundColor: c.logoColor || '#ea580c' }}
                >
                  {c.name.charAt(0)}
                </div>
                <div>
                  <h4 className="font-extrabold text-white text-sm">{c.name}</h4>
                  <span className="text-[10px] text-emerald-400 font-bold">
                    ✓ Tarifa Oficial Confirmada
                  </span>
                </div>
              </div>

              <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-slate-950 border border-slate-800 text-slate-300">
                {c.isActive ? 'Operacional' : 'Inativa'}
              </span>
            </div>

            <div className="p-3 rounded-2xl bg-slate-950 border border-slate-800 flex items-center justify-between">
              <div>
                <span className="text-[10px] uppercase font-bold text-slate-400 block">Tarifa por km</span>
                <div className="text-xl font-black text-amber-400 font-mono">
                  {c.rate} <span className="text-xs font-bold text-slate-400">Kz / km</span>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <input
                  type="number"
                  step="0.5"
                  defaultValue={c.rate}
                  id={`rate-input-${c.id}`}
                  className="w-16 px-2.5 py-1 text-xs bg-slate-900 border border-slate-700 rounded-lg text-white font-bold font-mono"
                />
                <button
                  onClick={async () => {
                    const input = document.getElementById(`rate-input-${c.id}`) as HTMLInputElement;
                    const val = parseFloat(input?.value || '0');
                    if (val > 0) {
                      await AdminApi.saveCompanyRate(c.id, val, authToken);
                      onShowSuccess(`Tarifa da ${c.name} atualizada para ${val} Kz/km.`);
                      onReload();
                    }
                  }}
                  className="px-3 py-1 bg-amber-500 hover:bg-amber-600 text-slate-950 text-xs font-bold rounded-lg cursor-pointer transition"
                >
                  Guardar
                </button>
              </div>
            </div>

            <div className="space-y-1.5 text-xs text-slate-400">
              <div>📞 Contacto: <span className="text-white font-mono">{c.phone}</span></div>
              {c.whatsapp && <div>💬 WhatsApp: <span className="text-emerald-400 font-mono">{c.whatsapp}</span></div>}
              <div>📍 Terminal: <span className="text-slate-300">{c.terminalAddress}</span></div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
