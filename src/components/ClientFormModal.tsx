import React, { useState, useEffect } from 'react';
import { X, Calendar as CalendarIcon, Banknote, User, Phone, FileText } from 'lucide-react'; // DollarSign ki jagah Banknote use kiya
import { Client, Category, PaymentCycle, PaymentStatus } from '../types';
import { format } from 'date-fns';

interface ClientFormModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (client: Partial<Client>) => void;
  client?: Client | null;
  categories: Category[];
  initialCategoryId?: string;
}

export default function ClientFormModal({ 
  isOpen, 
  onClose, 
  onSave, 
  client, 
  categories,
  initialCategoryId 
}: ClientFormModalProps) {
  const [formData, setFormData] = useState<Partial<Client>>({
    name: '',
    amount: 0,
    categoryId: '',
    dueDate: format(new Date(), 'yyyy-MM-dd'),
    cycle: PaymentCycle.MONTHLY,
    contact: '',
    notes: '',
    status: PaymentStatus.UNPAID
  });

  // Modal khulne par state set karne ke liye
  useEffect(() => {
    if (isOpen) {
      if (client) {
        setFormData({
          ...client,
          dueDate: client.dueDate.split('T')[0]
        });
      } else {
        setFormData({
          name: '',
          amount: 0,
          categoryId: initialCategoryId || categories[0]?.id || '',
          dueDate: format(new Date(), 'yyyy-MM-dd'),
          cycle: PaymentCycle.MONTHLY,
          contact: '',
          notes: '',
          status: PaymentStatus.UNPAID
        });
      }
    }
  }, [isOpen, client]); // Dependencies bilkul limited rakhi hain

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSave({
      ...formData,
      dueDate: new Date(formData.dueDate!).toISOString()
    });
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-sm">
      <div className="bg-white w-full max-w-lg rounded-[2.5rem] shadow-2xl overflow-hidden border border-white/20">
        <div className="px-8 pt-8 pb-6 bg-slate-50 border-b border-slate-100 flex items-center justify-between">
          <div>
            <h2 className="text-xl font-bold text-slate-900">{client ? 'Edit Client' : 'Add New Client'}</h2>
            <p className="text-xs text-slate-500 mt-1">Configure client billing information.</p>
          </div>
          <button type="button" onClick={onClose} className="p-2 hover:bg-white hover:shadow-sm rounded-full transition-all text-slate-400 hover:text-slate-900 border border-transparent hover:border-slate-100">
            <X size={20} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-8 space-y-6">
          {/* Client Name */}
          <div className="space-y-1.5">
            <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest flex items-center gap-1.5 ml-1">
              <User size={12} /> Client Name
            </label>
            <input 
              required
              type="text" 
              value={formData.name}
              onChange={e => setFormData(prev => ({ ...prev, name: e.target.value }))}
              placeholder="e.g., Acme Corp"
              className="w-full bg-slate-50 border-transparent focus:bg-white focus:ring-4 focus:ring-blue-100 focus:border-blue-200 rounded-2xl px-4 py-3 text-sm transition-all outline-none"
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            {/* Amount - PKR Change */}
            <div className="space-y-1.5">
              <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest flex items-center gap-1.5 ml-1">
                <Banknote size={12} /> Monthly Amount
              </label>
              <div className="relative">
                <span className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 font-bold text-xs">PKR</span>
                <input 
                  required
                  type="number" 
                  value={formData.amount || ''}
                  onChange={e => setFormData(prev => ({ ...prev, amount: parseFloat(e.target.value) || 0 }))}
                  className="w-full bg-slate-50 border-transparent focus:bg-white focus:ring-4 focus:ring-blue-100 focus:border-blue-200 rounded-2xl pl-12 pr-4 py-3 text-sm transition-all outline-none"
                />
              </div>
            </div>

            {/* Due Date */}
            <div className="space-y-1.5">
              <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest flex items-center gap-1.5 ml-1">
                <CalendarIcon size={12} /> Due Date
              </label>
              <input 
                required
                type="date" 
                value={formData.dueDate}
                onChange={e => setFormData(prev => ({ ...prev, dueDate: e.target.value }))}
                className="w-full bg-slate-50 border-transparent focus:bg-white focus:ring-4 focus:ring-blue-100 focus:border-blue-200 rounded-2xl px-4 py-3 text-sm transition-all outline-none"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            {/* Category */}
            <div className="space-y-1.5">
              <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest ml-1">Category</label>
              <select 
                value={formData.categoryId}
                onChange={e => setFormData(prev => ({ ...prev, categoryId: e.target.value }))}
                className="w-full bg-slate-50 border-transparent focus:bg-white focus:ring-4 focus:ring-blue-100 focus:border-blue-200 rounded-2xl px-4 py-3 text-sm transition-all outline-none appearance-none"
              >
                {categories.map(cat => (
                  <option key={cat.id} value={cat.id}>{cat.name}</option>
                ))}
              </select>
            </div>

            {/* Cycle */}
            <div className="space-y-1.5">
              <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest ml-1">Payment Cycle</label>
              <select 
                value={formData.cycle}
                onChange={e => setFormData(prev => ({ ...prev, cycle: e.target.value as PaymentCycle }))}
                className="w-full bg-slate-50 border-transparent focus:bg-white focus:ring-4 focus:ring-blue-100 focus:border-blue-200 rounded-2xl px-4 py-3 text-sm transition-all outline-none appearance-none"
              >
                <option value={PaymentCycle.MONTHLY}>Monthly</option>
                <option value={PaymentCycle.CUSTOM}>One-time / Custom</option>
              </select>
            </div>
          </div>

          {/* Contact Info */}
          <div className="space-y-1.5">
            <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest flex items-center gap-1.5 ml-1">
              <Phone size={12} /> Contact Info
            </label>
            <input 
              type="text" 
              value={formData.contact}
              onChange={e => setFormData(prev => ({ ...prev, contact: e.target.value }))}
              placeholder="Email or Phone number"
              className="w-full bg-slate-50 border-transparent focus:bg-white focus:ring-4 focus:ring-blue-100 focus:border-blue-200 rounded-2xl px-4 py-3 text-sm transition-all outline-none"
            />
          </div>

          <div className="pt-4 flex gap-3">
            <button type="button" onClick={onClose} className="flex-1 py-4 text-sm font-bold text-slate-400 hover:text-slate-600 transition-colors">
              Cancel
            </button>
            <button type="submit" className="flex-[2] bg-blue-600 text-white rounded-2xl py-4 text-sm font-bold shadow-lg shadow-blue-200 hover:bg-blue-700 hover:shadow-xl hover:shadow-blue-200 transition-all transform active:scale-[0.98]">
              {client ? 'Update Client' : 'Create Client'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
















// import React, { useState, useEffect } from 'react';
// import { X, Calendar as CalendarIcon, DollarSign, User, Phone, FileText } from 'lucide-react';
// import { Client, Category, PaymentCycle, PaymentStatus } from '../types';
// import { format, parseISO } from 'date-fns';
// import { cn } from '../lib/utils';

// interface ClientFormModalProps {
//   isOpen: boolean;
//   onClose: () => void;
//   onSave: (client: Partial<Client>) => void;
//   client?: Client | null;
//   categories: Category[];
//   initialCategoryId?: string;
// }

// export default function ClientFormModal({ 
//   isOpen, 
//   onClose, 
//   onSave, 
//   client, 
//   categories,
//   initialCategoryId 
// }: ClientFormModalProps) {
//   const [formData, setFormData] = useState<Partial<Client>>({
//     name: '',
//     amount: 0,
//     categoryId: initialCategoryId || categories[0]?.id || '',
//     dueDate: format(new Date(), 'yyyy-MM-dd'),
//     cycle: PaymentCycle.MONTHLY,
//     contact: '',
//     notes: '',
//     status: PaymentStatus.UNPAID
//   });



// useEffect(() => {
//     if (isOpen) {  
//       if (client) {
//         setFormData({
//           ...client,
//           dueDate: client.dueDate.split('T')[0]
//         });
//       } else {
//         setFormData({
//           name: '',
//           amount: 0,
//           categoryId: initialCategoryId || categories[0]?.id || '',
//           dueDate: format(new Date(), 'yyyy-MM-dd'),
//           cycle: PaymentCycle.MONTHLY,
//           contact: '',
//           notes: '',
//           status: PaymentStatus.UNPAID
//         });
//       }
//     }
//   }, [isOpen, client]);  


//   // useEffect(() => {
//   //   if (client) {
//   //     setFormData({
//   //       ...client,
//   //       dueDate: client.dueDate.split('T')[0] // Form friendly date
//   //     });
//   //   } else {
//   //     setFormData({
//   //       name: '',
//   //       amount: 0,
//   //       categoryId: initialCategoryId || categories[0]?.id || '',
//   //       dueDate: format(new Date(), 'yyyy-MM-dd'),
//   //       cycle: PaymentCycle.MONTHLY,
//   //       contact: '',
//   //       notes: '',
//   //       status: PaymentStatus.UNPAID
//   //     });
//   //   }
//   // }, [client, isOpen, initialCategoryId, categories]);


 

//   if (!isOpen) return null;

//   const handleSubmit = (e: React.FormEvent) => {
//     e.preventDefault();
//     // Ensure it's back to ISO for storage
//     onSave({
//       ...formData,
//       dueDate: new Date(formData.dueDate!).toISOString()
//     });
//     onClose();
//   };

//   const InputWrapper = ({ label, icon: Icon, children }: any) => (
//     <div className="space-y-1.5">
//       <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest flex items-center gap-1.5 ml-1">
//         {Icon && <Icon size={12} />}
//         {label}
//       </label>
//       {children}
//     </div>
//   );

//   return (
//     <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-sm">
//       <div className="bg-white w-full max-w-lg rounded-[2.5rem] shadow-2xl overflow-hidden border border-white/20">
//         <div className="px-8 pt-8 pb-6 bg-slate-50 border-b border-slate-100 flex items-center justify-between">
//           <div>
//             <h2 className="text-xl font-bold text-slate-900">{client ? 'Edit Client' : 'Add New Client'}</h2>
//             <p className="text-xs text-slate-500 mt-1">Configure client billing information.</p>
//           </div>
//           <button onClick={onClose} className="p-2 hover:bg-white hover:shadow-sm rounded-full transition-all text-slate-400 hover:text-slate-900 border border-transparent hover:border-slate-100">
//             <X size={20} />
//           </button>
//         </div>

//         <form onSubmit={handleSubmit} className="p-8 space-y-6">
//           <InputWrapper label="Client Name" icon={User}>
//             <input 
//               required
//               type="text" 
//               value={formData.name}
//               onChange={e => setFormData({ ...formData, name: e.target.value })}
//               placeholder="e.g., Acme Corp"
//               className="w-full bg-slate-50 border-transparent focus:bg-white focus:ring-4 focus:ring-blue-100 focus:border-blue-200 rounded-2xl px-4 py-3 text-sm transition-all outline-none"
//             />
//           </InputWrapper>

//           <div className="grid grid-cols-2 gap-4">
//             <InputWrapper label="Monthly Amount" icon={DollarSign}>
//               <div className="relative">
//                 <span className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 font-bold">$</span>
//                 <input 
//                   required
//                   type="number" 
//                   value={formData.amount}
//                   onChange={e => setFormData({ ...formData, amount: parseFloat(e.target.value) })}
//                   className="w-full bg-slate-50 border-transparent focus:bg-white focus:ring-4 focus:ring-blue-100 focus:border-blue-200 rounded-2xl pl-8 pr-4 py-3 text-sm transition-all outline-none"
//                 />
//               </div>
//             </InputWrapper>

//             <InputWrapper label="Due Date" icon={CalendarIcon}>
//               <input 
//                 required
//                 type="date" 
//                 value={formData.dueDate}
//                 onChange={e => setFormData({ ...formData, dueDate: e.target.value })}
//                 className="w-full bg-slate-50 border-transparent focus:bg-white focus:ring-4 focus:ring-blue-100 focus:border-blue-200 rounded-2xl px-4 py-3 text-sm transition-all outline-none"
//               />
//             </InputWrapper>
//           </div>

//           <div className="grid grid-cols-2 gap-4">
//             <InputWrapper label="Category">
//               <select 
//                 value={formData.categoryId}
//                 onChange={e => setFormData({ ...formData, categoryId: e.target.value })}
//                 className="w-full bg-slate-50 border-transparent focus:bg-white focus:ring-4 focus:ring-blue-100 focus:border-blue-200 rounded-2xl px-4 py-3 text-sm transition-all outline-none appearance-none"
//               >
//                 {categories.map(cat => (
//                   <option key={cat.id} value={cat.id}>{cat.name}</option>
//                 ))}
//               </select>
//             </InputWrapper>

//             <InputWrapper label="Payment Cycle">
//               <select 
//                 value={formData.cycle}
//                 onChange={e => setFormData({ ...formData, cycle: e.target.value as PaymentCycle })}
//                 className="w-full bg-slate-50 border-transparent focus:bg-white focus:ring-4 focus:ring-blue-100 focus:border-blue-200 rounded-2xl px-4 py-3 text-sm transition-all outline-none appearance-none"
//               >
//                 <option value={PaymentCycle.MONTHLY}>Monthly</option>
//                 <option value={PaymentCycle.CUSTOM}>One-time / Custom</option>
//               </select>
//             </InputWrapper>
//           </div>

//           <InputWrapper label="Contact Info (Optional)" icon={Phone}>
//             <input 
//               type="text" 
//               value={formData.contact}
//               onChange={e => setFormData({ ...formData, contact: e.target.value })}
//               placeholder="Email or Phone number"
//               className="w-full bg-slate-50 border-transparent focus:bg-white focus:ring-4 focus:ring-blue-100 focus:border-blue-200 rounded-2xl px-4 py-3 text-sm transition-all outline-none"
//             />
//           </InputWrapper>

//           <InputWrapper label="Notes" icon={FileText}>
//             <textarea 
//               rows={2}
//               value={formData.notes}
//               onChange={e => setFormData({ ...formData, notes: e.target.value })}
//               placeholder="Additional details..."
//               className="w-full bg-slate-50 border-transparent focus:bg-white focus:ring-4 focus:ring-blue-100 focus:border-blue-200 rounded-2xl px-4 py-3 text-sm transition-all outline-none resize-none"
//             ></textarea>
//           </InputWrapper>

//           <div className="pt-4 flex gap-3">
//             <button 
//               type="button" 
//               onClick={onClose}
//               className="flex-1 py-4 text-sm font-bold text-slate-400 hover:text-slate-600 transition-colors"
//             >
//               Cancel
//             </button>
//             <button 
//               type="submit"
//               className="flex-[2] bg-blue-600 text-white rounded-2xl py-4 text-sm font-bold shadow-lg shadow-blue-200 hover:bg-blue-700 hover:shadow-xl hover:shadow-blue-200 transition-all transform active:scale-[0.98]"
//             >
//               {client ? 'Update Client' : 'Create Client'}
//             </button>
//           </div>
//         </form>
//       </div>
//     </div>
//   );
// }
