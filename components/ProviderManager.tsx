
import React, { useState } from 'react';
import { ServiceProvider, Recharge, User, Role } from '../types';

interface ProviderManagerProps {
  providers: ServiceProvider[];
  recharges: Recharge[];
  currentUser: User;
  onUpdateProvider: (updated: ServiceProvider) => void;
  onDeleteProvider: (id: string) => void;
  onRecharge: (recharge: Recharge) => void;
}

const ProviderManager: React.FC<ProviderManagerProps> = ({ providers, recharges, currentUser, onUpdateProvider, onDeleteProvider, onRecharge }) => {
  const [selectedProvider, setSelectedProvider] = useState<ServiceProvider | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [statusToggleTarget, setStatusToggleTarget] = useState<ServiceProvider | null>(null);
  const [rechargeAmount, setRechargeAmount] = useState<number>(0);

  const handleRechargeSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedProvider || rechargeAmount <= 0) return;

    const newRecharge: Recharge = {
      id: `r${Date.now()}`,
      providerId: selectedProvider.id,
      amount: rechargeAmount,
      byUserId: currentUser.id,
      timestamp: new Date().toISOString()
    };

    onRecharge(newRecharge);
    setSelectedProvider(null);
    setRechargeAmount(0);
  };

  const confirmDelete = () => {
    if (confirmDeleteId) {
      onDeleteProvider(confirmDeleteId);
      setConfirmDeleteId(null);
    }
  };

  const confirmStatusToggle = () => {
    if (statusToggleTarget) {
      const updatedStatus = statusToggleTarget.status === 'ACTIVE' ? 'SUSPENDED' : 'ACTIVE';
      onUpdateProvider({ ...statusToggleTarget, status: updatedStatus });
      setStatusToggleTarget(null);
    }
  };

  const isAdmin = currentUser.role === Role.ADMIN || currentUser.role === Role.MIS;

  return (
    <div className="space-y-8">
      <div className="bg-white p-10 rounded-[2.5rem] shadow-xl shadow-amber-900/5 border border-amber-100 flex justify-between items-center">
        <div>
          <h2 className="text-3xl font-black text-red-950 tracking-tight">System Partners</h2>
          <p className="text-amber-600 text-xs font-black uppercase tracking-[0.3em] mt-2">Liquidity & Distribution Network</p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
        {providers.map(p => (
          <div key={p.id} className="bg-white rounded-[3rem] border border-amber-50 shadow-lg overflow-hidden flex flex-col group hover:border-amber-500/30 transition-all duration-500 hover:-translate-y-2 relative">
            {isAdmin && (
              <button 
                onClick={() => setConfirmDeleteId(p.id)}
                className="absolute top-8 right-8 text-amber-200 hover:text-red-600 transition-colors opacity-0 group-hover:opacity-100 z-10"
              >
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"></path></svg>
              </button>
            )}
            <div className="p-10 flex-1">
              <div className="flex justify-between items-start mb-6">
                <div className="w-16 h-16 bg-amber-50 rounded-[1.5rem] flex items-center justify-center text-amber-600 font-black text-2xl group-hover:bg-amber-500 group-hover:text-red-950 transition-colors duration-500">
                  {p.name[0]}
                </div>
                <span className={`text-[10px] font-black px-4 py-2 rounded-full uppercase tracking-widest shadow-sm ${p.status === 'ACTIVE' ? 'bg-amber-100 text-amber-600 border border-amber-200' : 'bg-red-50 text-red-600 border border-red-100'}`}>
                  {p.status}
                </span>
              </div>
              <h3 className="text-2xl font-black text-red-950 mb-1 group-hover:text-amber-600 transition-colors">{p.name}</h3>
              <p className="text-xs text-amber-600 font-black uppercase tracking-widest mb-8">{p.category}</p>
              
              <div className="bg-amber-50/50 rounded-[2rem] p-6 flex justify-between items-center mb-8 border border-amber-100">
                <span className="text-[10px] font-black text-amber-700/50 uppercase tracking-widest">Available Credit</span>
                <span className={`text-2xl font-black ${p.balance < 500 ? 'text-red-600 animate-pulse' : 'text-red-950'}`}>₹{p.balance.toLocaleString()}</span>
              </div>
              
              <div className="flex gap-3">
                <button 
                  onClick={() => setSelectedProvider(p)}
                  className="flex-1 bg-red-950 hover:bg-red-800 text-amber-400 font-black py-4 rounded-2xl shadow-xl shadow-red-900/20 transition-all text-xs uppercase tracking-widest"
                >
                  Top Up
                </button>
                <button 
                  onClick={() => setStatusToggleTarget(p)}
                  title={p.status === 'ACTIVE' ? 'Suspend Node' : 'Activate Node'}
                  className={`px-5 rounded-2xl transition-all border ${p.status === 'ACTIVE' ? 'bg-amber-50 hover:bg-red-50 text-amber-600 hover:text-red-600 border-amber-100' : 'bg-red-50 hover:bg-amber-50 text-red-600 hover:text-amber-600 border-red-100'}`}
                >
                  <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 00-2 2zm10-10V7a4 4 0 00-8 0v4h8z"></path></svg>
                </button>
              </div>
            </div>
            <div className="px-10 py-5 bg-amber-50/30 border-t border-amber-100 text-[10px] font-black text-amber-700/30 uppercase tracking-[0.4em] text-center">
              Internal Node: {p.id}
            </div>
          </div>
        ))}
      </div>

      {/* Confirmation Dialog for Status Toggle */}
      {statusToggleTarget && (
        <div className="fixed inset-0 bg-red-950/90 backdrop-blur-2xl flex items-center justify-center z-[70] p-4 animate-in fade-in duration-200">
          <div className="bg-white rounded-[3rem] shadow-[0_60px_120px_rgba(0,0,0,0.5)] w-full max-w-sm overflow-hidden animate-in zoom-in duration-200 border border-amber-500/30 p-12 text-center">
            <div className={`w-24 h-24 ${statusToggleTarget.status === 'ACTIVE' ? 'bg-amber-50 text-amber-600' : 'bg-green-50 text-green-600'} rounded-[2rem] flex items-center justify-center mx-auto mb-8`}>
              <svg className="w-12 h-12" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"></path></svg>
            </div>
            <h3 className="text-3xl font-black text-red-950 mb-4 tracking-tight">
              {statusToggleTarget.status === 'ACTIVE' ? 'Suspend Node?' : 'Activate Node?'}
            </h3>
            <p className="text-amber-700/60 text-sm font-bold leading-relaxed mb-10">
              You are about to change the status of <strong>{statusToggleTarget.name}</strong> to <span className="uppercase font-black">{statusToggleTarget.status === 'ACTIVE' ? 'Suspended' : 'Active'}</span>. 
              {statusToggleTarget.status === 'ACTIVE' ? ' This partner will no longer receive leads from the distribution hub.' : ' This partner will resume receiving verified leads immediately.'}
            </p>
            <div className="flex gap-4">
              <button 
                onClick={() => setStatusToggleTarget(null)}
                className="flex-1 py-5 text-amber-700 font-black uppercase tracking-widest hover:bg-amber-50 rounded-2xl transition-all text-[10px]"
              >
                Abort
              </button>
              <button 
                onClick={confirmStatusToggle}
                className={`flex-1 py-5 text-white font-black uppercase tracking-widest rounded-2xl shadow-2xl transition-all text-[10px] ${statusToggleTarget.status === 'ACTIVE' ? 'bg-red-600 hover:bg-red-700 shadow-red-900/20' : 'bg-green-600 hover:bg-green-700 shadow-green-900/20'}`}
              >
                Confirm
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Confirmation Dialog for Provider Deletion */}
      {confirmDeleteId && (
        <div className="fixed inset-0 bg-red-950/95 backdrop-blur-3xl flex items-center justify-center z-[100] p-4 animate-in fade-in duration-300">
          <div className="bg-white rounded-[3rem] shadow-[0_80px_160px_rgba(0,0,0,0.6)] w-full max-w-sm overflow-hidden animate-in zoom-in duration-300 border border-red-500/30 p-12 text-center">
            <div className="w-24 h-24 bg-red-50 text-red-600 rounded-[2rem] flex items-center justify-center mx-auto mb-8 border border-red-100">
              <svg className="w-12 h-12" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"></path></svg>
            </div>
            <h3 className="text-3xl font-black text-red-950 mb-4 tracking-tight uppercase">DANGER ZONE</h3>
            <p className="text-red-950/60 text-sm font-bold leading-relaxed mb-10">
              SECURITY ALERT: You are about to permanently decommission <strong>{providers.find(p => p.id === confirmDeleteId)?.name}</strong>. This removal will sever all operational ties and is <strong>irreversible</strong>.
            </p>
            <div className="flex gap-4">
              <button 
                onClick={() => setConfirmDeleteId(null)}
                className="flex-1 py-5 text-amber-700 font-black uppercase tracking-widest hover:bg-amber-50 rounded-2xl transition-all text-[10px]"
              >
                Abort
              </button>
              <button 
                onClick={confirmDelete}
                className="flex-1 py-5 bg-red-600 text-white font-black uppercase tracking-widest rounded-2xl shadow-2xl shadow-red-900/30 transition-all hover:bg-red-700 hover:scale-105 active:scale-95 text-[10px]"
              >
                Confirm Delete
              </button>
            </div>
          </div>
        </div>
      )}

      <div className="bg-white p-10 rounded-[3rem] border border-amber-50 shadow-xl shadow-amber-900/5">
        <h3 className="text-2xl font-black text-red-950 mb-8 tracking-tight">Credit Ledger</h3>
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead>
              <tr className="border-b border-amber-50">
                <th className="pb-6 text-[10px] font-black text-amber-700/40 uppercase tracking-[0.3em]">Transaction Hash</th>
                <th className="pb-6 text-[10px] font-black text-amber-700/40 uppercase tracking-[0.3em]">Imperial Partner</th>
                <th className="pb-6 text-[10px] font-black text-amber-700/40 uppercase tracking-[0.3em]">Volume</th>
                <th className="pb-6 text-[10px] font-black text-amber-700/40 uppercase tracking-[0.3em]">Timestamp</th>
                <th className="pb-6 text-[10px] font-black text-amber-700/40 uppercase tracking-[0.3em]">Officer</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-amber-50/50">
              {recharges.slice().reverse().map(r => (
                <tr key={r.id}>
                  <td className="py-6 font-mono text-xs text-amber-600/60">{r.id}</td>
                  <td className="py-6 font-black text-red-950 uppercase text-xs">{providers.find(p => p.id === r.providerId)?.name}</td>
                  <td className="py-6 font-black text-amber-600">+₹{r.amount.toLocaleString()}</td>
                  <td className="py-6 text-[10px] font-bold text-amber-600/40">{new Date(r.timestamp).toLocaleString()}</td>
                  <td className="py-6 text-[10px] font-black text-red-950 uppercase tracking-widest">ID_{r.byUserId}</td>
                </tr>
              ))}
              {recharges.length === 0 && (
                <tr>
                  <td colSpan={5} className="py-10 text-center text-amber-700/20 font-black uppercase tracking-widest">No transactions archived</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {selectedProvider && (
        <div className="fixed inset-0 bg-red-950/90 backdrop-blur-2xl flex items-center justify-center z-[60] p-4 animate-in fade-in duration-300">
          <div className="bg-white rounded-[3rem] shadow-[0_60px_120px_rgba(0,0,0,0.5)] w-full max-w-md overflow-hidden animate-in zoom-in duration-500 border border-amber-500/30">
            <div className="bg-gradient-to-br from-amber-400 to-amber-600 p-12 text-center relative overflow-hidden">
               <div className="absolute top-0 right-0 w-32 h-32 bg-white/20 blur-3xl rounded-full"></div>
               <div className="w-20 h-20 bg-red-950/10 rounded-[2rem] flex items-center justify-center mx-auto mb-6 backdrop-blur-md border border-white/20">
                 <svg className="w-10 h-10 text-red-950" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z"></path></svg>
               </div>
               <h3 className="text-3xl font-black text-red-950 mb-1 tracking-tight">Credit Injection</h3>
               <p className="text-red-950/60 font-bold text-[10px] uppercase tracking-widest">Funding: {selectedProvider.name}</p>
            </div>
            <form onSubmit={handleRechargeSubmit} className="p-12 space-y-8">
              <div>
                <label className="block text-[10px] font-black text-amber-700 uppercase tracking-widest mb-4 ml-1">Transfer Volume (INR)</label>
                <div className="relative">
                  <span className="absolute left-6 top-1/2 -translate-y-1/2 text-amber-600 text-2xl font-black">₹</span>
                  <input 
                    autoFocus
                    type="number"
                    className="w-full bg-amber-50 border-2 border-amber-100 rounded-3xl p-6 pl-12 text-4xl font-black text-red-950 outline-none focus:ring-8 ring-amber-100 transition-all placeholder-amber-200"
                    placeholder="0"
                    value={rechargeAmount || ''}
                    onChange={(e) => setRechargeAmount(parseFloat(e.target.value))}
                  />
                </div>
              </div>
              <div className="flex gap-4">
                <button 
                  type="button" 
                  onClick={() => setSelectedProvider(null)}
                  className="flex-1 py-5 text-amber-700 font-black uppercase tracking-widest hover:bg-amber-50 rounded-2xl transition-all text-xs"
                >
                  Abort
                </button>
                <button 
                  type="submit"
                  className="flex-1 py-5 bg-red-950 text-amber-400 font-black uppercase tracking-widest rounded-2xl shadow-2xl shadow-red-900/30 transition-all hover:scale-[1.05] active:scale-95 text-xs"
                >
                  Authorize
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default ProviderManager;
