/**
 * MUBULA TOURS — ADMIN API SERVICE (@mubula/admin)
 *
 * Camada de comunicação HTTP dedicada à gestão operacional, rotas, tarifas,
 * assentos, reservas de passageiros, auditoria e cópias de segurança.
 * Todos os pedidos protegidos requerem Bearer token administrativo.
 */

import {
  Province,
  TransportCompany,
  RouteItem,
  Booking,
  SeatInfo,
} from "@mubula/shared";
import { AdminUser, DashboardStats, AuditLogEntry } from "../types/adminTypes";

const API_BASE =
  (import.meta.env.VITE_API_URL as string | undefined)?.replace(/\/$/, "") ||
  "/api";
export const TEMP_ADMIN_TOKEN = "__temporary-admin-session__";

export class AdminApi {
  /**
   * Autenticação de Administrador (sessão com token persistente)
   */
  static async login(
    username: string,
    password: string,
  ): Promise<{ admin: AdminUser; token: string }> {
    const res = await fetch(`${API_BASE}/admin/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ username, password }),
    });
    const json = await res.json();
    if (!res.ok) {
      throw new Error(json.error || "Erro de autenticação administrativa");
    }
    return { admin: json.admin, token: json.token };
  }

  /**
   * Validação de sessão administrativa ativa
   */
  static async verifySession(token: string): Promise<AdminUser | null> {
    try {
      const res = await fetch(`${API_BASE}/admin/me`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (!res.ok) return null;
      const json = await res.json();
      return json.admin || null;
    } catch {
      return null;
    }
  }

  /**
   * Encerramento de sessão administrativa
   */
  static async logout(token: string): Promise<void> {
    try {
      await fetch(`${API_BASE}/admin/logout`, {
        method: "POST",
        headers: { Authorization: `Bearer ${token}` },
      });
    } catch {
      // Ignorar falha de rede ao deslogar
    }
  }

  /**
   * Estatísticas operacionais consolidadas para o dashboard
   */
  static async getDashboard(token: string): Promise<DashboardStats> {
    const res = await fetch(`${API_BASE}/admin/dashboard`, {
      headers: { Authorization: `Bearer ${token}` },
    });
    const json = await res.json();
    if (!res.ok) throw new Error(json.error || "Erro ao carregar estatísticas");
    return json.data;
  }

  /**
   * Lista todas as rotas (incluindo ativas e desativadas)
   */
  static async getRoutes(token: string): Promise<RouteItem[]> {
    const res = await fetch(`${API_BASE}/admin/routes`, {
      headers: { Authorization: `Bearer ${token}` },
    });
    const json = await res.json();
    if (!res.ok)
      throw new Error(json.error || "Erro ao obter rotas administrativas");
    return json.data || [];
  }

  /**
   * Cria ou atualiza rota interprovincial
   */
  static async saveRoute(
    route: Partial<RouteItem>,
    token: string,
  ): Promise<RouteItem> {
    const res = await fetch(`${API_BASE}/admin/routes`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify(route),
    });
    const json = await res.json();
    if (!res.ok) throw new Error(json.error || "Erro ao gravar rota");
    return json.data;
  }

  /**
   * Ativa / Desativa rota interprovincial
   */
  static async toggleRoute(id: string, token: string): Promise<RouteItem> {
    const res = await fetch(`${API_BASE}/admin/routes/${id}/toggle`, {
      method: "PATCH",
      headers: { Authorization: `Bearer ${token}` },
    });
    const json = await res.json();
    if (!res.ok)
      throw new Error(json.error || "Erro ao alterar estado da rota");
    return json.data;
  }

  /**
   * Remove rota interprovincial
   */
  static async deleteRoute(id: string, token: string): Promise<void> {
    const res = await fetch(`${API_BASE}/admin/routes/${id}`, {
      method: "DELETE",
      headers: { Authorization: `Bearer ${token}` },
    });
    const json = await res.json();
    if (!res.ok) throw new Error(json.error || "Erro ao eliminar rota");
  }

  /**
   * Consulta lista administrativa de operadoras e tarifários
   */
  static async getCompanies(token?: string): Promise<TransportCompany[]> {
    const headers: Record<string, string> = {};
    if (token) headers["Authorization"] = `Bearer ${token}`;
    const res = await fetch(`${API_BASE}/companies`, { headers });
    const json = await res.json();
    if (!res.ok) throw new Error(json.error || "Erro ao obter operadoras");
    return json.data || [];
  }

  /**
   * Consulta lista de províncias para formulários e filtros administrativos
   */
  static async getProvinces(): Promise<Province[]> {
    const res = await fetch(`${API_BASE}/provinces`);
    const json = await res.json();
    return json.data || [];
  }

  /**
   * Atualiza a tarifa oficial por km de uma operadora
   */
  static async saveCompanyRate(
    id: string,
    rate: number,
    token: string,
  ): Promise<TransportCompany> {
    const res = await fetch(`${API_BASE}/admin/companies/${id}/rate`, {
      method: "PUT",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({ rate }),
    });
    const json = await res.json();
    if (!res.ok) throw new Error(json.error || "Erro ao atualizar tarifa");
    return json.data;
  }

  /**
   * Salva dados cadastrais e contactos da operadora
   */
  static async saveCompany(
    company: TransportCompany,
    token: string,
  ): Promise<TransportCompany> {
    const res = await fetch(`${API_BASE}/admin/companies`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify(company),
    });
    const json = await res.json();
    if (!res.ok) throw new Error(json.error || "Erro ao salvar operadora");
    return json.data;
  }

  /**
   * Consulta reservas de passageiros com filtros de pesquisa e estado
   */
  static async getReservations(
    token: string,
    search?: string,
    status?: string,
  ): Promise<Booking[]> {
    const params = new URLSearchParams();
    if (search) params.set("search", search);
    if (status && status !== "all") params.set("status", status);

    const res = await fetch(
      `${API_BASE}/admin/reservations?${params.toString()}`,
      {
        headers: { Authorization: `Bearer ${token}` },
      },
    );
    const json = await res.json();
    if (!res.ok) throw new Error(json.error || "Erro ao obter reservas");
    return json.data || [];
  }

  /**
   * Atualiza o estado de um bilhete/reserva (confirmar, cancelar, check-in)
   */
  static async updateReservationStatus(
    id: string,
    status: Booking["status"],
    token: string,
    cancelReason?: string,
  ): Promise<Booking> {
    const res = await fetch(`${API_BASE}/admin/reservations/${id}/status`, {
      method: "PATCH",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({ status, cancelReason }),
    });
    const json = await res.json();
    if (!res.ok) throw new Error(json.error || "Erro ao atualizar reserva");
    return json.data;
  }

  /**
   * Consulta assentos no modo de gestão administrativa
   */
  static async getTripSeats(
    params: { routeId: string; companyId: string; date: string; time: string },
    token: string,
  ): Promise<{ seats: SeatInfo[]; tripKey: string }> {
    const query = new URLSearchParams(params).toString();
    const res = await fetch(`${API_BASE}/admin/seats?${query}`, {
      headers: { Authorization: `Bearer ${token}` },
    });
    const json = await res.json();
    if (!res.ok)
      throw new Error(json.error || "Erro ao obter assentos para gestão");
    return { seats: json.seats || [], tripKey: json.tripKey };
  }

  /**
   * Bloqueia ou liberta um assento no autocarro para manutenções ou uso exclusivo
   */
  static async toggleSeatBlock(
    data: {
      routeId: string;
      companyId: string;
      date: string;
      time: string;
      seatNumber: string;
      block: boolean;
    },
    token: string,
  ): Promise<{ success: boolean; seatStatus: string }> {
    const res = await fetch(`${API_BASE}/admin/seats/toggle-block`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify(data),
    });
    const json = await res.json();
    if (!res.ok)
      throw new Error(json.error || "Erro ao alterar bloqueio de assento");
    return json;
  }

  /**
   * Consulta os registos de auditoria e segurança da plataforma
   */
  static async getAuditLogs(token: string): Promise<AuditLogEntry[]> {
    const res = await fetch(`${API_BASE}/admin/audit-logs`, {
      headers: { Authorization: `Bearer ${token}` },
    });
    const json = await res.json();
    if (!res.ok) throw new Error(json.error || "Erro ao obter auditoria");
    return json.data || [];
  }
}
