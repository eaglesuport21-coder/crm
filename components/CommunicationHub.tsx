
import React, { useState } from 'react';
import { Interaction, InteractionType, Lead, ServiceProvider, User, Role } from '../types';

interface CommunicationHubProps {
  interactions: Interaction[];
  leads: Lead[];
  providers: ServiceProvider[];
  currentUser: User;
  onLogInteraction: (interaction: Partial<Interaction>) => void;
}

const CommunicationHub: React.FC<CommunicationHubProps> = ({
  interactions, leads, providers, currentUser, onLogInteraction
}) => {
  const [isLogModalOpen, setIsLogModalOpen] = useState(false);
  const [filterType, setFilterType] = useState<'ALL' | InteractionType>('ALL');
  const [newLog, setNewLog] = useState({
    type: InteractionType.LEAD_CALL,
    targetId: '',
    outcome: '',
    notes: '',
    duration: 0
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    let targetName = '';

    if (newLog.type === InteractionType.LEAD_CALL) {
      targetName = leads.find(l => l.id === newLog.targetId)?.consumerName || 'Unknown Lead';
    } else if (newLog.type === InteractionType.PROVIDER_CALL) {
      targetName = providers.find(p => p.id === newLog.targetId)?.name || 'Unknown Provider';
    } else {
      // System Note targets
      if (newLog.targetId === 'SYSTEM_GENERAL') {
        targetName = 'General System';
      } else {
        const lead = leads.find(l => l.id === newLog.targetId);
        const provider = providers.find(p => p.id === newLog.targetId);
        targetName = lead ? `Lead: ${lead.consumerName}` : (provider ? `Partner: ${provider.name}` : 'Unknown Target');
      }
    }

    onLogInteraction({
      ...newLog,
      targetName,
      staffId: currentUser.id,
      staffName: currentUser.name,
      timestamp: new Date().toISOString()
    });
    setIsLogModalOpen(false);
    setNewLog({ type: InteractionType.LEAD_CALL, targetId: '', outcome: '', notes: '', duration: 0 });
  };

  const filteredInteractions = filterType === 'ALL' 
    ? interactions 
    : interactions.filter(i => i.type === filterType);

  const getInteractionIcon = (type: InteractionType) => {
    switch(type) {
      case InteractionType.LEAD_CALL: return '👤';
      case InteractionType.PROVIDER_CALL: return '🏢';
      case InteractionType.SYSTEM_NOTE: return '⚙️';
      default: return '💬';
    }
  };

  const getInteractionColor = (type: InteractionType) => {
    switch(type) {
      case InteractionType.LEAD_CALL: return 'bg-amber-50 text-amber-600 border-amber-100';
      case InteractionType.PROVIDER_CALL: return 'bg-red-50 text-red-600 border-red-100';
      case InteractionType.SYSTEM_NOTE: return 'bg-slate-50 text-slate-600 border-slate-200';
      default: return 'bg-white text-gray-400 border-gray-100';
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 bg-white p-8 rounded-[2.5rem] shadow-xl shadow-amber-900/5 border border-amber-100">
        <div>
          <h2 className="text-2xl font-black text-red-950 tracking-tight">Communications Log</h2>
          <p className="text-xs text-amber-600 font-bold uppercase tracking-[0.3em] mt-2">Call Registry & System Insights</p>
        </div>
        <button 
          onClick={() => setIsLogModalOpen(true)}
          className="bg-red-950 text-amber-400 px-8 py-3.5 rounded-2xl font-black text-xs uppercase tracking-widest hover:bg-red-800 transition-all shadow-xl shadow-red-900/20"
        >
          + Log New Interaction
        </button>
      </div>

      <div className="flex gap-3 overflow-x-auto pb-2 scrollbar-hide">
        {(['ALL', InteractionType.LEAD_CALL, InteractionType.PROVIDER_CALL, InteractionType.SYSTEM_NOTE] as const).map((type) => (
          <button
            key={type}
            onClick={() => setFilterType(type)}
            className={`px-6 py-3 rounded-xl text-[10px] font-black uppercase tracking-widest whitespace-nowrap transition-all border ${
              filterType === type 
                ? 'bg-amber-500 text-red-950 border-amber-600 shadow-lg' 
                : 'bg-white text-amber-700 border-amber-100 hover:bg-amber-50'
            }`}
          >
            {type === 'ALL' ? 'Everything' : type.replace('_', ' ')}
          </button>
        ))}
      </div>

      <div className="space-y-4">
        {filteredInteractions.length > 0 ? filteredInteractions.slice().reverse().map((interaction) => (
          <div key={interaction.id} className="bg-white p-8 rounded-[2.5rem] border border-amber-50 shadow-lg group hover:border-amber-200 transition-all">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-4">
              <div className="flex items-center gap-4">
                <div className={`w-12 h-12 rounded-2xl flex items-center justify-center text-xl shadow-sm border ${getInteractionColor(interaction.type)}`}>
                  {getInteractionIcon(interaction.type)}
                </div>
                <div>
                  <h4 className="font-black text-red-950 tracking-tight">{interaction.targetName}</h4>
                  <p className="text-[10px] font-black text-amber-600 uppercase tracking-widest">
                    {interaction.type.replace('_', ' ')} • {interaction.outcome}
                  </p>
                </div>
              </div>
              <div className="text-right">
                <p className="text-[10px] font-black text-red-950 uppercase tracking-widest">{interaction.staffName}</p>
                <p className="text-[10px] font-bold text-amber-700/40 uppercase tracking-widest">{new Date(interaction.timestamp).toLocaleString()}</p>
              </div>
            </div>
            <div className="bg-amber-50/30 p-6 rounded-2xl border border-amber-100 text-sm text-red-950/80 leading-relaxed font-medium">
              "{interaction.notes}"
            </div>
          </div>
        )) : (
          <div className="bg-white p-20 rounded-[3rem] text-center border border-dashed border-amber-200">
             <p className="text-amber-700/30 font-black uppercase tracking-[0.5em]">No Communication Records Found</p>
          </div>
        )}
      </div>

      {isLogModalOpen && (
        <div className="fixed inset-0 bg-red-950/80 backdrop-blur-xl flex items-center justify-center z-[70] p-4">
          <div className="bg-white rounded-[3rem] shadow-2xl w-full max-w-md overflow-hidden animate-in zoom-in duration-300 border border-amber-200">
            <div className="bg-gradient-to-r from-red-800 to-red-950 p-10 text-center">
              <h3 className="text-2xl font-black text-amber-400 tracking-tight uppercase">Registry Entry</h3>
              <p className="text-white/40 text-[10px] font-black uppercase tracking-widest mt-2">Secure Interaction Archive</p>
            </div>
            <form onSubmit={handleSubmit} className="p-10 space-y-6">
              <div className="space-y-2">
                <label className="text-[10px] font-black text-amber-700 uppercase tracking-widest ml-1">Entry Modality</label>
                <div className="grid grid-cols-3 gap-2">
                  <button 
                    type="button"
                    onClick={() => setNewLog({...newLog, type: InteractionType.LEAD_CALL, targetId: ''})}
                    className={`py-3 rounded-xl text-[9px] font-black uppercase transition-all border ${newLog.type === InteractionType.LEAD_CALL ? 'bg-amber-500 text-red-950 border-amber-600 shadow-md' : 'bg-amber-50 text-amber-700 border-amber-100'}`}
                  >
                    Lead
                  </button>
                  <button 
                    type="button"
                    onClick={() => setNewLog({...newLog, type: InteractionType.PROVIDER_CALL, targetId: ''})}
                    className={`py-3 rounded-xl text-[9px] font-black uppercase transition-all border ${newLog.type === InteractionType.PROVIDER_CALL ? 'bg-amber-500 text-red-950 border-amber-600 shadow-md' : 'bg-amber-50 text-amber-700 border-amber-100'}`}
                  >
                    Partner
                  </button>
                  <button 
                    type="button"
                    onClick={() => setNewLog({...newLog, type: InteractionType.SYSTEM_NOTE, targetId: ''})}
                    className={`py-3 rounded-xl text-[9px] font-black uppercase transition-all border ${newLog.type === InteractionType.SYSTEM_NOTE ? 'bg-amber-500 text-red-950 border-amber-600 shadow-md' : 'bg-amber-50 text-amber-700 border-amber-100'}`}
                  >
                    Note
                  </button>
                </div>
              </div>

              <div className="space-y-2">
                <label className="text-[10px] font-black text-amber-700 uppercase tracking-widest ml-1">Focus Subject</label>
                <select 
                  required
                  className="w-full bg-amber-50/30 border border-amber-100 rounded-2xl p-5 font-black text-red-950 outline-none focus:ring-4 ring-amber-100 transition-all appearance-none"
                  value={newLog.targetId}
                  onChange={e => setNewLog({...newLog, targetId: e.target.value})}
                >
                  <option value="" disabled>Select Target Subject...</option>
                  {newLog.type === InteractionType.LEAD_CALL && (
                    leads.map(l => <option key={l.id} value={l.id}>{l.consumerName} ({l.phone})</option>)
                  )}
                  {newLog.type === InteractionType.PROVIDER_CALL && (
                    providers.map(p => <option key={p.id} value={p.id}>{p.name}</option>)
                  )}
                  {newLog.type === InteractionType.SYSTEM_NOTE && (
                    <>
                      <optgroup label="Core System">
                        <option value="SYSTEM_GENERAL">General System Entry</option>
                      </optgroup>
                      <optgroup label="Consumer Subjects">
                        {leads.map(l => <option key={l.id} value={l.id}>{l.consumerName}</option>)}
                      </optgroup>
                      <optgroup label="Partner Nodes">
                        {providers.map(p => <option key={p.id} value={p.id}>{p.name}</option>)}
                      </optgroup>
                    </>
                  )}
                </select>
              </div>

              <div className="space-y-2">
                <label className="text-[10px] font-black text-amber-700 uppercase tracking-widest ml-1">Strategic Outcome</label>
                <input 
                  required
                  placeholder="e.g. Critical Follow-up, Security Audit, Verified"
                  className="w-full bg-amber-50/30 border border-amber-100 rounded-2xl p-5 font-black text-red-950 outline-none focus:ring-4 ring-amber-100 transition-all placeholder-amber-200"
                  value={newLog.outcome}
                  onChange={e => setNewLog({...newLog, outcome: e.target.value})}
                />
              </div>

              <div className="space-y-2">
                <label className="text-[10px] font-black text-amber-700 uppercase tracking-widest ml-1">Dossier Notes</label>
                <textarea 
                  required
                  placeholder="Detailed observations for the system archive..."
                  className="w-full bg-amber-50/30 border border-amber-100 rounded-2xl p-5 font-black text-red-950 outline-none focus:ring-4 ring-amber-100 transition-all h-28 resize-none placeholder-amber-200"
                  value={newLog.notes}
                  onChange={e => setNewLog({...newLog, notes: e.target.value})}
                />
              </div>

              <div className="flex gap-4 pt-6">
                <button 
                  type="button" 
                  onClick={() => setIsLogModalOpen(false)}
                  className="flex-1 py-5 text-amber-700 font-black uppercase tracking-widest hover:bg-amber-50 rounded-2xl transition-all text-xs"
                >
                  Discard
                </button>
                <button 
                  type="submit"
                  className="flex-1 py-5 bg-red-950 text-amber-400 font-black uppercase tracking-widest rounded-2xl shadow-2xl shadow-red-900/20 transition-all hover:scale-[1.02] active:scale-95 text-xs"
                >
                  Archive Entry
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default CommunicationHub;
