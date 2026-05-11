import React, { useState } from 'react';
import { 
  ChevronLeft, 
  ChevronRight, 
  Calendar as CalendarIcon,
  Search,
  CheckCircle2,
  AlertCircle
} from 'lucide-react';
import { 
  format, 
  addMonths, 
  subMonths, 
  startOfMonth, 
  endOfMonth, 
  startOfWeek, 
  endOfWeek, 
  eachDayOfInterval, 
  isSameMonth, 
  isSameDay, 
  parseISO 
} from 'date-fns';
import { AppState, PaymentStatus } from '../types';
import { cn, formatCurrency } from '../lib/utils';

interface CalendarViewProps {
  state: AppState;
  onUpdateState: (state: AppState) => void;
}

export default function CalendarView({ state }: CalendarViewProps) {
  const [currentMonth, setCurrentMonth] = useState(new Date());
  const [selectedDate, setSelectedDate] = useState<Date | null>(new Date());

  const monthStart = startOfMonth(currentMonth);
  const monthEnd = endOfMonth(monthStart);
  const startDate = startOfWeek(monthStart);
  const endDate = endOfWeek(monthEnd);

  const days = eachDayOfInterval({ start: startDate, end: endDate });

  const getDayPayments = (day: Date) => {
    return state.clients.filter(client => isSameDay(parseISO(client.dueDate), day));
  };

  const selectedDayPayments = selectedDate ? getDayPayments(selectedDate) : [];

  return (
    <div className="space-y-8">
      <div>
        <h2 className="text-3xl font-bold text-slate-900 tracking-tight">Payment Calendar</h2>
        <p className="text-slate-500 mt-1">Track upcoming and past payments chronologically.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Calendar Core */}
        <div className="lg:col-span-2 bg-white rounded-[2.5rem] border border-slate-100 shadow-sm p-8">
          <div className="flex items-center justify-between mb-8">
            <h3 className="text-xl font-bold text-slate-900">{format(currentMonth, 'MMMM yyyy')}</h3>
            <div className="flex items-center gap-2">
              <button 
                onClick={() => setCurrentMonth(subMonths(currentMonth, 1))}
                className="p-2 hover:bg-slate-50 rounded-xl text-slate-400 hover:text-slate-900 transition-all border border-slate-100"
              >
                <ChevronLeft size={20} />
              </button>
              <button 
                onClick={() => setCurrentMonth(new Date())}
                className="px-4 py-2 hover:bg-slate-50 rounded-xl text-xs font-bold text-slate-400 hover:text-slate-900 transition-all border border-slate-100"
              >
                Today
              </button>
              <button 
                onClick={() => setCurrentMonth(addMonths(currentMonth, 1))}
                className="p-2 hover:bg-slate-50 rounded-xl text-slate-400 hover:text-slate-900 transition-all border border-slate-100"
              >
                <ChevronRight size={20} />
              </button>
            </div>
          </div>

          <div className="grid grid-cols-7 mb-4">
            {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map(day => (
              <div key={day} className="text-center text-[10px] font-bold text-slate-400 uppercase tracking-widest py-2">
                {day}
              </div>
            ))}
          </div>

          <div className="grid grid-cols-7 gap-px bg-slate-50 rounded-2xl overflow-hidden border border-slate-50">
            {days.map((day, i) => {
              const payments = getDayPayments(day);
              const isSelected = selectedDate && isSameDay(day, selectedDate);
              const isCurrentMonth = isSameMonth(day, monthStart);
              
              return (
                <div 
                  key={day.toString()}
                  onClick={() => setSelectedDate(day)}
                  className={cn(
                    "min-h-[100px] p-2 bg-white transition-all cursor-pointer hover:bg-slate-50/80 relative group",
                    isSelected && "ring-2 ring-inset ring-blue-500 z-10 bg-blue-50/30",
                    !isCurrentMonth && "opacity-40"
                  )}
                >
                  <span className={cn(
                    "text-xs font-bold w-6 h-6 flex items-center justify-center rounded-lg mb-1",
                    isSameDay(day, new Date()) ? "bg-blue-600 text-white" : "text-slate-500"
                  )}>
                    {format(day, 'd')}
                  </span>
                  
                  <div className="space-y-1">
                    {payments.slice(0, 2).map(p => (
                      <div key={p.id} className={cn(
                        "text-[9px] px-1.5 py-0.5 rounded-md font-bold truncate",
                        p.status === PaymentStatus.PAID ? "bg-emerald-50 text-emerald-600" : "bg-amber-50 text-amber-600"
                      )}>
                        {p.name}
                      </div>
                    ))}
                    {payments.length > 2 && (
                      <div className="text-[9px] text-slate-400 font-bold px-1.5">+ {payments.length - 2} more</div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Selected Day Details */}
        <div className="bg-white rounded-[2.5rem] border border-slate-100 shadow-sm p-8 flex flex-col">
          <div className="mb-8">
            <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1">Detailed Log</p>
            <h3 className="text-xl font-bold text-slate-900">
              {selectedDate ? format(selectedDate, 'MMMM d, yyyy') : 'Select a date'}
            </h3>
          </div>

          <div className="space-y-4 flex-1 overflow-y-auto pr-2 custom-scrollbar">
            {selectedDayPayments.length === 0 ? (
              <div className="text-center py-20">
                <div className="w-12 h-12 bg-slate-50 rounded-full flex items-center justify-center mx-auto mb-3 text-slate-300">
                  <CalendarIcon size={20} />
                </div>
                <p className="text-slate-400 text-xs">No payments due on this day.</p>
              </div>
            ) : (
              selectedDayPayments.map(client => (
                <div key={client.id} className="p-4 rounded-2xl bg-slate-50 border border-slate-100">
                  <div className="flex items-center justify-between mb-2">
                    <p className="text-sm font-bold text-slate-900">{client.name}</p>
                    <div className={cn(
                      "w-2 h-2 rounded-full",
                      client.status === PaymentStatus.PAID ? "bg-emerald-500" : "bg-amber-500"
                    )}></div>
                  </div>
                  <div className="flex items-center justify-between">
                    <p className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">{formatCurrency(client.amount)}</p>
                    <div className="flex items-center gap-1">
                      {client.status === PaymentStatus.PAID ? (
                        <CheckCircle2 size={12} className="text-emerald-500" />
                      ) : (
                        <AlertCircle size={12} className="text-amber-500" />
                      )}
                      <span className={cn(
                        "text-[10px] font-bold uppercase tracking-widest",
                        client.status === PaymentStatus.PAID ? "text-emerald-500" : "text-amber-500"
                      )}>
                        {client.status}
                      </span>
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
