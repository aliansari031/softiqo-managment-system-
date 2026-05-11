import React, { useState, useEffect } from 'react';
import { 
  LayoutDashboard, 
  Users, 
  Calendar as CalendarIcon, 
  Settings as SettingsIcon, 
  ChevronRight,
  Plus,
  Bell,
  Search,
  CheckCircle2,
  AlertCircle,
  Clock,
  LogOut,
  FolderOpen,
  X
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { AppState, Category, Client, PaymentStatus } from './types';
import { storageService } from './services/storage';
import Dashboard from './components/Dashboard';
import ClientView from './components/ClientView';
import CalendarView from './components/CalendarView';
import SettingsView from './components/SettingsView';
import { cn } from './lib/utils';
import { format, isAfter, isBefore, addDays, parseISO } from 'date-fns';

type ViewMode = 'dashboard' | 'category' | 'calendar' | 'settings';

export default function App() {
  const [state, setState] = useState<AppState>(storageService.loadData());
  const [activeView, setActiveView] = useState<ViewMode>('dashboard');
  const [activeCategoryId, setActiveCategoryId] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [notifications, setNotifications] = useState<{id: string, text: string, type: 'warning' | 'info'}[]>([]);

  const [showWelcome, setShowWelcome] = useState(true);

  useEffect(() => {
    storageService.saveData(state);
    checkReminders();
  }, [state]);

  const overdueCount = state.clients.filter(c => c.status === PaymentStatus.OVERDUE).length;

  const checkReminders = () => {
    const now = new Date();
    const reminders: {id: string, text: string, type: 'warning' | 'info'}[] = [];
    
    state.clients.forEach(client => {
      const dueDate = parseISO(client.dueDate);
      if (client.status === PaymentStatus.UNPAID) {
        if (isBefore(dueDate, now)) {
          // Handled by syncState usually, but good to double check
        } else if (isBefore(dueDate, addDays(now, 3))) {
          reminders.push({
            id: `rem-${client.id}`,
            text: `Payment for ${client.name} is due in ${format(dueDate, 'eee, MMM d')}`,
            type: 'info'
          });
        }
      }
    });

    const overdueCount = state.clients.filter(c => c.status === PaymentStatus.OVERDUE).length;
    if (overdueCount > 0) {
      reminders.push({
        id: 'overdue-alert',
        text: `You have ${overdueCount} overdue payment${overdueCount > 1 ? 's' : ''}!`,
        type: 'warning'
      });
    }

    setNotifications(reminders);
  };

  const handleUpdateState = (newState: AppState) => {
    setState(newState);
  };

  const SidebarItem = ({ 
    icon: Icon, 
    label, 
    active, 
    onClick, 
    count 
  }: { 
    icon: any, 
    label: string, 
    active?: boolean, 
    onClick: () => void,
    count?: number,
    key?: React.Key
  }) => (
    <button
      onClick={onClick}
      className={cn(
        "flex w-full items-center justify-between gap-3 px-4 py-3 text-sm font-medium transition-all duration-200 rounded-xl mb-1",
        active 
          ? "bg-white text-blue-600 shadow-sm border border-slate-100" 
          : "text-slate-500 hover:bg-slate-100 hover:text-slate-900"
      )}
    >
      <div className="flex items-center gap-3">
        <Icon size={18} className={active ? "text-blue-600" : "text-slate-400"} />
        <span>{label}</span>
      </div>
      {count !== undefined && count > 0 && (
        <span className={cn(
          "px-2 py-0.5 text-[10px] rounded-full font-bold",
          active ? "bg-blue-100 text-blue-600" : "bg-slate-200 text-slate-600"
        )}>
          {count}
        </span>
      )}
    </button>
  );

  return (
    <div className="flex h-screen bg-[#F8FAFC] text-slate-900 font-sans selection:bg-blue-100 overflow-hidden">
      {/* Sidebar */}
      <aside className="w-72 border-r border-slate-200 bg-white flex flex-col shrink-0">
        <div className="p-8">
          <div className="flex items-center gap-2 mb-8">
            <div className="w-10 h-10 bg-blue-600 rounded-xl flex items-center justify-center text-white shadow-lg shadow-blue-200">
              <Users size={20} />
            </div>
            <div>
              <h1 className="text-lg font-bold tracking-tight text-slate-900 leading-none">PayManager</h1>
              <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest mt-1">Client CRM</p>
            </div>
          </div>

          <nav className="space-y-1">
            <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest px-4 mb-3">Main Menu</p>
            <SidebarItem 
              icon={LayoutDashboard} 
              label="Dashboard" 
              active={activeView === 'dashboard'} 
              onClick={() => setActiveView('dashboard')}
            />
            <SidebarItem 
              icon={CalendarIcon} 
              label="Calendar" 
              active={activeView === 'calendar'} 
              onClick={() => setActiveView('calendar')}
            />
          </nav>

          <div className="mt-10">
            <div className="flex items-center justify-between px-4 mb-3">
              <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Categories</p>
              <button 
                onClick={() => {
                  const name = prompt('Category Name:');
                  if (name) {
                    const newCat = { id: Date.now().toString(), name, color: '#3b82f6' };
                    handleUpdateState({ ...state, categories: [...state.categories, newCat] });
                  }
                }}
                className="p-1 hover:bg-slate-100 rounded-md text-slate-400 hover:text-blue-600 transition-colors"
                title="Add Category"
              >
                <Plus size={14} />
              </button>
            </div>
            <div className="space-y-1 max-h-[300px] overflow-y-auto pr-2 custom-scrollbar">
              {state.categories.map(cat => (
                <SidebarItem 
                  key={cat.id}
                  icon={FolderOpen} 
                  label={cat.name}
                  active={activeView === 'category' && activeCategoryId === cat.id}
                  onClick={() => {
                    setActiveView('category');
                    setActiveCategoryId(cat.id);
                  }}
                  count={state.clients.filter(c => c.categoryId === cat.id).length}
                />
              ))}
            </div>
          </div>
        </div>

        <div className="mt-auto p-4 border-t border-slate-100">
          <SidebarItem 
            icon={SettingsIcon} 
            label="Settings" 
            active={activeView === 'settings'} 
            onClick={() => setActiveView('settings')}
          />
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 flex flex-col h-full bg-[#f8fafc]/50 relative overflow-hidden">
        {/* Welcome Toast */}
        <AnimatePresence>
          {showWelcome && (
            <motion.div 
              initial={{ opacity: 0, y: -20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="absolute top-24 left-1/2 -translate-x-1/2 z-50 w-full max-w-md px-4"
            >
              <div className="bg-slate-900 text-white p-4 rounded-3xl shadow-2xl flex items-center justify-between border border-white/10">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-blue-600 rounded-2xl flex items-center justify-center">
                    <Bell size={20} />
                  </div>
                  <div>
                    <h4 className="text-sm font-bold">Good morning!</h4>
                    <p className="text-xs text-slate-400">
                      {overdueCount > 0 
                        ? `You have ${overdueCount} overdue payments to check.`
                        : "Everything is currently up to date."
                      }
                    </p>
                  </div>
                </div>
                <button 
                  onClick={() => setShowWelcome(false)}
                  className="p-2 hover:bg-white/10 rounded-xl transition-colors text-slate-400 hover:text-white"
                >
                  <X size={18} />
                </button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Header */}
        <header className="h-20 bg-white/80 backdrop-blur-md border-bottom border-slate-200 px-8 flex items-center justify-between z-10">
          <div className="relative w-96 group">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-blue-500 transition-colors" size={18} />
            <input 
              type="text" 
              placeholder="Search clients..." 
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full bg-slate-50 border-transparent focus:bg-white focus:border-blue-200 focus:ring-4 focus:ring-blue-100 rounded-2xl pl-11 pr-4 py-2.5 text-sm transition-all outline-none"
            />
          </div>

          <div className="flex items-center gap-6">
            <div className="flex items-center gap-2 px-4 py-2 bg-slate-50 rounded-2xl border border-slate-100">
              <Clock size={16} className="text-slate-400" />
              <span className="text-sm font-medium text-slate-600">{format(new Date(), 'EEEE, MMMM d')}</span>
            </div>
            
            <div className="relative group">
              <button className="p-2.5 bg-white border border-slate-200 rounded-xl text-slate-600 hover:border-blue-300 hover:text-blue-600 transition-all relative">
                <Bell size={20} />
                {notifications.length > 0 && (
                  <span className="absolute -top-1 -right-1 w-5 h-5 bg-red-500 text-white text-[10px] font-bold flex items-center justify-center rounded-full border-2 border-white shadow-sm ring-1 ring-red-200">
                    {notifications.length}
                  </span>
                )}
              </button>
              
              {/* Notifications Dropdown */}
              <div className="absolute right-0 top-full mt-3 w-80 bg-white rounded-2xl shadow-2xl shadow-slate-200 border border-slate-100 p-2 opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-300 translate-y-2 group-hover:translate-y-0">
                <div className="p-3 border-b border-slate-50 mb-1">
                  <h3 className="text-sm font-bold text-slate-900">Notifications</h3>
                </div>
                <div className="max-h-80 overflow-y-auto custom-scrollbar">
                  {notifications.length === 0 ? (
                    <div className="p-8 text-center">
                      <p className="text-xs text-slate-400">All caught up! No reminders.</p>
                    </div>
                  ) : (
                    notifications.map(n => (
                      <div key={n.id} className="p-3 hover:bg-slate-50 rounded-xl transition-colors mb-1 flex gap-3">
                        <div className={cn(
                          "w-8 h-8 shrink-0 rounded-full flex items-center justify-center",
                          n.type === 'warning' ? "bg-red-50 text-red-500" : "bg-blue-50 text-blue-500"
                        )}>
                          {n.type === 'warning' ? <AlertCircle size={14} /> : <CheckCircle2 size={14} />}
                        </div>
                        <div>
                          <p className="text-xs font-medium text-slate-900 leading-tight">{n.text}</p>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </div>
            </div>
          </div>
        </header>

        {/* View Area */}
        <section className="flex-1 overflow-y-auto p-8 custom-scrollbar">
          <AnimatePresence mode="wait">
            <motion.div
              key={activeView + (activeCategoryId || '')}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.2 }}
              className="h-full"
            >
              {activeView === 'dashboard' && (
                <Dashboard state={state} onUpdateState={handleUpdateState} />
              )}
              {activeView === 'category' && (
                <ClientView 
                  key={activeCategoryId}
                  category={state.categories.find(c => c.id === activeCategoryId)!} 
                  state={state} 
                  onUpdateState={handleUpdateState}
                  searchQuery={searchQuery}
                />
              )}
              {activeView === 'calendar' && (
                <CalendarView state={state} onUpdateState={handleUpdateState} />
              )}
              {activeView === 'settings' && (
                <SettingsView state={state} onUpdateState={handleUpdateState} />
              )}
            </motion.div>
          </AnimatePresence>
        </section>
      </main>

      <style dangerouslySetInnerHTML={{ __html: `
        .custom-scrollbar::-webkit-scrollbar {
          width: 6px;
        }
        .custom-scrollbar::-webkit-scrollbar-track {
          background: transparent;
        }
        .custom-scrollbar::-webkit-scrollbar-thumb {
          background: #E2E8F0;
          border-radius: 10px;
        }
        .custom-scrollbar::-webkit-scrollbar-thumb:hover {
          background: #CBD5E1;
        }
      `}} />
    </div>
  );
}
