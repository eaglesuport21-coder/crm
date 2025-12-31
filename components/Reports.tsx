
import React from 'react';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, BarChart, Bar, Cell, PieChart, Pie } from 'recharts';
import { Lead, User, Role, LeadStatus } from '../types';

interface ReportsProps {
  leads: Lead[];
  users: User[];
  currentUser: User;
}

const Reports: React.FC<ReportsProps> = ({ leads, users, currentUser }) => {
  const isFullAccess = currentUser.role === Role.ADMIN || currentUser.role === Role.MIS;
  const isQA = currentUser.role === Role.QA;
  const isTC = currentUser.role === Role.TC;

  // Mocked trend data for global heartbeat
  const globalTrendData = [
    { day: 'Mon', leads: 12, conversions: 5 },
    { day: 'Tue', leads: 18, conversions: 8 },
    { day: 'Wed', leads: 15, conversions: 12 },
    { day: 'Thu', leads: 22, conversions: 14 },
    { day: 'Fri', leads: 30, conversions: 20 },
    { day: 'Sat', leads: 10, conversions: 4 },
    { day: 'Sun', leads: 5, conversions: 2 },
  ];

  // TC performance metrics (Management View)
  const tcMatrixData = users
    .filter(u => u.role === Role.TC)
    .map(tc => ({
      name: tc.name,
      verified: leads.filter(l => l.verifiedBy === tc.id && l.status === LeadStatus.VERIFIED).length,
      pushed: leads.filter(l => l.status === LeadStatus.PUSHED && l.assignedTo === tc.id).length,
    }));

  // Individual contributor metrics
  const personalStats = {
    verified: leads.filter(l => l.verifiedBy === currentUser.id && l.status === LeadStatus.VERIFIED).length,
    pushed: leads.filter(l => l.status === LeadStatus.PUSHED && (l.assignedTo === currentUser.id || l.pushedBy === currentUser.id)).length,
    totalAssigned: leads.filter(l => l.assignedTo === currentUser.id).length,
    rejected: leads.filter(l => l.status === LeadStatus.REJECTED && l.assignedTo === currentUser.id).length,
  };

  const getRoleLabel = () => {
    if (isFullAccess) return { label: 'Imperial Clearance', color: 'text-amber-500 bg-amber-500/10' };
    if (isQA) return { label: 'Audit Clearance', color: 'text-red-500 bg-red-500/10' };
    return { label: 'Operational Clearance', color: 'text-rose-500 bg-rose-500/10' };
  };

  const roleMeta = getRoleLabel();

  return (
    <div className="space-y-10">
      {/* HEADER SECTION WITH ACCESS LEVEL */}
      <div className="bg-white p-8 rounded-[2.5rem] shadow-xl shadow-amber-900/5 border border-amber-100 flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h2 className="text-3xl font-black text-red-950 tracking-tight">Intelligence Node</h2>
          <p className="text-[10px] text-amber-600 font-black uppercase tracking-[0.3em] mt-1">Real-time analytic stream</p>
        </div>
        <div className={`px-6 py-3 rounded-2xl border border-current font-black text-[10px] uppercase tracking-[0.2em] ${roleMeta.color} flex items-center gap-3`}>
          <span className="w-2 h-2 rounded-full bg-current animate-pulse"></span>
          {roleMeta.label}
        </div>
      </div>

      {/* GLOBAL TREND - ACCESSIBLE TO ALL */}
      <div className="bg-white p-10 rounded-[3rem] shadow-xl shadow-amber-900/5 border border-amber-100">
        <div className="flex justify-between items-center mb-10">
          <div>
            <h3 className="text-xl font-black text-red-950 tracking-tight uppercase">System Conversion Velocity</h3>
            <p className="text-[10px] text-amber-700/40 font-black uppercase tracking-widest mt-1">Aggregated Operational Heartbeat</p>
          </div>
          <div className="flex gap-2">
            <div className="flex items-center gap-2 px-3 py-1.5 bg-red-50 rounded-lg text-[9px] font-black text-red-800 uppercase tracking-widest border border-red-100">
              <span className="w-2 h-2 rounded-full bg-red-800"></span> Total Leads
            </div>
            <div className="flex items-center gap-2 px-3 py-1.5 bg-amber-50 rounded-lg text-[9px] font-black text-amber-800 uppercase tracking-widest border border-amber-100">
              <span className="w-2 h-2 rounded-full bg-amber-500"></span> Verified Output
            </div>
          </div>
        </div>
        <div className="h-80">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={globalTrendData}>
              <defs>
                <linearGradient id="gradRed" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#991b1b" stopOpacity={0.1}/>
                  <stop offset="95%" stopColor="#991b1b" stopOpacity={0}/>
                </linearGradient>
                <linearGradient id="gradGold" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#d97706" stopOpacity={0.2}/>
                  <stop offset="95%" stopColor="#d97706" stopOpacity={0}/>
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#fff1f2" />
              <XAxis dataKey="day" axisLine={false} tickLine={false} tick={{fontSize: 10, fontWeight: 900, fill: '#92400e'}} />
              <YAxis axisLine={false} tickLine={false} tick={{fontSize: 10, fontWeight: 900, fill: '#92400e'}} />
              <Tooltip 
                contentStyle={{ borderRadius: '24px', border: 'none', boxShadow: '0 40px 60px rgba(0,0,0,0.1)', fontWeight: 'bold' }}
              />
              <Area type="monotone" dataKey="leads" stroke="#991b1b" strokeWidth={4} fillOpacity={1} fill="url(#gradRed)" />
              <Area type="monotone" dataKey="conversions" stroke="#d97706" strokeWidth={4} fillOpacity={1} fill="url(#gradGold)" />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-10">
        {/* ROLE SPECIFIC LEFT PANEL */}
        {isFullAccess ? (
          <div className="bg-white p-10 rounded-[3rem] shadow-xl shadow-amber-900/5 border border-amber-100">
            <h3 className="text-xl font-black text-red-950 tracking-tight uppercase mb-8">TC Efficiency Matrix</h3>
            <div className="h-72">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={tcMatrixData}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#fff7ed" />
                  <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{fontSize: 9, fontWeight: 900, fill: '#92400e'}} />
                  <YAxis axisLine={false} tickLine={false} tick={{fontSize: 9, fontWeight: 900, fill: '#92400e'}} />
                  <Tooltip 
                    cursor={{fill: '#fff7ed'}}
                    contentStyle={{ borderRadius: '20px', border: 'none', fontWeight: 'bold' }}
                  />
                  <Bar dataKey="verified" fill="#d97706" radius={[10, 10, 0, 0]} />
                  <Bar dataKey="pushed" fill="#450a0a" radius={[10, 10, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
            <div className="flex justify-center gap-6 mt-6">
              <div className="flex items-center gap-2 text-[9px] font-black text-amber-600 uppercase tracking-widest">
                <div className="w-3 h-3 bg-amber-600 rounded"></div> Verified
              </div>
              <div className="flex items-center gap-2 text-[9px] font-black text-red-950 uppercase tracking-widest">
                <div className="w-3 h-3 bg-red-950 rounded"></div> Pushed
              </div>
            </div>
          </div>
        ) : (
          <div className="bg-white p-10 rounded-[3rem] shadow-xl shadow-amber-900/5 border border-amber-100 flex flex-col items-center text-center">
            <div className="w-20 h-20 bg-amber-50 rounded-[1.5rem] flex items-center justify-center mb-6">
               <svg className="w-10 h-10 text-amber-500" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"></path></svg>
            </div>
            <h3 className="text-2xl font-black text-red-950 tracking-tight mb-2">Personal Dynamics</h3>
            <p className="text-[10px] text-amber-700/40 font-black uppercase tracking-widest mb-10">Private Node Metrics</p>
            
            <div className="grid grid-cols-2 gap-4 w-full">
               <div className="p-6 bg-amber-50 rounded-[2rem] border border-amber-100 transition-all hover:scale-105">
                  <p className="text-[10px] font-black text-amber-600 uppercase tracking-widest mb-1">Total Verified</p>
                  <p className="text-3xl font-black text-red-950 tracking-tighter">{personalStats.verified}</p>
               </div>
               <div className="p-6 bg-red-50 rounded-[2rem] border border-red-100 transition-all hover:scale-105">
                  <p className="text-[10px] font-black text-red-600 uppercase tracking-widest mb-1">Dispatched</p>
                  <p className="text-3xl font-black text-red-950 tracking-tighter">{personalStats.pushed}</p>
               </div>
               <div className="p-6 bg-slate-50 rounded-[2rem] border border-slate-100 transition-all hover:scale-105">
                  <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest mb-1">Queue Health</p>
                  <p className="text-3xl font-black text-red-950 tracking-tighter">{personalStats.totalAssigned}</p>
               </div>
               <div className="p-6 bg-rose-50 rounded-[2rem] border border-rose-100 transition-all hover:scale-105">
                  <p className="text-[10px] font-black text-rose-600 uppercase tracking-widest mb-1">Rejection %</p>
                  <p className="text-3xl font-black text-red-950 tracking-tighter">
                    {personalStats.totalAssigned > 0 ? ((personalStats.rejected / personalStats.totalAssigned) * 100).toFixed(0) : 0}%
                  </p>
               </div>
            </div>
          </div>
        )}

        {/* ROLE SPECIFIC RIGHT PANEL */}
        <div className="bg-[#1c0202] p-10 rounded-[3rem] shadow-2xl flex flex-col justify-center border border-amber-500/10 relative overflow-hidden">
          <div className="absolute top-0 right-0 w-32 h-32 bg-amber-500/5 blur-3xl rounded-full"></div>
          
          <h3 className="text-xl font-black text-amber-400 tracking-tight uppercase mb-2">Node Benchmarks</h3>
          <p className="text-amber-100/20 text-[10px] font-black uppercase tracking-widest mb-10">Systemic Latency & Saturation</p>
          
          <div className="space-y-8">
            {/* Lead Processing: All roles need some context of system load */}
            <ProgressBar 
              label="Pipeline Saturation" 
              value={Math.min(100, (leads.filter(l => l.status === LeadStatus.NEW).length / 20) * 100)} 
              color="amber"
            />

            {/* Quality Audits: Specific to Admin/QA/MIS */}
            {(isFullAccess || isQA) && (
              <ProgressBar 
                label="Quality Audit Queue" 
                value={leads.length > 0 ? (leads.filter(l => l.status === LeadStatus.VERIFIED).length / leads.length) * 100 : 0} 
                color="red"
              />
            )}

            {/* Partner Dispatch: Only Admin/MIS */}
            {isFullAccess && (
              <ProgressBar 
                label="Partner Dispatch Velocity" 
                value={leads.length > 0 ? (leads.filter(l => l.status === LeadStatus.PUSHED).length / leads.length) * 100 : 0} 
                color="gold"
              />
            )}

            {/* Operational Output: Only for TC */}
            {isTC && (
              <ProgressBar 
                label="Daily Personal Quota" 
                value={Math.min(100, (personalStats.verified / 10) * 100)} 
                color="rose"
              />
            )}
          </div>

          <div className="mt-12 pt-8 border-t border-white/5">
             <div className="flex justify-between items-center text-[9px] font-black text-amber-500/30 uppercase tracking-[0.3em]">
                <span>Telemetry Status: Active</span>
                <span>Node: FC_REP_{currentUser.role}</span>
             </div>
          </div>
        </div>
      </div>
    </div>
  );
};

const ProgressBar: React.FC<{ label: string; value: number; color?: 'amber' | 'red' | 'gold' | 'rose' }> = ({ label, value, color = 'amber' }) => {
  const getGradient = () => {
    switch(color) {
      case 'red': return 'from-red-800 to-red-500';
      case 'gold': return 'from-amber-600 to-amber-300';
      case 'rose': return 'from-rose-800 to-rose-400';
      default: return 'from-amber-800 to-amber-600';
    }
  };

  return (
    <div>
      <div className="flex justify-between mb-3">
        <span className="text-[10px] font-black text-amber-100/60 uppercase tracking-widest">{label}</span>
        <span className="text-[10px] font-black text-amber-400 uppercase tracking-widest">{value.toFixed(0)}%</span>
      </div>
      <div className="w-full bg-white/5 rounded-full h-3 p-1 border border-white/5">
        <div 
          className={`h-full rounded-full transition-all duration-1000 bg-gradient-to-r ${getGradient()} shadow-[0_0_15px_rgba(245,158,11,0.2)]`}
          style={{ width: `${Math.max(2, value)}%` }}
        ></div>
      </div>
    </div>
  );
};

export default Reports;
