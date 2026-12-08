import React, { useState, useEffect } from "react";
import { AdminUser, DashboardStats, AuditLogEntry } from "./types/adminTypes";
import { Province, TransportCompany, RouteItem, Booking } from "@mubula/shared";
import { AdminApi, TEMP_ADMIN_TOKEN } from "./services/adminApi";
import { AdminAuthView } from "./components/AdminAuthView";
import { AdminDashboardView } from "./components/AdminDashboardView";
import { AdminSeatsView } from "./components/AdminSeatsView";
import { AdminBookingsView } from "./components/AdminBookingsView";
import { AdminRoutesView } from "./components/AdminRoutesView";
import { AdminCompaniesView } from "./components/AdminCompaniesView";
import { AdminProvincesView } from "./components/AdminProvincesView";
import { AdminAuditLogsView } from "./components/AdminAuditLogsView";
import {
  LogOut,
  LayoutDashboard,
  Bus,
  MapPin,
  CreditCard,
  Users,
  Shield,
  CheckCircle,
  ExternalLink,
} from "lucide-react";

export interface AdminAppProps {
  onNavigateToPublic?: () => void;
}

export type AdminTab =
  | "dashboard"
  | "seats"
  | "reservations"
  | "routes"
  | "companies"
  | "provinces"
  | "audit";

export const AdminApp: React.FC<AdminAppProps> = () => {
  // Session states
  const [adminUser, setAdminUser] = useState<AdminUser | null>(null);
  const [authToken, setAuthToken] = useState<string | null>(() =>
    localStorage.getItem("mubula_admin_token"),
  );
  const [isCheckingAuth, setIsCheckingAuth] = useState(true);

  // Active Tab
  const [activeTab, setActiveTab] = useState<AdminTab>("dashboard");

  // Shared Data States
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [routes, setRoutes] = useState<RouteItem[]>([]);
  const [companies, setCompanies] = useState<TransportCompany[]>([]);
  const [provinces, setProvinces] = useState<Province[]>([]);
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [auditLogs, setAuditLogs] = useState<AuditLogEntry[]>([]);
  const [successBanner, setSuccessBanner] = useState<string | null>(null);

  // Booking search/filter states
  const [bookingSearch, setBookingSearch] = useState("");
  const [bookingStatusFilter, setBookingStatusFilter] = useState("all");

  const showSuccess = (msg: string) => {
    setSuccessBanner(msg);
    setTimeout(() => setSuccessBanner(null), 4000);
  };

  // Verify session token on mount
  useEffect(() => {
    if (!authToken) {
      setIsCheckingAuth(false);
      return;
    }

    if (import.meta.env.DEV && authToken === TEMP_ADMIN_TOKEN) {
      setIsCheckingAuth(false);
      return;
    }

    AdminApi.verifySession(authToken)
      .then((user) => {
        if (user) {
          setAdminUser(user);
        } else {
          localStorage.removeItem("mubula_admin_token");
          setAuthToken(null);
        }
        setIsCheckingAuth(false);
      })
      .catch(() => {
        localStorage.removeItem("mubula_admin_token");
        setAuthToken(null);
        setIsCheckingAuth(false);
      });
  }, [authToken]);

  // Load active tab data
  const loadTabData = async () => {
    if (!authToken) return;

    try {
      if (activeTab === "dashboard") {
        const d = await AdminApi.getDashboard(authToken);
        setStats(d);
      } else if (activeTab === "routes") {
        const [r, p, c] = await Promise.all([
          AdminApi.getRoutes(authToken),
          AdminApi.getProvinces(),
          AdminApi.getCompanies(authToken),
        ]);
        setRoutes(r);
        setProvinces(p);
        setCompanies(c);
      } else if (activeTab === "companies") {
        const c = await AdminApi.getCompanies(authToken);
        setCompanies(c);
      } else if (activeTab === "provinces") {
        const p = await AdminApi.getProvinces();
        setProvinces(p);
      } else if (activeTab === "reservations") {
        const b = await AdminApi.getReservations(
          authToken,
          bookingSearch,
          bookingStatusFilter,
        );
        setBookings(b);
      } else if (activeTab === "seats") {
        const [r, c] = await Promise.all([
          AdminApi.getRoutes(authToken),
          AdminApi.getCompanies(authToken),
        ]);
        setRoutes(r);
        setCompanies(c);
      } else if (activeTab === "audit") {
        const logs = await AdminApi.getAuditLogs(authToken);
        setAuditLogs(logs);
      }
    } catch (err: any) {
      console.error("Erro ao carregar dados da aba administrativa:", err);
    }
  };

  useEffect(() => {
    if (adminUser && authToken) {
      loadTabData();
    }
  }, [activeTab, adminUser, authToken]);

  const handleLogout = async () => {
    if (authToken) {
      if (!(import.meta.env.DEV && authToken === TEMP_ADMIN_TOKEN)) {
        await AdminApi.logout(authToken);
      }
    }
    localStorage.removeItem("mubula_admin_token");
    setAuthToken(null);
    setAdminUser(null);
  };

  // Loading Splash
  if (isCheckingAuth) {
    return (
      <div className="min-h-screen bg-slate-950 flex flex-col items-center justify-center p-4">
        <div className="w-10 h-10 border-2 border-amber-500 border-t-transparent rounded-full animate-spin mb-3"></div>
        <span className="text-xs text-slate-400 font-medium">
          A validar sessão administrativa...
        </span>
      </div>
    );
  }

  // If not authenticated: Auth View
  if (!adminUser || !authToken) {
    return (
      <AdminAuthView
        onLoginSuccess={(admin, token) => {
          setAdminUser(admin);
          setAuthToken(token);
        }}
      />
    );
  }

  // Authenticated Administrative Workspace
  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col font-sans">
      {/* Admin Top Header */}
      <header className="sticky top-0 z-40 bg-slate-950/95 backdrop-blur-md border-b border-slate-800 px-6 py-3 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-white p-1 border border-slate-700/80 shadow-md flex items-center justify-center overflow-hidden shrink-0">
            <img
              src="/brand/emblem-square.webp"
              onError={(e) => {
                (e.currentTarget as HTMLImageElement).src =
                  "/brand/emblem-square.png";
              }}
              alt="Mubula Tours"
              className="w-full h-full object-contain"
            />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="font-extrabold text-white text-sm tracking-wide">
                MUBULA TOURS <span className="text-amber-400">GESTÃO</span>
              </span>
              <span className="px-2 py-0.5 rounded-full text-[9px] font-bold bg-amber-500/10 text-amber-400 border border-amber-500/30">
                Área Administrativa Privada
              </span>
            </div>
            <p className="text-[10px] text-slate-400">
              Sessão ativa:{" "}
              <strong className="text-slate-200">{adminUser.name}</strong> (
              {adminUser.role})
            </p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <a
            href="/"
            target="_blank"
            rel="noopener noreferrer"
            className="px-3 py-1.5 rounded-xl text-xs font-semibold bg-slate-900 hover:bg-slate-800 text-slate-300 border border-slate-700/80 flex items-center gap-1.5 transition cursor-pointer"
          >
            <ExternalLink className="w-3.5 h-3.5 text-amber-400" />
            <span className="hidden sm:inline">Portal dos Passageiros</span>
          </a>

          <button
            onClick={handleLogout}
            className="px-3 py-1.5 rounded-xl text-xs font-bold bg-rose-950/40 hover:bg-rose-950 text-rose-300 border border-rose-800/80 flex items-center gap-1.5 transition cursor-pointer"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Terminar Sessão</span>
          </button>
        </div>
      </header>

      {/* Navigation Sub-bar */}
      <div className="bg-slate-900 border-b border-slate-800 px-6 overflow-x-auto">
        <div className="flex items-center gap-1 text-xs">
          {[
            { id: "dashboard", label: "Painel Geral", icon: LayoutDashboard },
            { id: "seats", label: "Controlo de Assentos", icon: Bus },
            { id: "reservations", label: "Gestão de Reservas", icon: Users },
            { id: "routes", label: "Rotas & Horários", icon: MapPin },
            {
              id: "companies",
              label: "Tarifas & Operadoras",
              icon: CreditCard,
            },
            { id: "provinces", label: "Províncias & Municípios", icon: MapPin },
            { id: "audit", label: "Auditoria & Backup", icon: Shield },
          ].map((tab) => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id as AdminTab)}
                className={`px-4 py-3 font-bold border-b-2 transition flex items-center gap-2 whitespace-nowrap cursor-pointer ${
                  isActive
                    ? "border-amber-500 text-amber-400 bg-slate-950/40"
                    : "border-transparent text-slate-400 hover:text-slate-200"
                }`}
              >
                <Icon className="w-4 h-4" />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {import.meta.env.DEV && authToken === TEMP_ADMIN_TOKEN && (
        <div
          role="status"
          className="bg-amber-950/70 px-6 py-2 text-center text-xs text-amber-200"
        >
          Acesso temporário de desenvolvimento. Dados e operações dependem da
          API ativa.
        </div>
      )}

      {/* Main Workspace Body */}
      <main className="flex-1 p-6 max-w-7xl w-full mx-auto space-y-6">
        {successBanner && (
          <div className="p-3.5 rounded-2xl bg-emerald-950 border border-emerald-800 text-emerald-300 text-xs flex items-center gap-2 shadow-lg">
            <CheckCircle className="w-4 h-4 text-emerald-400 shrink-0" />
            <span>{successBanner}</span>
          </div>
        )}

        {/* TAB 1: DASHBOARD */}
        {activeTab === "dashboard" && stats && (
          <AdminDashboardView
            stats={stats}
            onNavigateTab={(tab) => setActiveTab(tab)}
          />
        )}

        {/* TAB 2: SEATS */}
        {activeTab === "seats" && (
          <AdminSeatsView
            routes={routes}
            companies={companies}
            authToken={authToken}
            onShowSuccess={showSuccess}
          />
        )}

        {/* TAB 3: RESERVATIONS */}
        {activeTab === "reservations" && (
          <AdminBookingsView
            bookings={bookings}
            authToken={authToken}
            bookingSearch={bookingSearch}
            bookingStatusFilter={bookingStatusFilter}
            onBookingSearchChange={setBookingSearch}
            onBookingStatusFilterChange={setBookingStatusFilter}
            onReload={loadTabData}
            onShowSuccess={showSuccess}
          />
        )}

        {/* TAB 4: ROUTES */}
        {activeTab === "routes" && (
          <AdminRoutesView
            routes={routes}
            provinces={provinces}
            companies={companies}
            authToken={authToken}
            onReload={loadTabData}
            onShowSuccess={showSuccess}
          />
        )}

        {/* TAB 5: COMPANIES */}
        {activeTab === "companies" && (
          <AdminCompaniesView
            companies={companies}
            authToken={authToken}
            onReload={loadTabData}
            onShowSuccess={showSuccess}
          />
        )}

        {/* TAB 6: PROVINCES */}
        {activeTab === "provinces" && (
          <AdminProvincesView provinces={provinces} />
        )}

        {/* TAB 7: AUDIT */}
        {activeTab === "audit" && <AdminAuditLogsView auditLogs={auditLogs} />}
      </main>
    </div>
  );
};
