import React from 'react';
import { DashboardStats } from '../types/adminTypes';
import { Bus, CreditCard, Plus, Download, Shield } from 'lucide-react';

export interface AdminDashboardViewProps {
  stats: DashboardStats;
  onNavigateTab: (tab: 'dashboard' | 'seats' | 'reservations' | 'routes' | 'companies' | 'provinces' | 'audit') => void;
}

export const AdminDashboardView: React.FC<AdminDashboardViewProps> = ({ stats, onNavigateTab }) => {
  return (
    <div className="space-y-6">
      {/* 4 Top KPI Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <div className="p-4 rounded-2xl bg-slate-900 border border-slate-800">
          <span className="text-[11px] text-slate-400 uppercase font-bold block">Províncias Ativas</span>
          <div className="text-2xl font-black text-white mt-1">{stats.totalProvinces}</div>
          <span className="text-[10px] text-amber-400">{stats.totalMunicipalities} municípios cadastrados</span>
        </div>

        <div className="p-4 rounded-2xl bg-slate-900 border border-slate-800">
          <span className="text-[11px] text-slate-400 uppercase font-bold block">Rotas Publicadas</span>
          <div className="text-2xl font-black text-white mt-1">{stats.activeRoutes}</div>
          <span className="text-[10px] text-slate-400">Total: {stats.totalRoutes} rotas</span>
        </div>

        <div className="p-4 rounded-2xl bg-slate-900 border border-slate-800">
          <span className="text-[11px] text-slate-400 uppercase font-bold block">Operadoras de Longo Curso</span>
          <div className="text-2xl font-black text-emerald-400 mt-1">{stats.activeCompanies}</div>
          <span className="text-[10px] text-emerald-400/80">Com tarifas ativas</span>
        </div>

        <div className="p-4 rounded-2xl bg-slate-900 border border-slate-800">
          <span className="text-[11px] text-slate-400 uppercase font-bold block">Total de Reservas</span>
          <div className="text-2xl font-black text-amber-400 mt-1">{stats.totalBookings}</div>
          <span className="text-[10px] text-slate-400">{stats.confirmedBookings} ativas • {stats.cancelledBookings} canceladas</span>
        </div>
      </div>

      {/* Quick Actions & Recent Activity */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="p-5 rounded-3xl bg-slate-900 border border-slate-800 space-y-4">
          <h3 className="text-xs font-bold text-white uppercase tracking-wider flex items-center gap-2">
            <Shield className="w-4 h-4 text-amber-500" />
            <span>Ações Administrativas Rápidas</span>
          </h3>
          <div className="grid grid-cols-2 gap-3">
            <button
              onClick={() => onNavigateTab('seats')}
              className="p-3 rounded-2xl bg-slate-950 border border-slate-800 hover:border-amber-500 text-left transition cursor-pointer"
            >
              <Bus className="w-5 h-5 text-amber-400 mb-2" />
              <span className="font-bold text-white text-xs block">Ver Mapa de Assentos</span>
              <span className="text-[10px] text-slate-400">Controlar ocupação por viagem</span>
            </button>

            <button
              onClick={() => onNavigateTab('companies')}
              className="p-3 rounded-2xl bg-slate-950 border border-slate-800 hover:border-amber-500 text-left transition cursor-pointer"
            >
              <CreditCard className="w-5 h-5 text-emerald-400 mb-2" />
              <span className="font-bold text-white text-xs block">Atualizar Tarifas</span>
              <span className="text-[10px] text-slate-400">Ajustar Kz/km das operadoras</span>
            </button>

            <button
              onClick={() => onNavigateTab('routes')}
              className="p-3 rounded-2xl bg-slate-950 border border-slate-800 hover:border-amber-500 text-left transition cursor-pointer"
            >
              <Plus className="w-5 h-5 text-blue-400 mb-2" />
              <span className="font-bold text-white text-xs block">Adicionar Nova Rota</span>
              <span className="text-[10px] text-slate-400">Criar ligação interprovincial</span>
            </button>

            <button
              onClick={() => onNavigateTab('audit')}
              className="p-3 rounded-2xl bg-slate-950 border border-slate-800 hover:border-amber-500 text-left transition cursor-pointer"
            >
              <Download className="w-5 h-5 text-purple-400 mb-2" />
              <span className="font-bold text-white text-xs block">Cópia de Segurança</span>
              <span className="text-[10px] text-slate-400">Descarregar backup JSON</span>
            </button>
          </div>
        </div>

        {/* Recent Audit Logs */}
        <div className="p-5 rounded-3xl bg-slate-900 border border-slate-800 space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="text-xs font-bold text-white uppercase tracking-wider">
              Histórico Recente de Alterações
            </h3>
            <button
              onClick={() => onNavigateTab('audit')}
              className="text-[10px] text-amber-400 font-bold hover:underline cursor-pointer"
            >
              Ver Tudo
            </button>
          </div>
          <div className="space-y-2 max-h-64 overflow-y-auto pr-1">
            {stats.recentAuditLogs.map(log => (
              <div
                key={log.id}
                className="p-2.5 rounded-xl bg-slate-950 border border-slate-800/80 text-xs space-y-1"
              >
                <div className="flex items-center justify-between text-[10px] text-slate-400">
                  <span className="font-mono text-amber-400 font-semibold">{log.action}</span>
                  <span>{new Date(log.timestamp).toLocaleTimeString('pt-AO')}</span>
                </div>
                <p className="text-slate-300 text-[11px]">{log.details}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
