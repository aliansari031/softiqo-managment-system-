import React, { useState } from 'react';
import { 
  Plus, 
  MoreHorizontal, 
  Search, 
  Filter, 
  Trash2, 
  Edit2, 
  CheckCircle2, 
  XCircle,
  Mail,
  MoreVertical,
  ChevronDown
} from 'lucide-react';
import { AppState, Category, Client, PaymentStatus } from '../types';
import { formatCurrency, cn } from '../lib/utils';
import { format, parseISO } from 'date-fns';
import ClientFormModal from './ClientFormModal';

interface ClientViewProps {
  category: Category;
  state: AppState;
  onUpdateState: (state: AppState) => void;
  searchQuery: string;
  key?: React.Key;
}

export default function ClientView({ category, state, onUpdateState, searchQuery }: ClientViewProps) {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingClient, setEditingClient] = useState<Client | null>(null);
  const [sortField, setSortField] = useState<'name' | 'amount' | 'dueDate'>('dueDate');
  const [statusFilter, setStatusFilter] = useState<'all' | PaymentStatus>('all');

  const clients = state.clients
    .filter(c => c.categoryId === category.id)
    .filter(c => c.name.toLowerCase().includes(searchQuery.toLowerCase()))
    .filter(c => statusFilter === 'all' || c.status === statusFilter)
    .sort((a, b) => {
      if (sortField === 'name') return a.name.localeCompare(b.name);
      if (sortField === 'amount') return b.amount - a.amount;
      return parseISO(a.dueDate).getTime() - parseISO(b.dueDate).getTime();
    });

  const handleDelete = (id: string) => {
    if (confirm('Are you sure you want to delete this client?')) {
      onUpdateState({
        ...state,
        clients: state.clients.filter(c => c.id !== id)
      });
    }
  };

  const handleToggleStatus = (client: Client) => {
    const newStatus = client.status === PaymentStatus.PAID ? PaymentStatus.UNPAID : PaymentStatus.PAID;
    
    // Add to logs if marked as PAID
    let newLogs = [...state.paymentLogs];
    if (newStatus === PaymentStatus.PAID) {
      newLogs.unshift({
        id: Date.now().toString(),
        clientId: client.id,
        clientName: client.name,
        amount: client.amount,
        date: new Date().toISOString(),
        status: PaymentStatus.PAID
      });
    }

    onUpdateState({
      ...state,
      clients: state.clients.map(c => 
        c.id === client.id 
          ? { ...c, status: newStatus, lastPaymentDate: newStatus === PaymentStatus.PAID ? new Date().toISOString() : c.lastPaymentDate } 
          : c
      ),
      paymentLogs: newLogs.slice(0, 100) // Keep last 100 logs
    });
  };

  const handleSaveClient = (data: Partial<Client>) => {
    if (editingClient) {
      onUpdateState({
        ...state,
        clients: state.clients.map(c => c.id === editingClient.id ? { ...c, ...data } as Client : c)
      });
    } else {
      const newClient: Client = {
        id: Date.now().toString(),
        ...data,
      } as Client;
      onUpdateState({
        ...state,
        clients: [...state.clients, newClient]
      });
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-3">
            <div className="w-2 h-8 rounded-full" style={{ backgroundColor: category.color }}></div>
            <h2 className="text-3xl font-bold text-slate-900 tracking-tight">{category.name}</h2>
          </div>
          <p className="text-slate-500 mt-1">Manage payments and details for clients in this category.</p>
        </div>

        <div className="flex items-center gap-3">
          <div className="flex items-center bg-white border border-slate-100 rounded-2xl p-1 shadow-sm">
            <button 
              onClick={() => setStatusFilter('all')}
              className={cn("px-4 py-1.5 text-xs font-bold rounded-xl transition-all", statusFilter === 'all' ? "bg-slate-900 text-white" : "text-slate-400 hover:text-slate-600")}
            >
              All
            </button>
            <button 
              onClick={() => setStatusFilter(PaymentStatus.PAID)}
              className={cn("px-4 py-1.5 text-xs font-bold rounded-xl transition-all", statusFilter === PaymentStatus.PAID ? "bg-emerald-500 text-white" : "text-slate-400 hover:text-slate-600")}
            >
              Paid
            </button>
            <button 
              onClick={() => setStatusFilter(PaymentStatus.UNPAID)}
              className={cn("px-4 py-1.5 text-xs font-bold rounded-xl transition-all", statusFilter === PaymentStatus.UNPAID ? "bg-amber-500 text-white" : "text-slate-400 hover:text-slate-600")}
            >
              Unpaid
            </button>
          </div>

          <button 
            onClick={() => {
              setEditingClient(null);
              setIsModalOpen(true);
            }}
            className="flex items-center gap-2 bg-blue-600 text-white px-5 py-2.5 rounded-2xl text-sm font-bold shadow-lg shadow-blue-200 hover:bg-blue-700 hover:-translate-y-0.5 transition-all"
          >
            <Plus size={18} />
            <span>Add Client</span>
          </button>
        </div>
      </div>

      {/* Client List */}
      <div className="bg-white rounded-[2.5rem] border border-slate-100 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-50">
                <th className="px-8 py-5 text-[10px] uppercase font-bold text-slate-400 tracking-widest">Client</th>
                <th className="px-4 py-5 text-[10px] uppercase font-bold text-slate-400 tracking-widest">Due Date</th>
                <th className="px-4 py-5 text-[10px] uppercase font-bold text-slate-400 tracking-widest">Amount</th>
                <th className="px-4 py-5 text-[10px] uppercase font-bold text-slate-400 tracking-widest">Status</th>
                <th className="px-8 py-5 text-[10px] uppercase font-bold text-slate-400 tracking-widest text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-50">
              {clients.length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-8 py-20 text-center">
                    <div className="w-16 h-16 bg-slate-50 rounded-full flex items-center justify-center mx-auto mb-4 text-slate-300">
                      <Search size={24} />
                    </div>
                    <p className="text-slate-500 font-medium">No clients found matching your filters.</p>
                  </td>
                </tr>
              ) : (
                clients.map((client) => (
                  <tr key={client.id} className="group hover:bg-slate-50/50 transition-colors">
                    <td className="px-8 py-5">
                      <div className="flex items-center gap-4">
                        <div className="w-10 h-10 bg-slate-100 rounded-xl flex items-center justify-center font-bold text-slate-500 group-hover:bg-blue-50 group-hover:text-blue-600 transition-colors">
                          {client.name.charAt(0)}
                        </div>
                        <div>
                          <p className="font-bold text-slate-900 leading-tight">{client.name}</p>
                          <p className="text-xs text-slate-400 mt-0.5">{client.contact || 'No contact info'}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-5">
                      <p className="text-sm font-medium text-slate-600">
                        {format(parseISO(client.dueDate), 'MMM d, yyyy')}
                      </p>
                      <p className="text-[10px] text-slate-400 font-medium uppercase tracking-tight">Recurring {client.cycle}</p>
                    </td>
                    <td className="px-4 py-5">
                      <p className="text-sm font-bold text-slate-900">{formatCurrency(client.amount)}</p>
                    </td>
                    <td className="px-4 py-5">
                      <button 
                        onClick={() => handleToggleStatus(client)}
                        className={cn(
                          "px-3 py-1.5 rounded-xl text-[10px] font-bold uppercase tracking-wider flex items-center gap-2 border transition-all",
                          client.status === PaymentStatus.PAID 
                            ? "bg-emerald-50 text-emerald-600 border-emerald-100" 
                            : client.status === PaymentStatus.OVERDUE
                              ? "bg-rose-50 text-rose-600 border-rose-100 ring-2 ring-rose-100"
                              : "bg-amber-50 text-amber-600 border-amber-100"
                        )}
                      >
                        {client.status === PaymentStatus.PAID ? (
                          <><CheckCircle2 size={12} /> Paid</>
                        ) : client.status === PaymentStatus.OVERDUE ? (
                          <><XCircle size={12} /> Overdue</>
                        ) : (
                          <><MoreHorizontal size={12} /> Unpaid</>
                        )}
                      </button>
                    </td>
                    <td className="px-8 py-5 text-right">
                      <div className="flex items-center justify-end gap-2">
                        <button 
                          onClick={() => {
                            setEditingClient(client);
                            setIsModalOpen(true);
                          }}
                          className="p-2 text-slate-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-all"
                          title="Edit"
                        >
                          <Edit2 size={16} />
                        </button>
                        <button 
                          onClick={() => handleDelete(client.id)}
                          className="p-2 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition-all"
                          title="Delete"
                        >
                          <Trash2 size={16} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      <ClientFormModal 
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onSave={handleSaveClient}
        client={editingClient}
        categories={state.categories}
        initialCategoryId={category.id}
      />
    </div>
  );
}
