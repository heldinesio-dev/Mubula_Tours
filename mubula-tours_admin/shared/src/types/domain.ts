/**
 * MUBULA TOURS — DOMAIN TYPES (@mubula/shared)
 * 
 * Modelos de dados e tipos fundamentais partilhados entre a Bilheteira (User)
 * e o Painel de Gestão (Admin).
 */

export interface Municipality {
  id: string;
  name: string;
}

export interface Province {
  id: string;
  name: string;
  code: string;
  lat: number;
  lng: number;
  terminalName: string;
  municipalities?: string[];
}

export type TariffStatus = 'oficial_confirmada' | 'estimada' | 'pendente_auditoria';

export interface TransportCompany {
  id: string;
  name: string;
  rate: number; // Kz por km oficial
  phone?: string;
  whatsapp?: string;
  email?: string;
  terminalAddress?: string;
  distanceFactor?: number;
  durationFactor?: number;
  logoColor?: string;
  description?: string;
  isActive: boolean;
  tariffStatus?: TariffStatus;
  lastTariffUpdate?: string;
}

export interface RouteItem {
  id: string;
  originId: string;
  originName: string;
  destinationId: string;
  destinationName: string;
  distanceKm: number;
  estimatedHours: number;
  basePriceKz: number;
  operatingCompanies: string[]; // IDs das operadoras
  departureTimes: string[]; // e.g. ["05:30", "07:00", "13:00", "21:30"]
  frequency: 'daily' | 'weekdays' | 'weekends' | 'custom';
  frequencyLabel: string;
  isActive: boolean;
  notes?: string;
  createdAt: string;
  updatedAt?: string;
}

export type SeatStatus = 'livre' | 'reservado' | 'confirmado' | 'bloqueado';

export interface SeatInfo {
  seatId: string;
  seatNumber: string;
  row: number;
  col: 'A' | 'B' | 'C' | 'D';
  status: SeatStatus;
  reservationId?: string;
  reservationCode?: string;
  passengerName?: string;
  passengerPhone?: string;
  lockedUntil?: string;
}

export type BookingStatus = 'pendente' | 'confirmado' | 'cancelado' | 'compareceu' | 'expirado' | 'concluido';
export type PaymentMethod = 'balcao_operadora' | 'direto_terminal' | 'multicaixa_express' | 'transferencia' | 'dinheiro_terminal';

export interface Booking {
  id: string;
  referenceCode: string;
  ticketNumber: string;
  passengerName: string;
  passengerDocument: string;
  passengerPhone: string;
  passengerWhatsapp?: string;
  passengerEmail?: string;
  originId: string;
  originName: string;
  destinationId: string;
  destinationName: string;
  origin: string;
  destination: string;
  routeId?: string;
  companyId: string;
  companyName: string;
  travelDate: string;
  travelTime: string;
  seatNumber: string;
  passengersCount: number;
  distanceKm: number;
  estimatedHours: number;
  officialFareKz: number;
  totalPriceKz: number;
  paymentMethod: PaymentMethod | string;
  paymentStatus: 'pago' | 'pendente' | 'reembolsado' | string;
  status: BookingStatus;
  createdAt: string;
  expiresAt?: string;
  operatorContact?: {
    phone: string;
    whatsapp?: string;
    terminalAddress: string;
  };
  notes?: string;
}

export interface RouteCalculationResult {
  distance: number;
  duration: number;
  origin: Province;
  dest: Province;
  geometry?: any;
}
