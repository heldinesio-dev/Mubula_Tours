import React from 'react';
import { Booking } from '@mubula/shared';
import { AdminApi } from '../services/adminApi';
import { Search } from 'lucide-react';

export interface AdminBookingsViewProps {
  bookings: Booking[];
  authToken: string;
  bookingSearch: string;
  bookingStatusFilter: string;
  onBookingSearchChange: (search: string) => void;
  onBookingStatusFilterChange: (filter: string) => void;
  onReload: () => void;
  onShowSuccess: (msg: string) => void;
}

export const AdminBookingsView: React.FC<AdminBookingsViewProps> = ({
  bookings,
  authToken,
  bookingSearch,
  bookingStatusFilter,
  onBookingSearchChange,
  onBookingStatusFilterChange,
  onReload,
  onShowSuccess
}) => {
  return (
    <div className="space-y-4">
      <div className="flex flex-col sm:flex-row items-center justify-between gap-3 p-4 rounded-2xl bg-slate-900 border border-slate-800">
        <div className="flex items-center gap-2 w-full sm:w-auto">
          <Search className="w-4 h-4 text-slate-500" />
          <input
            type="text"
            placeholder="Pesquisar por passageiro, B.I., telefone ou código..."
            value={bookingSearch}
            onChange={e => onBookingSearchChange(e.target.value)}
            className="px-3 py-1.5 text-xs bg-slate-950 border border-slate-800 rounded-xl text-white focus:outline-none focus:border-amber-500 w-full sm:w-72"
          />
        </div>

        <div className="flex items-center gap-2 self-end sm:self-auto">
          <select
            value={bookingStatusFilter}
            onChange={e => onBookingStatusFilterChange(e.target.value)}
            className="px-3 py-1.5 text-xs bg-slate-950 border border-slate-800 rounded-xl text-white font-semibold cursor-pointer"
          >
            <option value="all">Todos os Estados</option>
            <option value="confirmado">Confirmadas</option>
            <option value="compareceu">Compareceu no Balcão</option>
            <option value="cancelado">Canceladas</option>
          </select>
          <button
            onClick={onReload}
            className="px-3 py-1.5 rounded-xl bg-slate-800 text-white text-xs font-bold hover:bg-slate-700 cursor-pointer"
          >
            Filtrar
          </button>
        </div>
      </div>

      {/* Bookings View: Mobile Cards + Desktop Table */}
      <div className="rounded-3xl bg-slate-900 border border-slate-800 overflow-hidden shadow-xl">
        {/* Mobile Card List (< md) */}
        <div className="md:hidden divide-y divide-slate-800">
          {bookings.length === 0 ? (
            <div className="p-6 text-center text-slate-500 text-xs">
              Nenhuma reserva encontrada com os critérios selecionados.
            </div>
          ) : (
            bookings.map(b => (
              <div key={b.id} className="p-4 space-y-3">
                <div className="flex items-center justify-between">
                  <span className="font-mono font-bold text-amber-400 text-xs">
                    {b.referenceCode}
                  </span>
                  <span
                    className={`px-2 py-0.5 rounded-full text-[10px] font-extrabold uppercase ${
                      b.status === 'confirmado'
                        ? 'bg-amber-950 text-amber-300 border border-amber-800'
                        : b.status === 'compareceu'
                        ? 'bg-emerald-950 text-emerald-300 border border-emerald-800'
                        : 'bg-rose-950 text-rose-400 border border-rose-800'
                    }`}
                  >
                    {b.status}
                  </span>
                </div>

                <div className="text-xs space-y-1">
                  <span className="font-bold text-white block">{b.passengerName}</span>
                  <span className="text-[11px] text-slate-400 block font-mono">
                    B.I.: {b.passengerDocument} • Tel: {b.passengerPhone}
                  </span>
                  <div className="text-[11px] text-slate-300 flex items-center justify-between pt-1">
                    <span>{b.originName} ➔ {b.destinationName} ({b.companyName})</span>
                    <span className="text-amber-400 font-bold font-mono">Assento {b.seatNumber}</span>
                  </div>
                  <div className="text-[11px] text-slate-400 flex items-center justify-between">
                    <span>{b.travelDate} às {b.travelTime}</span>
                    <span className="font-bold text-white">{b.officialFareKz.toLocaleString('pt-AO')} Kz</span>
                  </div>
                </div>

                <div className="pt-2 flex items-center gap-2">
                  {b.status !== 'compareceu' && b.status !== 'cancelado' && (
                    <button
                      onClick={async () => {
                        await AdminApi.updateReservationStatus(b.id, 'compareceu', authToken);
                        onShowSuccess(`Passageiro ${b.passengerName} confirmado no balcão.`);
                        onReload();
                      }}
                      className="flex-1 min-h-[36px] py-1.5 px-3 rounded-xl bg-emerald-950 text-emerald-400 hover:bg-emerald-900 text-xs font-bold border border-emerald-800 cursor-pointer active:scale-95 touch-manipulation"
                    >
                      Confirmar Presença
                    </button>
                  )}
                  {b.status !== 'cancelado' && (
                    <button
                      onClick={async () => {
                        if (confirm(`Deseja cancelar a reserva ${b.referenceCode}? O assento ${b.seatNumber} será libertado.`)) {
                          await AdminApi.updateReservationStatus(
                            b.id,
                            'cancelado',
                            authToken,
                            'Cancelamento efetuado pela gestão'
                          );
                          onShowSuccess(`Reserva ${b.referenceCode} cancelada.`);
                          onReload();
                        }
                      }}
                      className="min-h-[36px] py-1.5 px-3 rounded-xl bg-rose-950 text-rose-400 hover:bg-rose-900 text-xs font-bold border border-rose-800 cursor-pointer active:scale-95 touch-manipulation"
                    >
                      Cancelar
                    </button>
                  )}
                </div>
              </div>
            ))
          )}
        </div>

        {/* Desktop Table (>= md) */}
        <div className="hidden md:block overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-950/80 text-slate-400 uppercase font-bold text-[10px] tracking-wider border-b border-slate-800">
              <tr>
                <th className="px-4 py-3">Código</th>
                <th className="px-4 py-3">Passageiro & B.I.</th>
                <th className="px-4 py-3">Rota & Operadora</th>
                <th className="px-4 py-3">Data / Assento</th>
                <th className="px-4 py-3">Tarifa Oficial</th>
                <th className="px-4 py-3">Estado</th>
                <th className="px-4 py-3 text-right">Ações</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800">
              {bookings.length === 0 ? (
                <tr>
                  <td colSpan={7} className="px-4 py-8 text-center text-slate-500">
                    Nenhuma reserva encontrada com os critérios selecionados.
                  </td>
                </tr>
              ) : (
                bookings.map(b => (
                  <tr key={b.id} className="hover:bg-slate-950/40">
                    <td className="px-4 py-3 font-mono font-bold text-amber-400">
                      {b.referenceCode}
                    </td>
                    <td className="px-4 py-3">
                      <span className="font-bold text-white block">{b.passengerName}</span>
                      <span className="text-[10px] text-slate-400 font-mono">B.I.: {b.passengerDocument} • {b.passengerPhone}</span>
                    </td>
                    <td className="px-4 py-3">
                      <span className="font-semibold text-white block">{b.originName} ➔ {b.destinationName}</span>
                      <span className="text-[10px] text-slate-400">{b.companyName}</span>
                    </td>
                    <td className="px-4 py-3">
                      <span className="text-white block">{b.travelDate} às {b.travelTime}</span>
                      <span className="text-amber-400 font-mono font-bold">Assento {b.seatNumber}</span>
                    </td>
                    <td className="px-4 py-3 font-bold text-white">
                      {b.officialFareKz.toLocaleString('pt-AO')} Kz
                    </td>
                    <td className="px-4 py-3">
                      <span
                        className={`px-2 py-0.5 rounded-full text-[10px] font-extrabold uppercase ${
                          b.status === 'confirmado'
                            ? 'bg-amber-950 text-amber-300 border border-amber-800'
                            : b.status === 'compareceu'
                            ? 'bg-emerald-950 text-emerald-300 border border-emerald-800'
                            : 'bg-rose-950 text-rose-400 border border-rose-800'
                        }`}
                      >
                        {b.status}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-right space-x-1 whitespace-nowrap">
                      {b.status !== 'compareceu' && b.status !== 'cancelado' && (
                        <button
                          onClick={async () => {
                            await AdminApi.updateReservationStatus(b.id, 'compareceu', authToken);
                            onShowSuccess(`Passageiro ${b.passengerName} confirmado no balcão.`);
                            onReload();
                          }}
                          className="px-2 py-1 rounded bg-emerald-950 text-emerald-400 hover:bg-emerald-900 text-[10px] font-bold border border-emerald-800 cursor-pointer"
                          title="Confirmar Presença no Balcão"
                        >
                          Confirmar Presença
                        </button>
                      )}

                      {b.status !== 'cancelado' && (
                        <button
                          onClick={async () => {
                            if (confirm(`Deseja cancelar a reserva ${b.referenceCode}? O assento ${b.seatNumber} será libertado.`)) {
                              await AdminApi.updateReservationStatus(
                                b.id,
                                'cancelado',
                                authToken,
                                'Cancelamento efetuado pela gestão'
                              );
                              onShowSuccess(`Reserva ${b.referenceCode} cancelada.`);
                              onReload();
                            }
                          }}
                          className="px-2 py-1 rounded bg-rose-950 text-rose-400 hover:bg-rose-900 text-[10px] font-bold border border-rose-800 cursor-pointer"
                        >
                          Cancelar
                        </button>
                      )}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
