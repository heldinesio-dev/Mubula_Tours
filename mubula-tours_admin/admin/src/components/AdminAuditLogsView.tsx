import React from 'react';
import { AuditLogEntry } from '../types/adminTypes';
import { Download } from 'lucide-react';

export interface AdminAuditLogsViewProps {
  auditLogs: AuditLogEntry[];
}

export const AdminAuditLogsView: React.FC<AdminAuditLogsViewProps> = ({ auditLogs }) => {
  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 p-5 rounded-3xl bg-slate-900 border border-slate-800">
        <div>
          <h3 className="text-sm font-extrabold text-white">Cópia de Segurança da Base de Dados</h3>
          <p className="text-xs text-slate-400 mt-0.5">
            Descarregue uma cópia integral em formato JSON de todas as províncias, rotas, tarifas e reservas.
          </p>
        </div>

        <a
          href="/api/admin/backup"
          download="mubula_tours_database_backup.json"
          className="px-4 py-2.5 rounded-xl bg-purple-600 hover:bg-purple-700 text-white font-bold text-xs uppercase flex items-center gap-1.5 transition cursor-pointer"
        >
          <Download className="w-4 h-4" />
          <span>Descarregar Backup JSON</span>
        </a>
      </div>

      <div className="rounded-3xl bg-slate-900 border border-slate-800 p-5 space-y-4">
        <h3 className="text-xs font-bold text-white uppercase tracking-wider">
          Registo de Auditoria Operacional
        </h3>

        <div className="space-y-2 max-h-96 overflow-y-auto pr-1">
          {auditLogs.map(log => (
            <div
              key={log.id}
              className="p-3 rounded-xl bg-slate-950 border border-slate-800/80 text-xs space-y-1"
            >
              <div className="flex items-center justify-between text-[11px]">
                <span className="font-bold text-amber-400">
                  {log.adminUsername} • <span className="font-mono">{log.action}</span>
                </span>
                <span className="text-slate-400">
                  {new Date(log.timestamp).toLocaleString('pt-AO')}
                </span>
              </div>
              <p className="text-slate-300 text-xs">{log.details}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
