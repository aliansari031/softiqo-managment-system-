/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export enum PaymentStatus {
  PAID = 'paid',
  UNPAID = 'unpaid',
  OVERDUE = 'overdue',
}

export enum PaymentCycle {
  MONTHLY = 'monthly',
  CUSTOM = 'custom',
}

export interface Category {
  id: string;
  name: string;
  color: string;
}

export interface Client {
  id: string;
  categoryId: string;
  name: string;
  contact?: string;
  amount: number;
  dueDate: string; // ISO format string
  cycle: PaymentCycle;
  notes?: string;
  status: PaymentStatus;
  lastPaymentDate?: string; // ISO format string
}

export interface PaymentLog {
  id: string;
  clientId: string;
  clientName: string;
  amount: number;
  date: string;
  status: PaymentStatus;
}

export interface AppState {
  categories: Category[];
  clients: Client[];
  paymentLogs: PaymentLog[];
}
