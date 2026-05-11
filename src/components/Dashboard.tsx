import React from 'react';
import { 
  Users, 
  DollarSign, 
  Calendar as CalendarIcon, 
  AlertCircle,
  TrendingUp,
  ArrowRight
} from 'lucide-react';
import { 
  ResponsiveContainer, 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  Cell 
} from 'recharts';
import { AppState, PaymentStatus } from '../types';
import { formatCurrency, cn } from '../lib/utils';
import { format, addDays, isBefore, isAfter, startOfMonth, endOfMonth, parseISO } from 'date-fns';

interface DashboardProps {
  state: AppState;
  onUpdateState: (state: AppState) => void;
}

export default function Dashboard({ state }: DashboardProps) {
  const totalClients = state.clients.length;
  const monthlyRevenue = state.clients.reduce((acc, c) => acc + c.amount, 0);
  
  const now = new Date();
  const next7Days = addDays(now, 7);
  
  const upcomingPayments = state.clients.filter(c => {
    const dueDate = parseISO(c.dueDate);
    return c.status === PaymentStatus.UNPAID && isAfter(dueDate, now) && isBefore(dueDate, next7Days);
  });

  const overduePayments = state.clients.filter(c => c.status === PaymentStatus.OVERDUE);
  
  const totalPaidThisMonth = state.clients
    .filter(c => c.status === PaymentStatus.PAID)
    .reduce((acc, c) => acc + c.amount, 0);

  // Group revenue by category for chart
  const chartData = state.categories.map(cat => ({
    name: cat.name,
    amount: state.clients
      .filter(c => c.categoryId === cat.id)
      .reduce((acc, c) => acc + c.amount, 0),
    color: cat.color
  })).filter(d => d.amount > 0);

  const StatCard = ({ title, value, icon: Icon, color, trend }: any) => (
    <div className="bg-white p-6 rounded-[2rem] border border-slate-100 shadow-sm shadow-slate-100/50 flex flex-col justify-between">
      <div className="flex items-start justify-between">
        <div className={cn("p-3 rounded-2xl", color)}>
          <Icon size={24} className="text-white" />
        </div>
        {trend && (
          <div className="flex items-center gap-1 text-emerald-600 bg-emerald-50 px-2 py-1 rounded-full text-[10px] font-bold">
            <TrendingUp size={12} />
            <span>{trend}</span>
          </div>
        )}
      </div>
      <div className="mt-6">
        <p className="text-sm font-medium text-slate-400 mb-1">{title}</p>
        <h3 className="text-3xl font-bold text-slate-900 tracking-tight">{value}</h3>
      </div>
    </div>
  );

  return (
    <div className="space-y-8">
      <div>
        <h2 className="text-3xl font-bold text-slate-900 tracking-tight">Financial Overview</h2>
        <p className="text-slate-500 mt-1">Here's what's happening with your clients this month.</p>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard 
          title="Total Clients" 
          value={totalClients} 
          icon={Users} 
          color="bg-blue-600" 
        />
        <StatCard 
          title="Monthly Expected" 
          value={formatCurrency(monthlyRevenue)} 
          icon={DollarSign} 
          color="bg-indigo-600" 
        />
        <StatCard 
          title="Received (MTD)" 
          value={formatCurrency(totalPaidThisMonth)} 
          icon={TrendingUp} 
          color="bg-emerald-600" 
          trend={`${Math.round((totalPaidThisMonth / monthlyRevenue) * 100 || 0)}%`}
        />
        <StatCard 
          title="Overdue" 
          value={overduePayments.length} 
          icon={AlertCircle} 
          color="bg-rose-500" 
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Revenue Chart */}
        <div className="lg:col-span-2 bg-white p-8 rounded-[2rem] border border-slate-100 shadow-sm">
          <div className="flex items-center justify-between mb-8">
            <h3 className="text-lg font-bold text-slate-900">Revenue by Category</h3>
            <div className="flex items-center gap-2">
              <span className="w-3 h-3 rounded-full bg-blue-600"></span>
              <span className="text-xs font-medium text-slate-500">Monthly Target</span>
            </div>
          </div>
          <div className="h-[300px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData} margin={{ top: 0, right: 0, left: -20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#F1F5F9" />
                <XAxis 
                  dataKey="name" 
                  axisLine={false} 
                  tickLine={false} 
                  tick={{ fill: '#94A3B8', fontSize: 12 }}
                  dy={10}
                />
                <YAxis 
                  axisLine={false} 
                  tickLine={false} 
                  tick={{ fill: '#94A3B8', fontSize: 12 }}
                />
                <Tooltip 
                  cursor={{ fill: '#F8FAFC' }}
                  contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)' }}
                />
                <Bar dataKey="amount" radius={[6, 6, 0, 0]} barSize={40}>
                  {chartData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Upcoming Payments */}
        <div className="bg-white p-8 rounded-[2rem] border border-slate-100 shadow-sm">
          <h3 className="text-lg font-bold text-slate-900 mb-6 flex items-center gap-2">
            Upcoming Payments
            <span className="text-xs font-normal text-slate-400 ml-auto">(7 Days)</span>
          </h3>
          <div className="space-y-4 max-h-[350px] overflow-y-auto pr-2 custom-scrollbar">
            {upcomingPayments.length === 0 ? (
              <div className="text-center py-10">
                <div className="w-12 h-12 bg-slate-50 rounded-full flex items-center justify-center mx-auto mb-3 text-slate-300">
                  <CalendarIcon size={20} />
                </div>
                <p className="text-slate-400 text-sm">No upcoming payments</p>
              </div>
            ) : (
              upcomingPayments.map(client => (
                <div key={client.id} className="group p-4 rounded-2xl bg-slate-50 hover:bg-white hover:shadow-md hover:shadow-slate-100 border border-transparent hover:border-slate-100 transition-all cursor-pointer">
                  <div className="flex items-center justify-between mb-2">
                    <p className="text-sm font-bold text-slate-900">{client.name}</p>
                    <p className="text-sm font-bold text-blue-600">{formatCurrency(client.amount)}</p>
                  </div>
                  <div className="flex items-center justify-between">
                    <p className="text-[10px] uppercase tracking-wider font-bold text-slate-400">
                      Due {format(parseISO(client.dueDate), 'MMM d')}
                    </p>
                    <ArrowRight size={14} className="text-slate-300 group-hover:translate-x-1 group-hover:text-blue-600 transition-all" />
                  </div>
                </div>
              ))
            )}
          </div>
          {upcomingPayments.length > 5 && (
            <button className="w-full mt-6 py-3 text-sm font-bold text-slate-400 hover:text-blue-600 border-t border-slate-50 transition-colors">
              View all upcoming
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
