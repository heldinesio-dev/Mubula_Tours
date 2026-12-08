/**
 * MUBULA TOURS — FORMATTERS (@mubula/shared)
 * 
 * Utilitários de formatação de moeda (Kwanza Angolano - AOA/Kz),
 * datas localizadas para Angola (pt-AO) e etiquetas de estado de bilhetes.
 */

export function formatKz(amount: number): string {
  return Math.round(amount).toLocaleString('pt-AO') + ' Kz';
}

export function formatDate(dateString: string): string {
  if (!dateString) return '-';
  try {
    const d = new Date(dateString);
    if (isNaN(d.getTime())) return dateString;
    return d.toLocaleDateString('pt-AO', {
      day: '2-digit',
      month: 'short',
      year: 'numeric'
    });
  } catch {
    return dateString;
  }
}

export function formatDateTime(dateString: string): string {
  if (!dateString) return '-';
  try {
    const d = new Date(dateString);
    if (isNaN(d.getTime())) return dateString;
    return d.toLocaleDateString('pt-AO', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  } catch {
    return dateString;
  }
}

export function getStatusBadge(status: string): { label: string; bg: string; text: string; border: string } {
  switch (status) {
    case 'confirmado':
      return { label: 'Confirmado', bg: 'bg-emerald-50 text-emerald-700', text: 'text-emerald-700', border: 'border-emerald-200' };
    case 'pendente':
      return { label: 'Pendente', bg: 'bg-amber-50 text-amber-700', text: 'text-amber-700', border: 'border-amber-200' };
    case 'concluido':
      return { label: 'Concluído', bg: 'bg-blue-50 text-blue-700', text: 'text-blue-700', border: 'border-blue-200' };
    case 'cancelado':
      return { label: 'Cancelado', bg: 'bg-rose-50 text-rose-700', text: 'text-rose-700', border: 'border-rose-200' };
    default:
      return { label: status, bg: 'bg-slate-50 text-slate-700', text: 'text-slate-700', border: 'border-slate-200' };
  }
}

export function getPaymentMethodLabel(method: string): string {
  switch (method) {
    case 'multicaixa_express':
      return 'Multicaixa Express (MCX)';
    case 'transferencia':
      return 'Transferência Bancária (IBAN)';
    case 'dinheiro_terminal':
      return 'Pagamento no Balcão';
    default:
      return method;
  }
}
