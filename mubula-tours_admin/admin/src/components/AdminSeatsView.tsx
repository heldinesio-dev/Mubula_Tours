import React, { useState, useEffect } from 'react';
import { RouteItem, TransportCompany, SeatInfo } from '@mubula/shared';
import { AdminApi } from '../services/adminApi';
import { Bus } from 'lucide-react';

export interface AdminSeatsViewProps {
  routes: RouteItem[];
  companies: TransportCompany[];
  authToken: string;
  onShowSuccess: (msg: string) => void;
}

export const AdminSeatsView: React.FC<AdminSeatsViewProps> = ({
  routes,
  companies,
  authToken,
  onShowSuccess
}) => {
  const [selectedSeatRouteId, setSelectedSeatRouteId] = useState<string>(() => routes[0]?.id || 'route-la-bg');
  const [selectedSeatCompanyId, setSelectedSeatCompanyId] = useState<string>(() => companies[0]?.id || 'macon');
  const [selectedSeatDate, setSelectedSeatDate] = useState<string>(() => {
    const tom = new Date();
    tom.setDate(tom.getDate() + 1);
    return tom.toISOString().split('T')[0];
  });
  const [selectedSeatTime, setSelectedSeatTime] = useState<string>('07:00');
  const [tripSeats, setTripSeats] = useState<SeatInfo[]>([]);
  const [selectedSeatDetail, setSelectedSeatDetail] = useState<SeatInfo | null>(null);
  const [loadingSeatMap, setLoadingSeatMap] = useState(false);

  const fetchSeatsForTrip = async () => {
    if (!authToken || !selectedSeatRouteId || !selectedSeatCompanyId) return;
    setLoadingSeatMap(true);
    setSelectedSeatDetail(null);
    try {
      const res = await AdminApi.getTripSeats(
        {
          routeId: selectedSeatRouteId,
          companyId: selectedSeatCompanyId,
          date: selectedSeatDate,
          time: selectedSeatTime
        },
        authToken
      );
      setTripSeats(res.seats);
    } catch (err: any) {
      console.error('Erro ao obter mapa de assentos:', err);
    } finally {
      setLoadingSeatMap(false);
    }
  };

  useEffect(() => {
    fetchSeatsForTrip();
  }, [selectedSeatRouteId, selectedSeatCompanyId, selectedSeatDate, selectedSeatTime]);

  return (
    <div className="space-y-6">
      {/* Trip Filters Header */}
      <div className="p-5 rounded-3xl bg-slate-900 border border-slate-800 shadow-xl space-y-4">
        <h3 className="text-xs font-bold text-white uppercase tracking-wider flex items-center gap-2">
          <Bus className="w-4 h-4 text-amber-500" />
          <span>Selecionar Viagem para Inspeção e Controlo do Mapa de Assentos</span>
        </h3>

        <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
          <div>
            <label className="block text-[10px] font-bold text-slate-400 uppercase mb-1">Rota</label>
            <select
              value={selectedSeatRouteId}
              onChange={e => setSelectedSeatRouteId(e.target.value)}
              className="w-full px-3 py-2 text-xs bg-slate-950 border border-slate-800 rounded-xl text-white font-semibold cursor-pointer"
            >
              {routes.map(r => (
                <option key={r.id} value={r.id}>
                  {r.originName} ➔ {r.destinationName}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-[10px] font-bold text-slate-400 uppercase mb-1">Operadora</label>
            <select
              value={selectedSeatCompanyId}
              onChange={e => setSelectedSeatCompanyId(e.target.value)}
              className="w-full px-3 py-2 text-xs bg-slate-950 border border-slate-800 rounded-xl text-white font-semibold cursor-pointer"
            >
              {companies.map(c => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-[10px] font-bold text-slate-400 uppercase mb-1">Data</label>
            <input
              type="date"
              value={selectedSeatDate}
              onChange={e => setSelectedSeatDate(e.target.value)}
              className="w-full px-3 py-2 text-xs bg-slate-950 border border-slate-800 rounded-xl text-white font-semibold"
            />
          </div>

          <div>
            <label className="block text-[10px] font-bold text-slate-400 uppercase mb-1">Horário</label>
            <select
              value={selectedSeatTime}
              onChange={e => setSelectedSeatTime(e.target.value)}
              className="w-full px-3 py-2 text-xs bg-slate-950 border border-slate-800 rounded-xl text-white font-semibold cursor-pointer"
            >
              <option value="05:30">05:30</option>
              <option value="06:00">06:00</option>
              <option value="07:00">07:00</option>
              <option value="08:30">08:30</option>
              <option value="13:00">13:00</option>
              <option value="19:00">19:00</option>
              <option value="21:30">21:30</option>
            </select>
          </div>
        </div>
      </div>

      {/* Seat Map Visualizer + Selected Seat Drawer */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Bus Cabin Visual Layout */}
        <div className="lg:col-span-7 p-6 rounded-3xl bg-slate-900 border border-slate-800 shadow-xl flex flex-col items-center">
          <div className="w-full flex items-center justify-between mb-4">
            <h4 className="text-sm font-bold text-white">
              Autocarro Padrão 44 Lugares (2x2)
            </h4>
            <div className="flex items-center gap-3 text-[11px]">
              <span className="flex items-center gap-1">
                <span className="w-3 h-3 rounded bg-slate-800 border border-slate-600"></span> Livre
              </span>
              <span className="flex items-center gap-1">
                <span className="w-3 h-3 rounded bg-amber-500"></span> Confirmado
              </span>
              <span className="flex items-center gap-1">
                <span className="w-3 h-3 rounded bg-slate-700/80"></span> Bloqueado
              </span>
            </div>
          </div>

          {loadingSeatMap ? (
            <div className="h-72 flex flex-col items-center justify-center gap-2 text-slate-400">
              <div className="w-6 h-6 border-2 border-amber-500 border-t-transparent rounded-full animate-spin"></div>
              <span className="text-xs">A carregar mapa do autocarro...</span>
            </div>
          ) : (
            <div className="w-full max-w-sm p-5 bg-slate-950 rounded-3xl border-2 border-slate-800 shadow-inner">
              {/* Bus Front */}
              <div className="flex items-center justify-between pb-3 mb-3 border-b border-slate-800 text-[10px] text-slate-400 font-bold uppercase tracking-wider">
                <span>👨‍✈️ Cabine Motorista</span>
                <span>🚪 Entrada</span>
              </div>

              {/* 11 Rows */}
              <div className="space-y-2">
                {Array.from({ length: 11 }, (_, i) => i + 1).map(row => {
                  const seatA = tripSeats.find(s => s.row === row && s.col === 'A');
                  const seatB = tripSeats.find(s => s.row === row && s.col === 'B');
                  const seatC = tripSeats.find(s => s.row === row && s.col === 'C');
                  const seatD = tripSeats.find(s => s.row === row && s.col === 'D');

                  const renderAdminSeat = (s?: SeatInfo) => {
                    if (!s) return <div className="w-8 h-8 rounded bg-slate-800/20"></div>;
                    const isSelected = selectedSeatDetail?.seatNumber === s.seatNumber;
                    const isOccupied = s.status === 'reservado' || s.status === 'confirmado';
                    const isBlocked = s.status === 'bloqueado';

                    let colorStyle = 'bg-slate-800 border-slate-700 text-slate-300 hover:border-amber-400';
                    if (isSelected) {
                      colorStyle = 'ring-2 ring-white bg-amber-500 text-slate-950 font-black';
                    } else if (isOccupied) {
                      colorStyle = 'bg-amber-600 border-amber-500 text-slate-950 font-bold';
                    } else if (isBlocked) {
                      colorStyle = 'bg-slate-700/80 border-slate-600 text-slate-400';
                    }

                    return (
                      <button
                        type="button"
                        key={s.seatId}
                        onClick={() => setSelectedSeatDetail(s)}
                        className={`w-8 h-8 rounded-lg border text-xs font-bold flex items-center justify-center transition cursor-pointer ${colorStyle}`}
                        title={`Assento ${s.seatNumber} (${s.status})`}
                      >
                        {s.seatNumber}
                      </button>
                    );
                  };

                  return (
                    <div key={row} className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        {renderAdminSeat(seatA)}
                        {renderAdminSeat(seatB)}
                      </div>
                      <span className="text-[10px] text-slate-600 font-mono">F{row}</span>
                      <div className="flex items-center gap-2">
                        {renderAdminSeat(seatC)}
                        {renderAdminSeat(seatD)}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>

        {/* Seat Details & Management Drawer */}
        <div className="lg:col-span-5 p-6 rounded-3xl bg-slate-900 border border-slate-800 shadow-xl space-y-5">
          <h4 className="text-xs font-bold text-white uppercase tracking-wider">
            Detalhes do Assento Selecionado
          </h4>

          {selectedSeatDetail ? (
            <div className="space-y-4">
              <div className="flex items-center justify-between p-4 rounded-2xl bg-slate-950 border border-slate-800">
                <div>
                  <span className="text-[10px] text-slate-400 uppercase font-bold block">Assento</span>
                  <span className="text-2xl font-black text-amber-400 font-mono">
                    {selectedSeatDetail.seatNumber}
                  </span>
                </div>
                <span
                  className={`px-3 py-1 rounded-full text-[11px] font-extrabold uppercase ${
                    selectedSeatDetail.status === 'confirmado'
                      ? 'bg-amber-950 border border-amber-800 text-amber-300'
                      : selectedSeatDetail.status === 'bloqueado'
                      ? 'bg-slate-800 text-slate-300'
                      : 'bg-emerald-950 border border-emerald-800 text-emerald-300'
                  }`}
                >
                  {selectedSeatDetail.status}
                </span>
              </div>

              {selectedSeatDetail.passengerName ? (
                <div className="p-4 rounded-2xl bg-slate-950 border border-slate-800 space-y-2 text-xs">
                  <span className="text-[10px] uppercase font-bold text-slate-400 block">Titular da Reserva</span>
                  <div className="font-extrabold text-white text-sm">{selectedSeatDetail.passengerName}</div>
                  <div className="text-slate-300">Telefone: {selectedSeatDetail.passengerPhone}</div>
                  <div className="text-amber-400 font-mono font-bold">Ref: {selectedSeatDetail.reservationCode}</div>

                  <div className="pt-3 border-t border-slate-800">
                    <button
                      onClick={async () => {
                        if (confirm(`Cancelar a reserva do assento ${selectedSeatDetail.seatNumber}? O assento será imediatamente libertado.`)) {
                          if (selectedSeatDetail.reservationId) {
                            await AdminApi.updateReservationStatus(
                              selectedSeatDetail.reservationId,
                              'cancelado',
                              authToken,
                              'Cancelado manualmente pelo administrador no mapa de assentos'
                            );
                            onShowSuccess(`Reserva cancelada. Assento ${selectedSeatDetail.seatNumber} libertado.`);
                            fetchSeatsForTrip();
                          }
                        }
                      }}
                      className="w-full py-2 px-3 rounded-xl bg-rose-950 hover:bg-rose-900 border border-rose-800 text-rose-300 font-bold text-xs transition cursor-pointer"
                    >
                      Cancelar Reserva e Libertar Assento
                    </button>
                  </div>
                </div>
              ) : (
                <div className="p-4 rounded-2xl bg-slate-950 border border-slate-800 space-y-3">
                  <p className="text-xs text-slate-400">
                    {selectedSeatDetail.status === 'bloqueado'
                      ? 'Este assento está bloqueado para passageiros (reservado para apoio ou motorista).'
                      : 'Este assento está livre e disponível para reserva por qualquer passageiro.'}
                  </p>

                  <button
                    onClick={async () => {
                      const blockAction = selectedSeatDetail.status !== 'bloqueado';
                      try {
                        await AdminApi.toggleSeatBlock(
                          {
                            routeId: selectedSeatRouteId,
                            companyId: selectedSeatCompanyId,
                            date: selectedSeatDate,
                            time: selectedSeatTime,
                            seatNumber: selectedSeatDetail.seatNumber,
                            block: blockAction
                          },
                          authToken
                        );
                        onShowSuccess(
                          `Assento ${selectedSeatDetail.seatNumber} ${blockAction ? 'bloqueado' : 'desbloqueado'} com sucesso.`
                        );
                        fetchSeatsForTrip();
                      } catch (err: any) {
                        alert(err.message || 'Erro ao alterar bloqueio de assento');
                      }
                    }}
                    className={`w-full py-2.5 px-4 rounded-xl font-bold text-xs uppercase tracking-wider transition cursor-pointer ${
                      selectedSeatDetail.status === 'bloqueado'
                        ? 'bg-emerald-600 hover:bg-emerald-700 text-white'
                        : 'bg-slate-800 hover:bg-slate-700 text-slate-200'
                    }`}
                  >
                    {selectedSeatDetail.status === 'bloqueado' ? 'Desbloquear Assento' : 'Bloquear Assento (Reservado)'}
                  </button>
                </div>
              )}
            </div>
          ) : (
            <p className="text-xs text-slate-500 text-center py-12">
              Clique num assento no mapa do autocarro para consultar dados ou aplicar bloqueios.
            </p>
          )}
        </div>
      </div>
    </div>
  );
};
