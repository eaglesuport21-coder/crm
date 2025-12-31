
import React, { useState, useRef } from 'react';
import { Lead, LeadStatus, Role, User, ServiceProvider, Interaction, InteractionType } from '../types';

interface LeadsManagerProps {
  leads: Lead[];
  users: User[];
  providers: ServiceProvider[];
  currentUser: User;
  interactions: Interaction[];
  onUpdateLead: (updatedLead: Lead) => void;
  onDeleteLead: (id: string) => void;
  onCreateLead: (newLead: Partial<Lead>) => void;
  onBulkAssign: (leadIds: string[], userId: string) => void;
  onLogInteraction?: (interaction: Partial<Interaction>) => void;
}

const LeadsManager: React.FC<LeadsManagerProps> = ({ 
  leads, users, providers, currentUser, interactions, onUpdateLead, onDeleteLead, onCreateLead, onBulkAssign, onLogInteraction 
}) => {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [viewingLeadDetails, setViewingLeadDetails] = useState<Lead | null>(null);
  const [pushLeadTarget, setPushLeadTarget] = useState<Lead | null>(null);
  const [selectedProviderId, setSelectedProviderId] = useState<string | null>(null);
  const [selectedLeads, setSelectedLeads] = useState<string[]>([]);
  const [statusFilter, setStatusFilter] = useState<LeadStatus | 'ALL'>('ALL');
  
  const [newLead, setNewLead] = useState<Partial<Lead>>({
    consumerName: '', phone: '', email: '', notes: '', status: LeadStatus.NEW
  });

  const canCreate = currentUser.role === Role.ADMIN || currentUser.role === Role.TC || currentUser.role === Role.MIS;
  const canAssign = currentUser.role === Role.ADMIN || currentUser.role === Role.MIS;
  const canVerify = currentUser.role === Role.ADMIN || currentUser.role === Role.TC || currentUser.role === Role.QA;
  const canPush = currentUser.role === Role.ADMIN || currentUser.role === Role.TC;
  const canDelete = currentUser.role === Role.ADMIN || currentUser.role === Role.MIS;

  const handleCreateSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onCreateLead(newLead);
    setIsModalOpen(false);
    setNewLead({ consumerName: '', phone: '', email: '', notes: '', status: LeadStatus.NEW });
  };

  const handleVerify = (lead: Lead) => {
    const timestamp = new Date().toISOString();
    onUpdateLead({
      ...lead,
      status: LeadStatus.VERIFIED,
      verifiedBy: currentUser.id,
      verifiedAt: timestamp
    });

    if (onLogInteraction) {
      onLogInteraction({
        type: InteractionType.SYSTEM_NOTE,
        targetId: lead.id,
        targetName: lead.consumerName,
        staffId: currentUser.id,
        staffName: currentUser.name,
        outcome: 'Lead Verified',
        notes: `Quality audit passed and identity verified by ${currentUser.name}. Subject approved for partner distribution.`,
        timestamp
      });
    }
  };

  const handleConfirmPush = () => {
    if (pushLeadTarget && selectedProviderId) {
      const timestamp = new Date().toISOString();
      const providerName = providers.find(p => p.id === selectedProviderId)?.name || 'Partner';
      onUpdateLead({
        ...pushLeadTarget,
        status: LeadStatus.PUSHED,
        pushedTo: selectedProviderId,
        pushedBy: currentUser.id,
        pushedAt: timestamp
      });
      if (onLogInteraction) {
        onLogInteraction({
          type: InteractionType.SYSTEM_NOTE,
          targetId: pushLeadTarget.id,
          targetName: pushLeadTarget.consumerName,
          staffId: currentUser.id,
          staffName: currentUser.name,
          outcome: 'Pushed to Partner',
          notes: `Lead successfully dispatched to ${providerName} operational node.`,
          timestamp
        });
      }
      setPushLeadTarget(null);
      setSelectedProviderId(null);
    }
  };

  const confirmDelete = () => {
    if (confirmDeleteId) {
      onDeleteLead(confirmDeleteId);
      setConfirmDeleteId(null);
    }
  };

  const filteredLeads = statusFilter === 'ALL' ? leads : leads.filter(l => l.status === statusFilter);
  const statusOptions: (LeadStatus | 'ALL')[] = ['ALL', LeadStatus.NEW, LeadStatus.ASSIGNED, LeadStatus.VERIFIED, LeadStatus.PUSHED, LeadStatus.REJECTED];
  const activeProviders = providers.filter(p => p.status === 'ACTIVE');
  const leadInteractions = viewingLeadDetails ? interactions.filter(i => i.targetId === viewingLeadDetails.id) : [];

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 bg-white p-8 rounded-[2.5rem] shadow-xl shadow-amber-900/5 border border-amber-100">
        <div>
          <h2 className="text-2xl font-black text-red-950 tracking-tight">Leads Pipeline</h2>
          <p className="text-xs text-amber-600 font-bold uppercase tracking-[0.3em] mt-2">Operational Workflow</p>
        </div>
        <div className="flex flex-wrap gap-4 items-center">
          {canAssign && selectedLeads.length > 0 && (
            <select className="text-xs font-black bg-amber-50 border border-amber-200 rounded-xl px-4 py-2.5 outline-none text-red-950" onChange={(e) => { onBulkAssign(selectedLeads, e.target.value); setSelectedLeads([]); }} defaultValue="">
              <option value="" disabled>Bulk Assign ({selectedLeads.length})</option>
              {users.filter(u => u.role === Role.TC && u.isApproved).map(tc => <option key={tc.id} value={tc.id}>{tc.name}</option>)}
            </select>
          )}
          {canCreate && (
            <button onClick={() => setIsModalOpen(true)} className="bg-red-950 text-amber-400 px-8 py-3.5 rounded-2xl font-black text-xs uppercase tracking-widest shadow-xl shadow-red-900/20 transition-all">+ Add Lead</button>
          )}
        </div>
      </div>

      <div className="flex flex-wrap gap-3 p-2 bg-white rounded-[2rem] border border-amber-100 shadow-sm overflow-x-auto scrollbar-hide">
        {statusOptions.map((option) => (
          <button key={option} onClick={() => setStatusFilter(option)} className={`px-6 py-3.5 rounded-2xl text-[10px] font-black uppercase tracking-[0.2em] transition-all flex items-center gap-3 ${statusFilter === option ? 'bg-red-950 text-amber-400 shadow-xl' : 'text-amber-700 hover:bg-amber-50'}`}>
            {option} <span className={`px-2 py-1 rounded-lg ${statusFilter === option ? 'bg-amber-400/20 text-amber-400' : 'bg-amber-50 text-amber-600'}`}>{leads.filter(l => option === 'ALL' || l.status === option).length}</span>
          </button>
        ))}
      </div>

      <div className="bg-white rounded-[2.5rem] shadow-xl shadow-amber-900/5 border border-amber-50 overflow-hidden">
        <table className="w-full text-left">
          <thead className="bg-amber-50/30 border-b border-amber-100">
            <tr>
              <th className="px-10 py-6 text-[10px] font-black text-amber-700/50 uppercase tracking-[0.3em]">Consumer</th>
              <th className="px-10 py-6 text-[10px] font-black text-amber-700/50 uppercase tracking-[0.3em]">Contact</th>
              <th className="px-10 py-6 text-[10px] font-black text-amber-700/50 uppercase tracking-[0.3em] text-center">Status</th>
              <th className="px-10 py-6 text-[10px] font-black text-amber-700/50 uppercase tracking-[0.3em]">Staff</th>
              <th className="px-10 py-6 text-[10px] font-black text-amber-700/50 uppercase tracking-[0.3em] text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-amber-50/50">
            {filteredLeads.map((lead) => (
              <tr key={lead.id} className="hover:bg-amber-50 transition-colors group cursor-pointer" onClick={(e) => { if (!(e.target as HTMLElement).closest('button')) setViewingLeadDetails(lead); }}>
                <td className="px-10 py-6">
                  <p className="font-black text-red-950 text-lg">{lead.consumerName}</p>
                  <p className="text-[10px] text-amber-600 uppercase font-black">{lead.email || 'NO_EMAIL'}</p>
                </td>
                <td className="px-10 py-6 font-mono font-black text-amber-700">{lead.phone}</td>
                <td className="px-10 py-6 text-center">
                  <span className={`px-4 py-2 rounded-xl text-[10px] font-black uppercase tracking-[0.2em] border ${getStatusStyles(lead.status)}`}>
                    {lead.status}
                  </span>
                </td>
                <td className="px-10 py-6 font-black text-red-950 text-xs uppercase">
                  {users.find(u => u.id === lead.assignedTo)?.name || 'Unassigned'}
                </td>
                <td className="px-10 py-6 text-right">
                  <div className="flex gap-3 justify-end opacity-0 group-hover:opacity-100 transition-opacity">
                    {canVerify && lead.status === LeadStatus.NEW && (
                      <button onClick={(e) => { e.stopPropagation(); handleVerify(lead); }} className="text-[10px] font-black uppercase tracking-widest bg-amber-500 text-red-950 px-5 py-2.5 rounded-xl hover:bg-amber-400 transition-colors shadow-lg shadow-amber-500/10">Verify</button>
                    )}
                    {canPush && lead.status === LeadStatus.VERIFIED && (
                      <button onClick={(e) => { e.stopPropagation(); setPushLeadTarget(lead); }} className="text-[10px] font-black uppercase tracking-widest bg-red-700 text-white px-5 py-2.5 rounded-xl hover:bg-red-600 transition-colors shadow-lg shadow-red-900/10">Push</button>
                    )}
                    {canDelete && (
                      <button onClick={(e) => { e.stopPropagation(); setConfirmDeleteId(lead.id); }} className="text-red-300 hover:text-red-600 p-2 transition-colors">
                        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"></path></svg>
                      </button>
                    )}
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {filteredLeads.length === 0 && (
          <div className="p-20 text-center">
            <p className="text-amber-700/30 font-black uppercase tracking-[0.5em]">No records in this sector</p>
          </div>
        )}
      </div>

      {/* Confirmation Dialog for Lead Deletion */}
      {confirmDeleteId && (
        <div className="fixed inset-0 bg-red-950/90 backdrop-blur-2xl flex items-center justify-center z-[100] p-4 animate-in fade-in duration-200">
          <div className="bg-white rounded-[3rem] shadow-[0_60px_120px_rgba(0,0,0,0.5)] w-full max-w-sm overflow-hidden animate-in zoom-in duration-200 border border-amber-500/30 p-12 text-center">
            <div className="w-24 h-24 bg-red-50 text-red-600 rounded-[2rem] flex items-center justify-center mx-auto mb-8">
              <svg className="w-12 h-12" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"></path></svg>
            </div>
            <h3 className="text-3xl font-black text-red-950 mb-4 tracking-tight">Purge Lead?</h3>
            <p className="text-amber-700/60 text-sm font-bold leading-relaxed mb-10">
              You are about to permanently purge <strong>{leads.find(l => l.id === confirmDeleteId)?.consumerName}</strong> from the system database. This operational data cannot be recovered.
            </p>
            <div className="flex gap-4">
              <button onClick={() => setConfirmDeleteId(null)} className="flex-1 py-5 text-amber-700 font-black uppercase tracking-widest hover:bg-amber-50 rounded-2xl transition-all text-[10px]">Abort</button>
              <button onClick={confirmDelete} className="flex-1 py-5 bg-red-600 text-white font-black uppercase tracking-widest rounded-2xl shadow-2xl shadow-red-900/20 transition-all hover:bg-red-700 text-[10px]">Confirm Purge</button>
            </div>
          </div>
        </div>
      )}

      {viewingLeadDetails && (
        <div className="fixed inset-0 bg-red-950/80 backdrop-blur-xl flex items-center justify-center z-[80] p-4 animate-in fade-in duration-300">
          <div className="bg-white rounded-[3rem] shadow-2xl w-full max-w-2xl overflow-hidden animate-in zoom-in duration-300 border border-amber-200">
            <div className="bg-gradient-to-r from-red-800 to-red-950 p-10 flex justify-between items-start">
              <div>
                <h3 className="text-3xl font-black text-amber-400 tracking-tight uppercase">{viewingLeadDetails.consumerName}</h3>
                <p className="text-white/40 text-[10px] font-black uppercase tracking-widest mt-2">Dossier: {viewingLeadDetails.id}</p>
              </div>
              <button onClick={() => setViewingLeadDetails(null)} className="text-white/40 hover:text-white transition-all"><svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M6 18L18 6M6 6l12 12"></path></svg></button>
            </div>
            <div className="p-10 max-h-[70vh] overflow-y-auto custom-scrollbar">
              <div className="grid grid-cols-2 gap-8 mb-10">
                <div className="p-6 bg-amber-50 rounded-[2rem] border border-amber-100">
                  <p className="text-[10px] font-black text-amber-700/50 uppercase tracking-widest mb-1">Primary Link</p>
                  <p className="text-xl font-black text-red-950">{viewingLeadDetails.phone}</p>
                </div>
                <div className="p-6 bg-amber-50 rounded-[2rem] border border-amber-100">
                  <p className="text-[10px] font-black text-amber-700/50 uppercase tracking-widest mb-1">Audit Record</p>
                  {viewingLeadDetails.verifiedBy ? (
                    <div className="flex items-center gap-2">
                       <span className="text-[10px] text-green-700 font-black">✓ VERIFIED BY:</span>
                       <span className="text-xs font-black text-red-950 uppercase">{users.find(u => u.id === viewingLeadDetails.verifiedBy)?.name}</span>
                    </div>
                  ) : (
                    <span className="text-amber-600/40 text-[10px] font-black uppercase tracking-widest">PENDING VERIFICATION</span>
                  )}
                </div>
              </div>
              <div className="space-y-6">
                <h4 className="text-[10px] font-black text-amber-700 uppercase tracking-[0.3em] mb-4">Interaction History</h4>
                {leadInteractions.length > 0 ? leadInteractions.map(interaction => (
                  <div key={interaction.id} className="p-5 bg-amber-50/30 rounded-2xl border border-amber-100 mb-4">
                    <div className="flex justify-between items-start mb-2">
                      <p className="text-xs font-black text-red-950 uppercase">{interaction.outcome}</p>
                      <span className="text-[9px] font-bold text-amber-600/40">{new Date(interaction.timestamp).toLocaleString()}</span>
                    </div>
                    <p className="text-xs text-amber-700/80 font-medium italic">"{interaction.notes}"</p>
                    <p className="text-[8px] font-black text-amber-500 uppercase mt-2">— Officer: {interaction.staffName}</p>
                  </div>
                )) : (
                  <p className="text-center py-6 text-amber-700/20 font-black text-[10px] uppercase tracking-widest">No previous interactions archived</p>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {pushLeadTarget && (
        <div className="fixed inset-0 bg-red-950/80 backdrop-blur-xl flex items-center justify-center z-[70] p-4">
          <div className="bg-white rounded-[3rem] shadow-2xl w-full max-w-md overflow-hidden p-10">
            <h3 className="text-2xl font-black text-red-950 tracking-tight uppercase mb-6 text-center">Dispatch Channel</h3>
            <div className="space-y-4 max-h-60 overflow-y-auto pr-2 custom-scrollbar">
              {activeProviders.map(p => (
                <button key={p.id} onClick={() => setSelectedProviderId(p.id)} className={`w-full p-5 rounded-2xl text-left border-2 transition-all ${selectedProviderId === p.id ? 'bg-amber-50 border-amber-500 shadow-lg' : 'bg-white border-amber-50'}`}>
                   <p className="font-black text-red-950">{p.name}</p>
                   <p className="text-[9px] text-amber-600 font-black uppercase">Balance: ₹{p.balance.toLocaleString()}</p>
                </button>
              ))}
              {activeProviders.length === 0 && (
                <p className="text-center text-red-500 font-black text-xs p-4">NO ACTIVE PARTNERS AVAILABLE</p>
              )}
            </div>
            <div className="flex gap-4 mt-8">
              <button onClick={() => setPushLeadTarget(null)} className="flex-1 py-4 text-amber-700 font-black uppercase tracking-widest text-xs">Abort</button>
              <button disabled={!selectedProviderId} onClick={handleConfirmPush} className={`flex-1 py-4 font-black uppercase tracking-widest rounded-2xl text-xs ${selectedProviderId ? 'bg-red-950 text-amber-400' : 'bg-slate-100 text-slate-300 cursor-not-allowed'}`}>Confirm Push</button>
            </div>
          </div>
        </div>
      )}

      {isModalOpen && (
        <div className="fixed inset-0 bg-red-950/80 backdrop-blur-xl flex items-center justify-center z-[60] p-4 animate-in fade-in duration-300">
          <div className="bg-white rounded-[3rem] shadow-2xl w-full max-w-md overflow-hidden animate-in zoom-in duration-300 border border-amber-200">
            <div className="bg-gradient-to-r from-amber-500 to-amber-700 p-12 text-center">
              <h3 className="text-3xl font-black text-red-950 tracking-tight">Lead Induction</h3>
              <p className="text-red-900/60 text-[10px] font-black uppercase tracking-widest mt-2">New Consumer Entry</p>
            </div>
            <form onSubmit={handleCreateSubmit} className="p-10 space-y-6">
              <div className="space-y-2">
                <label className="text-[10px] font-black text-amber-700 uppercase tracking-widest ml-1">Subject Name</label>
                <input required placeholder="Consumer Identity" className="w-full bg-amber-50/30 border border-amber-100 rounded-2xl p-5 font-black text-red-950 outline-none focus:ring-4 ring-amber-100 transition-all placeholder-amber-200" value={newLead.consumerName} onChange={e => setNewLead({...newLead, consumerName: e.target.value})} />
              </div>
              <div className="space-y-2">
                <label className="text-[10px] font-black text-amber-700 uppercase tracking-widest ml-1">Phone Number</label>
                <input required placeholder="Contact Link" className="w-full bg-amber-50/30 border border-amber-100 rounded-2xl p-5 font-black text-red-950 outline-none focus:ring-4 ring-amber-100 transition-all placeholder-amber-200" value={newLead.phone} onChange={e => setNewLead({...newLead, phone: e.target.value})} />
              </div>
              <div className="space-y-2">
                <label className="text-[10px] font-black text-amber-700 uppercase tracking-widest ml-1">Notes</label>
                <textarea placeholder="Operational Context" className="w-full bg-amber-50/30 border border-amber-100 rounded-2xl p-5 font-black text-red-950 outline-none focus:ring-4 ring-amber-100 transition-all h-24 resize-none placeholder-amber-200" value={newLead.notes} onChange={e => setNewLead({...newLead, notes: e.target.value})} />
              </div>
              <div className="flex gap-4 pt-6">
                <button type="button" onClick={() => setIsModalOpen(false)} className="flex-1 py-5 text-amber-700 font-black uppercase tracking-widest hover:bg-amber-50 rounded-2xl transition-all text-xs">Abort</button>
                <button type="submit" className="flex-1 py-5 bg-red-950 text-amber-400 font-black uppercase tracking-widest rounded-2xl shadow-2xl text-xs">Archive Lead</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

function getStatusStyles(status: LeadStatus) {
  switch (status) {
    case LeadStatus.NEW: return 'bg-amber-50 text-amber-600 border-amber-100';
    case LeadStatus.VERIFIED: return 'bg-green-50 text-green-600 border-green-100';
    case LeadStatus.PUSHED: return 'bg-red-950 text-amber-400 border-red-900';
    case LeadStatus.REJECTED: return 'bg-slate-50 text-slate-400 border-slate-100';
    default: return 'bg-amber-50 text-amber-600 border-amber-100';
  }
}

export default LeadsManager;
