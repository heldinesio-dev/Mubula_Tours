import React, { useState } from 'react';
import { RouteItem, Province, TransportCompany } from '@mubula/shared';
import { AdminApi } from '../services/adminApi';
import { Plus, Trash2 } from 'lucide-react';

export interface AdminRoutesViewProps {
  routes: RouteItem[];
  provinces: Province[];
  companies: TransportCompany[];
  authToken: string;
  onReload: () => void;
  onShowSuccess: (msg: string) => void;
}

export const AdminRoutesView: React.FC<AdminRoutesViewProps> = ({
  routes,
  provinces,
  companies,
  authToken,
  onReload,
  onShowSuccess
}) => {
  const [isAddingRoute, setIsAddingRoute] = useState(false);
  const [newOriginId, setNewOriginId] = useState('luanda');
  const [newDestId, setNewDestId] = useState('benguela');
  const [newDistanceKm, setNewDistanceKm] = useState(500);
  const [newEstimatedHours, setNewEstimatedHours] = useState(7.5);
  const [newDepartureTimes, setNewDepartureTimes] = useState('06:00, 13:00');
  const [newCompanies, setNewCompanies] = useState<string[]>(['macon', 'sgo']);
  const [newNotes, setNewNotes] = useState('');

  const handleSaveRoute = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const times = newDepartureTimes.split(',').map(t => t.trim()).filter(Boolean);
      await AdminApi.saveRoute(
        {
          originId: newOriginId,
          destinationId: newDestId,
          distanceKm: Number(newDistanceKm),
          estimatedHours: Number(newEstimatedHours),
          basePriceKz: Math.round(Number(newDistanceKm) * 25),
          operatingCompanies: newCompanies.length > 0 ? newCompanies : companies.map(c => c.id).slice(0, 2),
          departureTimes: times.length > 0 ? times : ['06:00'],
          frequency: 'daily',
          frequencyLabel: 'Diária',
          isActive: true,
          notes: newNotes
        },
        authToken
      );
      onShowSuccess('Nova rota interprovincial cadastrada com sucesso!');
      setIsAddingRoute(false);
      onReload();
    } catch (err: any) {
      alert(err.message || 'Erro ao gravar rota.');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h3 className="text-xs font-bold text-white uppercase tracking-wider">
          Rotas Cadastradas ({routes.length})
        </h3>
        <button
          onClick={() => setIsAddingRoute(!isAddingRoute)}
          className="px-3 py-1.5 rounded-xl bg-amber-500 hover:bg-amber-600 text-slate-950 font-bold text-xs uppercase flex items-center gap-1 transition cursor-pointer"
        >
          <Plus className="w-3.5 h-3.5" />
          <span>{isAddingRoute ? 'Fechar Formulário' : 'Nova Rota'}</span>
        </button>
      </div>

      {/* Create New Route Form */}
      {isAddingRoute && (
        <form
          onSubmit={handleSaveRoute}
          className="p-5 rounded-3xl bg-slate-900 border border-slate-800 shadow-xl space-y-4"
        >
          <h4 className="font-extrabold text-white text-sm">Adicionar Nova Ligação Rodoviária</h4>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            <div>
              <label className="block text-[10px] font-bold text-slate-400 uppercase mb-1">Origem</label>
              <select
                value={newOriginId}
                onChange={e => setNewOriginId(e.target.value)}
                className="w-full px-3 py-2 text-xs bg-slate-950 border border-slate-800 rounded-xl text-white font-semibold cursor-pointer"
              >
                {provinces.map(p => (
                  <option key={p.id} value={p.id}>{p.name} ({p.code})</option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-[10px] font-bold text-slate-400 uppercase mb-1">Destino</label>
              <select
                value={newDestId}
                onChange={e => setNewDestId(e.target.value)}
                className="w-full px-3 py-2 text-xs bg-slate-950 border border-slate-800 rounded-xl text-white font-semibold cursor-pointer"
              >
                {provinces.map(p => (
                  <option key={p.id} value={p.id}>{p.name} ({p.code})</option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-[10px] font-bold text-slate-400 uppercase mb-1">Distância (km)</label>
              <input
                type="number"
                required
                value={newDistanceKm}
                onChange={e => setNewDistanceKm(Number(e.target.value))}
                className="w-full px-3 py-2 text-xs bg-slate-950 border border-slate-800 rounded-xl text-white font-semibold"
              />
            </div>

            <div>
              <label className="block text-[10px] font-bold text-slate-400 uppercase mb-1">Duração (Horas)</label>
              <input
                type="number"
                step="0.5"
                required
                value={newEstimatedHours}
                onChange={e => setNewEstimatedHours(Number(e.target.value))}
                className="w-full px-3 py-2 text-xs bg-slate-950 border border-slate-800 rounded-xl text-white font-semibold"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-[10px] font-bold text-slate-400 uppercase mb-1">
                Horários de Partida (separados por vírgula)
              </label>
              <input
                type="text"
                value={newDepartureTimes}
                onChange={e => setNewDepartureTimes(e.target.value)}
                placeholder="06:00, 13:00, 21:00"
                className="w-full px-3 py-2 text-xs bg-slate-950 border border-slate-800 rounded-xl text-white font-mono"
              />
            </div>

            <div>
              <label className="block text-[10px] font-bold text-slate-400 uppercase mb-1">
                Notas da Rota / Paragens
              </label>
              <input
                type="text"
                value={newNotes}
                onChange={e => setNewNotes(e.target.value)}
                placeholder="Ex: Paragem no Sumbe para descanso."
                className="w-full px-3 py-2 text-xs bg-slate-950 border border-slate-800 rounded-xl text-white"
              />
            </div>
          </div>

          <button
            type="submit"
            className="px-5 py-2.5 bg-amber-500 hover:bg-amber-600 text-slate-950 font-bold text-xs uppercase rounded-xl transition cursor-pointer"
          >
            Gravar Rota
          </button>
        </form>
      )}

      {/* Routes List Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {routes.map(r => (
          <div
            key={r.id}
            className="p-5 rounded-2xl bg-slate-900 border border-slate-800 space-y-3 shadow-md"
          >
            <div className="flex items-center justify-between">
              <div>
                <h4 className="font-extrabold text-white text-base">
                  {r.originName} ➔ {r.destinationName}
                </h4>
                <span className="text-xs text-slate-400">
                  {r.distanceKm} km • ~{r.estimatedHours}h de viagem
                </span>
              </div>

              <button
                onClick={async () => {
                  await AdminApi.toggleRoute(r.id, authToken);
                  onShowSuccess(`Estado da rota ${r.originName} - ${r.destinationName} alterado.`);
                  onReload();
                }}
                className={`px-2.5 py-1 rounded-full text-[10px] font-extrabold uppercase border cursor-pointer ${
                  r.isActive
                    ? 'bg-emerald-950 border-emerald-800 text-emerald-400'
                    : 'bg-slate-800 border-slate-700 text-slate-400'
                }`}
              >
                {r.isActive ? 'Publicada' : 'Rascunho'}
              </button>
            </div>

            <div className="text-[11px] text-slate-400">
              <strong>Horários:</strong> {r.departureTimes.join(', ')}
            </div>

            <div className="flex items-center justify-between pt-2 border-t border-slate-800 text-xs">
              <span className="text-slate-400">{r.operatingCompanies.length} operadoras</span>
              <button
                onClick={async () => {
                  if (confirm(`Eliminar definitivamente a rota ${r.originName} ➔ ${r.destinationName}?`)) {
                    await AdminApi.deleteRoute(r.id, authToken);
                    onShowSuccess('Rota eliminada.');
                    onReload();
                  }
                }}
                className="p-1.5 text-rose-400 hover:text-rose-300 cursor-pointer"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
