
import React, { useState, useEffect } from 'react';
import { Role, User, Lead, LeadStatus, ServiceProvider, Recharge, Interaction, InteractionType } from './types';
import { INITIAL_USERS, INITIAL_LEADS, INITIAL_PROVIDERS, INITIAL_RECHARGES, INITIAL_INTERACTIONS } from './constants';
import Sidebar from './components/Sidebar';
import Dashboard from './components/Dashboard';
import LeadsManager from './components/LeadsManager';
import UserManager from './components/UserManager';
import Reports from './components/Reports';
import ProviderManager from './components/ProviderManager';
import CommunicationHub from './components/CommunicationHub';

const App: React.FC = () => {
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [activeView, setActiveView] = useState('dashboard');
  const [selectedPortal, setSelectedPortal] = useState<Role | null>(null);
  const [users, setUsers] = useState<User[]>(INITIAL_USERS);
  const [leads, setLeads] = useState<Lead[]>(INITIAL_LEADS);
  const [providers, setProviders] = useState<ServiceProvider[]>(INITIAL_PROVIDERS);
  const [recharges, setRecharges] = useState<Recharge[]>(INITIAL_RECHARGES);
  const [interactions, setInteractions] = useState<Interaction[]>(INITIAL_INTERACTIONS);
  const [loginData, setLoginData] = useState({ username: '', password: '' });
  const [error, setError] = useState('');

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    const user = users.find(u => 
      u.username === loginData.username && 
      u.password === loginData.password && 
      u.role === selectedPortal
    );
    
    if (user) {
      if (!user.isApproved) {
        setError(`Access Denied: Pending Security Clearance for ${user.name}`);
        return;
      }
      setCurrentUser(user);
      setError('');
    } else {
      setError(`Invalid credentials for ${selectedPortal} access`);
    }
  };

  const handleLogout = () => {
    setCurrentUser(null);
    setSelectedPortal(null);
    setLoginData({ username: '', password: '' });
    setActiveView('dashboard');
  };

  const handleCreateLead = (leadData: Partial<Lead>) => {
    const newLead: Lead = {
      ...leadData as Lead,
      id: `l${Date.now()}`,
      createdAt: new Date().toISOString(),
      status: LeadStatus.NEW
    };
    setLeads([...leads, newLead]);
  };

  const handleUpdateLead = (updatedLead: Lead) => {
    setLeads(leads.map(l => l.id === updatedLead.id ? updatedLead : l));
  };

  const handleDeleteLead = (id: string) => {
    setLeads(leads.filter(l => l.id !== id));
  };

  const handleBulkAssign = (leadIds: string[], userId: string) => {
    const timestamp = new Date().toISOString();
    setLeads(leads.map(l => 
      leadIds.includes(l.id) 
        ? { ...l, assignedTo: userId, assignedAt: timestamp, status: LeadStatus.ASSIGNED } 
        : l
    ));
    
    leadIds.forEach(id => {
      const lead = leads.find(l => l.id === id);
      if (lead) {
        handleLogInteraction({
          type: InteractionType.SYSTEM_NOTE,
          targetId: id,
          targetName: lead.consumerName,
          staffId: currentUser?.id || 'SYSTEM',
          staffName: currentUser?.name || 'System',
          outcome: 'Bulk Assigned',
          notes: `Lead assigned to ${users.find(u => u.id === userId)?.name || userId}`,
          timestamp
        });
      }
    });
  };

  const handleUpdateProvider = (updated: ServiceProvider) => {
    setProviders(providers.map(p => p.id === updated.id ? updated : p));
  };

  const handleDeleteProvider = (id: string) => {
    setProviders(providers.filter(p => p.id !== id));
  };

  const handleRecharge = (recharge: Recharge) => {
    setRecharges([...recharges, recharge]);
    setProviders(providers.map(p => 
      p.id === recharge.providerId 
        ? { ...p, balance: p.balance + recharge.amount } 
        : p
    ));
  };

  const handleLogInteraction = (interactionData: Partial<Interaction>) => {
    const newInteraction: Interaction = {
      ...interactionData as Interaction,
      id: `i${Date.now()}`
    };
    setInteractions(prev => [...prev, newInteraction]);
  };

  const handleAddUser = (userData: Partial<User>) => {
    const newUser: User = {
      ...userData as User,
      id: `u${Date.now()}`,
      isApproved: currentUser?.role === Role.ADMIN // Admins can auto-approve
    };
    setUsers([...users, newUser]);
  };

  const handleUpdateUser = (updatedUser: User) => {
    setUsers(users.map(u => u.id === updatedUser.id ? updatedUser : u));
    if (currentUser && updatedUser.id === currentUser.id) {
      setCurrentUser(updatedUser);
    }
  };

  const handleDeleteUser = (id: string) => {
    setUsers(users.filter(u => u.id !== id));
  };

  if (!currentUser) {
    return (
      <div className="min-h-screen bg-[#450a0a] flex flex-col items-center justify-center p-6 font-sans relative overflow-hidden">
        <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-amber-500/10 blur-[120px] rounded-full"></div>
        <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] bg-amber-500/10 blur-[120px] rounded-full"></div>

        <div className="mb-12 text-center animate-in fade-in slide-in-from-top-4 duration-1000 z-10">
          <div className="w-24 h-24 bg-gradient-to-br from-amber-300 via-amber-500 to-amber-700 rounded-[2.5rem] flex items-center justify-center text-red-950 font-black text-4xl shadow-[0_0_50px_rgba(245,158,11,0.3)] mx-auto mb-6 border-4 border-amber-200/50">FC</div>
          <h1 className="text-5xl font-black text-amber-400 tracking-tighter drop-shadow-md uppercase">First Call</h1>
          <p className="text-amber-200/40 font-bold text-xs uppercase tracking-[0.5em] mt-3">Elite CRM Command Center</p>
        </div>

        {!selectedPortal ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 w-full max-w-6xl animate-in fade-in zoom-in duration-500 z-10">
            <PortalCard role={Role.ADMIN} title="Global Admin" desc="Full System Authority" color="from-amber-400 via-amber-500 to-amber-600" onClick={() => setSelectedPortal(Role.ADMIN)} />
            <PortalCard role={Role.MIS} title="Finance Hub" desc="Recharge & Analytics" color="from-orange-400 via-orange-500 to-orange-600" onClick={() => setSelectedPortal(Role.MIS)} />
            <PortalCard role={Role.QA} title="Quality Gate" desc="Audit & Verification" color="from-red-400 via-red-500 to-red-600" onClick={() => setSelectedPortal(Role.QA)} />
            <PortalCard role={Role.TC} title="Lead Portal" desc="Strategic Outreach" color="from-rose-400 via-rose-500 to-rose-600" onClick={() => setSelectedPortal(Role.TC)} />
          </div>
        ) : (
          <div className="bg-[#1c0202] w-full max-w-md p-10 rounded-[3rem] shadow-[0_40px_100px_rgba(0,0,0,0.8)] relative overflow-hidden animate-in fade-in slide-in-from-bottom-4 duration-300 border border-amber-500/20">
            <div className={`absolute top-0 left-0 w-full h-2 bg-gradient-to-r ${getRoleGradient(selectedPortal)}`}></div>
            <button onClick={() => { setSelectedPortal(null); setError(''); }} className="absolute top-8 left-8 text-amber-500/50 hover:text-amber-400 transition-colors flex items-center gap-2 text-xs font-bold uppercase tracking-widest"><svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M15 19l-7-7 7-7"></path></svg>Exit</button>
            <div className="text-center mt-6"><h2 className={`text-3xl font-black tracking-tight ${getRoleTextColor(selectedPortal)}`}>{selectedPortal} ACCESS</h2><p className="text-amber-200/30 font-bold text-[10px] uppercase tracking-widest mt-2">Gold-Plated Security Layer</p></div>
            <form onSubmit={handleLogin} className="space-y-6 mt-12">
              <div className="space-y-3"><label className="text-[10px] font-black text-amber-500/50 uppercase tracking-widest ml-1">Imperial Identity</label><input autoFocus type="text" className="w-full p-5 bg-white/5 border border-white/10 rounded-2xl outline-none focus:ring-4 focus:ring-amber-500/20 transition-all font-semibold text-white placeholder-white/20" value={loginData.username} onChange={e => setLoginData({...loginData, username: e.target.value})} placeholder="Staff ID" required /></div>
              <div className="space-y-3"><label className="text-[10px] font-black text-amber-500/50 uppercase tracking-widest ml-1">Secure Vault Key</label><input type="password" className="w-full p-5 bg-white/5 border border-white/10 rounded-2xl outline-none focus:ring-4 focus:ring-amber-500/20 transition-all font-semibold text-white placeholder-white/20" value={loginData.password} onChange={e => setLoginData({...loginData, password: e.target.value})} placeholder="••••••••" required /></div>
              {error && <p className="text-red-400 text-xs font-bold text-center bg-red-950/50 py-4 rounded-2xl border border-red-500/30">{error}</p>}
              <button type="submit" className="w-full bg-gradient-to-r from-amber-500 to-amber-700 hover:from-amber-400 hover:to-amber-600 text-red-950 font-black py-5 rounded-2xl shadow-2xl shadow-amber-900/20 transition-all transform hover:scale-[1.02] active:scale-98 uppercase tracking-[0.2em] text-sm">Authenticate Access</button>
            </form>
            <div className="mt-12 pt-8 border-t border-white/5 text-center text-[10px] text-amber-500/20 font-bold uppercase tracking-[0.3em]">First Call Node Protocol v4.0.2</div>
          </div>
        )}
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#fdfcfb]">
      <Sidebar currentRole={currentUser.role} activeView={activeView} setActiveView={setActiveView} onLogout={handleLogout} />
      <main className="ml-64 p-10">
        <header className="flex justify-between items-center mb-10">
          <div><h1 className="text-4xl font-black text-red-950 tracking-tight">{activeView.toUpperCase()}</h1><p className="text-amber-600 font-bold text-xs uppercase tracking-[0.3em] mt-1">First Call Operational Node</p></div>
          <div className="flex items-center gap-4 bg-white p-3 pr-6 rounded-[2rem] border border-amber-100 shadow-xl shadow-amber-900/5">
            <div className={`w-12 h-12 rounded-2xl bg-gradient-to-br ${getRoleGradient(currentUser.role)} flex items-center justify-center font-black text-white text-xl shadow-lg border-2 border-white/20`}>{currentUser.name[0]}</div>
            <div className="flex flex-col"><p className="text-sm font-black text-red-950 leading-none">{currentUser.name}</p><span className={`text-[10px] font-black uppercase tracking-widest mt-1 ${getRoleTextColor(currentUser.role)}`}>{currentUser.role}</span></div>
          </div>
        </header>
        <div className="animate-in fade-in slide-in-from-bottom-4 duration-700">
          {activeView === 'dashboard' && <Dashboard leads={leads} users={users} providers={providers} />}
          {activeView === 'leads' && (
            <LeadsManager 
              leads={leads} 
              users={users} 
              providers={providers}
              currentUser={currentUser} 
              interactions={interactions}
              onUpdateLead={handleUpdateLead}
              onDeleteLead={handleDeleteLead}
              onCreateLead={handleCreateLead}
              onBulkAssign={handleBulkAssign}
              onLogInteraction={handleLogInteraction}
            />
          )}
          {activeView === 'providers' && <ProviderManager providers={providers} recharges={recharges} currentUser={currentUser} onUpdateProvider={handleUpdateProvider} onDeleteProvider={handleDeleteProvider} onRecharge={handleRecharge} />}
          {activeView === 'users' && <UserManager users={users} currentUser={currentUser} onAddUser={handleAddUser} onUpdateUser={handleUpdateUser} onDeleteUser={handleDeleteUser} />}
          {activeView === 'reports' && <Reports leads={leads} users={users} currentUser={currentUser} />}
          {activeView === 'communications' && (
            <CommunicationHub 
              interactions={interactions} 
              leads={leads} 
              providers={providers} 
              currentUser={currentUser} 
              onLogInteraction={handleLogInteraction} 
            />
          )}
        </div>
      </main>
    </div>
  );
};

const PortalCard: React.FC<{ role: Role, title: string, desc: string, color: string, onClick: () => void }> = ({ role, title, desc, color, onClick }) => (
  <button onClick={onClick} className="group relative bg-white/5 hover:bg-white/10 border border-white/10 p-10 rounded-[3rem] text-left transition-all duration-500 hover:scale-[1.05] hover:shadow-[0_40px_80px_rgba(0,0,0,0.6)] overflow-hidden">
    <div className={`absolute top-0 right-0 w-40 h-40 bg-gradient-to-br ${color} opacity-10 blur-3xl group-hover:opacity-30 transition-opacity`}></div>
    <div className={`w-16 h-16 rounded-[1.2rem] bg-gradient-to-br ${color} flex items-center justify-center text-red-950 font-black text-2xl mb-8 shadow-2xl border border-white/20`}>{role[0]}</div>
    <h3 className="text-2xl font-black text-amber-400 mb-3 tracking-tight group-hover:text-amber-200 transition-colors">{title}</h3>
    <p className="text-amber-100/40 text-sm font-medium leading-relaxed group-hover:text-amber-100/60 transition-colors">{desc}</p>
    <div className="mt-10 flex items-center gap-3 text-[10px] font-black text-amber-500/20 uppercase tracking-widest group-hover:text-amber-50 transition-colors">Initiate Launch<svg className="w-4 h-4 group-hover:translate-x-2 transition-transform" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="4" d="M9 5l7 7-7 7"></path></svg></div>
  </button>
);

function getRoleGradient(role: Role) {
  switch (role) {
    case Role.ADMIN: return 'from-amber-400 via-amber-500 to-amber-600';
    case Role.MIS: return 'from-orange-400 via-orange-500 to-orange-600';
    case Role.QA: return 'from-red-400 via-red-500 to-red-600';
    case Role.TC: return 'from-rose-400 via-rose-500 to-rose-600';
    default: return 'from-amber-400 to-amber-600';
  }
}

function getRoleTextColor(role: Role) {
  switch (role) {
    case Role.ADMIN: return 'text-amber-600';
    case Role.MIS: return 'text-orange-600';
    case Role.QA: return 'text-red-600';
    case Role.TC: return 'text-rose-600';
    default: return 'text-amber-600';
  }
}

export default App;
