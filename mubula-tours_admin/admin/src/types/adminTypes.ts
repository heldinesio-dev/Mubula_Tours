/**
 * MUBULA TOURS — ADMIN TYPES (@mubula/admin)
 * 
 * Modelos e tipos específicos para a área de Gestão Administrativa,
 * auditoria, permissões de utilizadores administrativos e estatísticas de dashboard.
 */

export interface AdminUser {
  id: string;
  name: string;
  username: string;
  email: string;
  role: 'Super Administrador' | 'Gestor Operacional' | string;
  password?: string;
  createdAt: string;
  lastLogin?: string;
}

export interface AuditLogEntry {
  id: string;
  timestamp: string;
  adminUsername: string;
  action: string;
  entity: string;
  entityId?: string;
  details: string;
}

export interface DashboardStats {
  totalProvinces: number;
  totalMunicipalities: number;
  activeCompanies: number;
  totalRoutes: number;
  activeRoutes: number;
  draftRoutes: number;
  totalBookings: number;
  confirmedBookings: number;
  pendingBookings: number;
  cancelledBookings: number;
  recentAuditLogs: AuditLogEntry[];
}
