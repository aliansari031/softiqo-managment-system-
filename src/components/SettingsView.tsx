import React, { useRef } from 'react';
import { 
  Download, 
  Upload, 
  Trash2, 
  AlertTriangle, 
  FolderOpen,
  Palette,
  Database,
  FileJson,
  FileSpreadsheet
} from 'lucide-react';
import { motion } from 'motion/react';
import { AppState, Category } from '../types';
import { storageService } from '../services/storage';
import { cn } from '../lib/utils';

interface SettingsViewProps {
  state: AppState;
  onUpdateState: (state: AppState) => void;
}

export default function SettingsView({ state, onUpdateState }: SettingsViewProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleExportJSON = () => {
    storageService.exportData();
  };

  const handleExportCSV = () => {
    const headers = ['Client Name', 'Category', 'Amount', 'Due Date', 'Status', 'Contact', 'Notes'];
    const rows = state.clients.map(c => {
      const category = state.categories.find(cat => cat.id === c.categoryId)?.name || 'Unknown';
      return [
        c.name,
        category,
        c.amount,
        c.dueDate,
        c.status,
        c.contact || '',
        c.notes || ''
      ].map(val => `"${val}"`).join(',');
    });
    
    const csvContent = [headers.join(','), ...rows].join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `payment-manager-export.csv`;
    a.click();
  };

  const handleImport = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      const content = event.target?.result as string;
      const imported = storageService.importData(content);
      if (imported) {
        onUpdateState(imported);
        alert('Data imported successfully!');
      } else {
        alert('Failed to import data. Please check the file format.');
      }
    };
    reader.readAsText(file);
  };

  const handleClearData = () => {
    if (confirm('Are you SURE you want to clear all data? This cannot be undone.')) {
      const emptyState: AppState = {
        categories: state.categories, // Keep categories? Or reset too?
        clients: [],
        paymentLogs: []
      };
      onUpdateState(emptyState);
    }
  };

  const handleDeleteCategory = (id: string) => {
    const clientCount = state.clients.filter(c => c.categoryId === id).length;
    if (clientCount > 0) {
      if (!confirm(`This category has ${clientCount} clients. Deleting it will leave them uncategorized. Proceed?`)) {
        return;
      }
    }
    onUpdateState({
      ...state,
      categories: state.categories.filter(c => c.id !== id),
      clients: state.clients.map(c => c.categoryId === id ? { ...c, categoryId: '' } : c)
    });
  };

  const Section = ({ title, description, icon: Icon, children }: any) => (
    <div className="bg-white rounded-[2.5rem] border border-slate-100 shadow-sm p-8 space-y-6">
      <div className="flex items-start gap-4">
        <div className="p-3 bg-slate-50 rounded-2xl text-slate-400">
          <Icon size={24} />
        </div>
        <div>
          <h3 className="text-xl font-bold text-slate-900">{title}</h3>
          <p className="text-sm text-slate-500 mt-1">{description}</p>
        </div>
      </div>
      <div className="pt-2">{children}</div>
    </div>
  );

  return (
    <div className="space-y-8 max-w-4xl mx-auto pb-20">
      <div>
        <h2 className="text-3xl font-bold text-slate-900 tracking-tight">Settings</h2>
        <p className="text-slate-500 mt-1">Configure your application preferences and manage data.</p>
      </div>

      <div className="grid grid-cols-1 gap-8">
        {/* Data Management */}
        <Section 
          title="Data Management" 
          description="Backup, Restore, or Export your data as CSV for spreadsheets."
          icon={Database}
        >
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <button 
              onClick={handleExportJSON}
              className="flex items-center gap-3 p-4 bg-slate-50 hover:bg-slate-100 rounded-2xl transition-all border border-slate-100 group"
            >
              <div className="p-2 bg-blue-100 text-blue-600 rounded-xl group-hover:bg-blue-600 group-hover:text-white transition-all">
                <FileJson size={18} />
              </div>
              <div className="text-left">
                <p className="text-sm font-bold text-slate-900">Backup (JSON)</p>
                <p className="text-[10px] text-slate-400 font-bold uppercase">Export for future restore</p>
              </div>
            </button>

            <button 
              onClick={handleExportCSV}
              className="flex items-center gap-3 p-4 bg-slate-50 hover:bg-slate-100 rounded-2xl transition-all border border-slate-100 group"
            >
              <div className="p-2 bg-emerald-100 text-emerald-600 rounded-xl group-hover:bg-emerald-600 group-hover:text-white transition-all">
                <FileSpreadsheet size={18} />
              </div>
              <div className="text-left">
                <p className="text-sm font-bold text-slate-900">Spreadsheet (CSV)</p>
                <p className="text-[10px] text-slate-400 font-bold uppercase">Export for Excel/Sheets</p>
              </div>
            </button>

            <button 
              onClick={() => fileInputRef.current?.click()}
              className="flex items-center gap-3 p-4 bg-slate-50 hover:bg-slate-100 rounded-2xl transition-all border border-slate-100 group"
            >
              <div className="p-2 bg-indigo-100 text-indigo-600 rounded-xl group-hover:bg-indigo-600 group-hover:text-white transition-all">
                <Upload size={18} />
              </div>
              <div className="text-left">
                <p className="text-sm font-bold text-slate-900">Restore Backup</p>
                <p className="text-[10px] text-slate-400 font-bold uppercase">Upload JSON backup file</p>
              </div>
              <input 
                type="file" 
                ref={fileInputRef} 
                onChange={handleImport} 
                accept=".json" 
                className="hidden" 
              />
            </button>

            <button 
              onClick={handleClearData}
              className="flex items-center gap-3 p-4 bg-red-50 hover:bg-red-100 rounded-2xl transition-all border border-red-50 group border-dashed"
            >
              <div className="p-2 bg-red-100 text-red-600 rounded-xl group-hover:bg-red-600 group-hover:text-white transition-all">
                <Trash2 size={18} />
              </div>
              <div className="text-left">
                <p className="text-sm font-bold text-red-900">Clear All Data</p>
                <p className="text-[10px] text-red-400 font-bold uppercase underline">This is permanent</p>
              </div>
            </button>
          </div>
        </Section>

        {/* Categories Manager */}
        <Section 
          title="Categories Manager" 
          description="Add, removal or rename your payment categories."
          icon={FolderOpen}
        >
          <div className="space-y-3">
            {state.categories.map(cat => (
              <div key={cat.id} className="flex items-center justify-between p-4 bg-slate-50 rounded-2xl border border-slate-100">
                <div className="flex items-center gap-3">
                  <div className="w-4 h-4 rounded-full shadow-sm" style={{ backgroundColor: cat.color }}></div>
                  <span className="font-bold text-slate-900">{cat.name}</span>
                </div>
                <div className="flex items-center gap-2">
                  <button 
                    onClick={() => {
                      const name = prompt('New category name:', cat.name);
                      if (name && name !== cat.name) {
                        onUpdateState({
                          ...state,
                          categories: state.categories.map(c => c.id === cat.id ? { ...c, name } : c)
                        });
                      }
                    }}
                    className="p-2 text-slate-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-all"
                  >
                    Edit
                  </button>
                  <button 
                    onClick={() => handleDeleteCategory(cat.id)}
                    className="p-2 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition-all"
                  >
                    <Trash2 size={16} />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </Section>

        {/* System Info */}
        <div className="p-8 bg-slate-900 text-white rounded-[2.5rem] flex items-center justify-between overflow-hidden relative">
          <div className="relative z-10">
            <div className="flex items-center gap-2 mb-2">
              <AlertTriangle size={16} className="text-amber-400" />
              <p className="text-xs font-bold uppercase tracking-widest text-slate-400">Security Note</p>
            </div>
            <h4 className="text-lg font-bold mb-2">All data is stored locally in your browser.</h4>
            <p className="text-sm text-slate-400 max-w-sm">
              We do not store your client information on any servers. Clearing your browser cache may delete your data, so keep frequent backups!
            </p>
          </div>
          <motion.div 
            animate={{ rotate: 360 }}
            transition={{ duration: 20, repeat: Infinity, ease: "linear" }}
            className="absolute -right-16 -bottom-16 w-64 h-64 border-[30px] border-white/5 rounded-full"
          />
        </div>
      </div>
    </div>
  );
}
