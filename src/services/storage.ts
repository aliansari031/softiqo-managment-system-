import { AppState, Category, Client, PaymentStatus, PaymentCycle, PaymentLog } from '../types';
import { isBefore, addMonths, parseISO, format, isAfter, startOfMonth } from 'date-fns';

const STORAGE_KEY = 'client_payment_manager_data';

const DEFAULT_CATEGORIES: Category[] = [
  { id: '1', name: 'Social Media', color: '#3b82f6' },
  { id: '2', name: 'Website', color: '#10b981' },
  { id: '3', name: 'Ads', color: '#ef4444' },
  { id: '4', name: 'AI Services', color: '#8b5cf6' },
];

export const storageService = {
  saveData: (state: AppState) => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  },

  loadData: (): AppState => {
    const data = localStorage.getItem(STORAGE_KEY);
    if (!data) {
      return {
        categories: DEFAULT_CATEGORIES,
        clients: [],
        paymentLogs: [],
      };
    }
    const parsed = JSON.parse(data);
    return syncState(parsed);
  },

  exportData: () => {
    const data = localStorage.getItem(STORAGE_KEY);
    if (!data) return;
    const blob = new Blob([data], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `payment-manager-backup-${format(new Date(), 'yyyy-MM-dd')}.json`;
    a.click();
    URL.revokeObjectURL(url);
  },

  importData: (json: string): AppState | null => {
    try {
      const parsed = JSON.parse(json);
      // Basic validation
      if (parsed.categories && parsed.clients) {
        localStorage.setItem(STORAGE_KEY, json);
        return syncState(parsed);
      }
    } catch (e) {
      console.error('Import failed', e);
    }
    return null;
  }
};

/**
 * Normalizes state, handles recurring resets, and calculates overdue statuses
 */
function syncState(state: AppState): AppState {
  const now = new Date();
  let changed = false;

  const updatedClients = state.clients.map(client => {
    const dueDate = parseISO(client.dueDate);
    let updatedClient = { ...client };

    // Overdue check
    if (client.status === PaymentStatus.UNPAID && isBefore(dueDate, now)) {
      updatedClient.status = PaymentStatus.OVERDUE;
      changed = true;
    }

    // Recurring monthly reset
    // If status is PAID and we are past the due date's month or into next cycle
    if (client.status === PaymentStatus.PAID && client.cycle === PaymentCycle.MONTHLY) {
      // Check if current date is after the month of the last payment
      if (isAfter(now, dueDate)) {
        // Move due date to next month
        const nextDueDate = addMonths(dueDate, 1);
        updatedClient.dueDate = nextDueDate.toISOString();
        updatedClient.status = PaymentStatus.UNPAID;
        changed = true;
      }
    }

    return updatedClient;
  });

  if (changed) {
    const newState = { ...state, clients: updatedClients };
    localStorage.setItem(STORAGE_KEY, JSON.stringify(newState));
    return newState;
  }

  return state;
}
