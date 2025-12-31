
import React, { useState } from 'react';
import { User, Role } from '../types';

interface UserManagerProps {
  users: User[];
  currentUser: User;
  onAddUser: (user: Partial<User>) => void;
  onUpdateUser: (user: User) => void;
  onDeleteUser: (id: string) => void;
}

interface ConfirmState {
  isOpen: boolean;
  user?: User;
  newRole?: Role;
  type: 'ROLE_CHANGE' | 'DELETE' | 'APPROVAL' | 'VALIDATION_ERROR';
  message?: string;
}

const ROLE_LEVELS: Record<Role, number> = {
  [Role.ADMIN]: 4,
  [Role.MIS]: 3,
  [Role.QA]: 2,
  [Role.TC]: 1,
  [Role.SERVICE_PROVIDER]: 0
};

const UserManager: React.FC<UserManagerProps> = ({ users, currentUser, onAddUser, onUpdateUser, onDeleteUser }) => {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [confirmState, setConfirmState] = useState<ConfirmState>({ isOpen: false, type: 'ROLE_CHANGE' });
  const [formData, setFormData] = useState({
    name: '',
    username: '',
    password: '',
    role: Role.TC
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onAddUser({
      ...formData,
      createdAt: new Date().toISOString()
    });
    setFormData({ name: '', username: '', password: '', role: Role.TC });
    setIsModalOpen(false);
  };

  const handleRoleChangeIntent = (user: User, newRole: Role) => {
    if (user.role === newRole) return;
    
    // Security Check: Users cannot elevate themselves or others to a level higher than their own
    if (ROLE_LEVELS[newRole] > ROLE_LEVELS[currentUser.role]) {
      setConfirmState({
        isOpen: true,
        type: 'VALIDATION_ERROR',
        message: `Security Breach: Your current clearance level (${currentUser.role}) is insufficient to authorize a promotion to ${newRole}.`
      });
      return;
    }

    setConfirmState({ isOpen: true, user, newRole, type: 'ROLE_CHANGE' });
  };

  const handleApprovalIntent = (user: User) => {
    setConfirmState({ isOpen: true, user, type: 'APPROVAL' });
  };

  const handleConfirmAction = () => {
    if (confirmState.type === 'ROLE_CHANGE' && confirmState.user && confirmState.newRole) {
      onUpdateUser({ ...confirmState.user, role: confirmState.newRole });
    } else if (confirmState.type === 'APPROVAL' && confirmState.user) {
      onUpdateUser({ ...confirmState.user, isApproved: true });
    } else if (confirmState.type === 'DELETE' && confirmState.user) {
      onDeleteUser(confirmState.user.id);
    }
    setConfirmState({ isOpen: false, type: 'ROLE_CHANGE' });
  };

  const pendingUsers = users.filter(u => !u.isApproved);
  const approvedUsers = users.filter(u => u.isApproved);

  const getModalTitle = () => {
    switch (confirmState.type) {
      case 'APPROVAL': return 'Authorize Identity?';
      case 'DELETE': return 'Revoke Access?';
      case 'ROLE_CHANGE': return 'Update Clearances?';
      case 'VALIDATION_ERROR': return 'Access Denied';
      default: return 'System Confirmation';
    }
  };

  const getModalIcon = () => {
    if (confirmState.type === 'VALIDATION_ERROR' || confirmState.type === 'DELETE') {
      return (
        <div className="w-20 h-20 bg-red-50 text-red-600 rounded-[2rem] flex items-center justify-center mx-auto mb-8">
          <svg className="w-10 h-10" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"></path>
          </svg>
        </div>
      );
    }
    return (
      <div className="w-20 h-20 bg-amber-50 text-amber-600 rounded-[2rem] flex items-center justify-center mx-auto mb-8">
        <svg className="w-10 h-10" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z"></path>
        </svg>
      </div>
    );
  };

  return (
    <div className="space-y-10">
      <div className="flex items-center justify-between bg-white p-8 rounded-[2.5rem] shadow-xl shadow-amber-900/5 border border-amber-100">
        <div>
          <h2 className="text-2xl font-black text-red-950 tracking-tight">Personnel Network</h2>
          <p className="text-xs text-amber-600 font-bold uppercase tracking-[0.3em] mt-2">Managing Command Clearances</p>
        </div>
        <button 
          onClick={() => setIsModalOpen(true)}
          className="bg-red-950 text-amber-400 px-8 py-3.5 rounded-2xl font-black text-xs uppercase tracking-widest hover:bg-red-800 transition-all shadow-xl shadow-red-900/20"
        >
          Recruit Staff
        </button>
      </div>

      {pendingUsers.length > 0 && currentUser.role === Role.ADMIN && (
        <div className="space-y-6">
          <div className="flex items-center gap-4">
             <h3 className="text-[10px] font-black text-amber-600 uppercase tracking-[0.4em]">Pending Security Clearances</h3>
             <span className="bg-amber-100 text-amber-600 px-3 py-1 rounded-full text-[10px] font-black animate-pulse">{pendingUsers.length} Action Required</span>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {pendingUsers.map(user => (
              <div key={user.id} className="bg-amber-50/50 p-8 rounded-[3rem] border-2 border-dashed border-amber-200 relative group transition-all hover:bg-white hover:border-amber-400">
                <div className="flex items-center gap-4 mb-6">
                   <div className="w-12 h-12 bg-amber-200 rounded-xl flex items-center justify-center font-black text-amber-700 text-xl">{user.name[0]}</div>
                   <div>
                     <p className="font-black text-red-950">{user.name}</p>
                     <p className="text-[10px] text-amber-600 font-black uppercase tracking-widest">Target Role: {user.role}</p>
                   </div>
                </div>
                <button 
                  onClick={() => handleApprovalIntent(user)}
                  className="w-full bg-amber-500 text-red-950 font-black py-4 rounded-2xl text-[10px] uppercase tracking-widest shadow-xl shadow-amber-500/10 hover:bg-amber-600 transition-all"
                >
                  Authorize Identity
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      <div className="space-y-6">
        <h3 className="text-[10px] font-black text-amber-700/40 uppercase tracking-[0.4em]">Active Personnel Registry</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {approvedUsers.map(user => (
            <div key={user.id} className="bg-white p-8 rounded-[3rem] border border-amber-50 shadow-lg relative group transition-all hover:border-amber-200">
              <div className="flex items-start justify-between mb-6">
                <div className="w-16 h-16 bg-amber-50 rounded-2xl flex items-center justify-center text-amber-600 font-black text-2xl group-hover:bg-amber-500 group-hover:text-red-950 transition-colors">
                  {user.name[0]}
                </div>
                <select 
                  value={user.role}
                  onChange={(e) => handleRoleChangeIntent(user, e.target.value as Role)}
                  className={`text-[10px] uppercase tracking-widest font-black px-4 py-2 rounded-xl border border-amber-100 appearance-none cursor-pointer hover:ring-4 ring-amber-100 transition-all text-center ${getRoleColor(user.role)}`}
                >
                  <option value={Role.TC}>TC</option>
                  <option value={Role.QA}>QA</option>
                  <option value={Role.MIS}>MIS</option>
                  <option value={Role.ADMIN}>ADMIN</option>
                </select>
              </div>
              <h3 className="font-black text-red-950 text-xl tracking-tight mb-1">
                {user.name} {user.id === currentUser.id && <span className="text-[10px] bg-red-950 text-amber-400 px-2 py-0.5 rounded ml-2 uppercase">You</span>}
              </h3>
              <p className="text-amber-600 font-bold text-xs mb-6">@{user.username}</p>
              <div className="text-[10px] text-amber-700/40 font-black uppercase tracking-widest border-t border-amber-50 pt-6 flex justify-between">
                <span>Inducted {new Date(user.createdAt).toLocaleDateString()}</span>
                <span className="text-green-600">✓ VERIFIED</span>
              </div>
              {user.username !== 'Firstadmin' && (
                <button 
                  onClick={() => setConfirmState({ isOpen: true, user, type: 'DELETE' })}
                  className="absolute top-6 right-6 text-amber-200 hover:text-red-500 opacity-0 group-hover:opacity-100 transition-opacity"
                >
                   <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"></path></svg>
                </button>
              )}
            </div>
          ))}
        </div>
      </div>

      {confirmState.isOpen && (
        <div className="fixed inset-0 bg-red-950/80 backdrop-blur-xl flex items-center justify-center z-[70] p-4">
          <div className="bg-white rounded-[3rem] shadow-[0_50px_100px_rgba(0,0,0,0.5)] w-full max-w-sm overflow-hidden p-12 text-center border border-amber-200">
            {getModalIcon()}
            <h3 className="text-3xl font-black text-red-950 mb-3 tracking-tight">
              {getModalTitle()}
            </h3>
            <p className="text-amber-700/60 text-sm font-bold leading-relaxed mb-10">
              {confirmState.type === 'APPROVAL' ? (
                <>Authorize <strong>{confirmState.user?.name}</strong> to access the First Call operational network?</>
              ) : confirmState.type === 'DELETE' ? (
                <>Revoking <strong>{confirmState.user?.name}</strong>'s systemic identity is permanent.</>
              ) : confirmState.type === 'VALIDATION_ERROR' ? (
                <>{confirmState.message}</>
              ) : (
                <>
                  You are reassigning <strong>{confirmState.user?.name}</strong> from 
                  <span className="text-red-900 mx-1 uppercase">{confirmState.user?.role}</span> 
                  to 
                  <span className="text-amber-600 mx-1 uppercase">{confirmState.newRole}</span>.
                  Continue with this protocol change?
                </>
              )}
            </p>
            <div className="flex gap-4">
              <button 
                onClick={() => setConfirmState({ isOpen: false, type: 'ROLE_CHANGE' })} 
                className="flex-1 py-5 text-amber-700 font-black uppercase tracking-widest hover:bg-amber-50 rounded-2xl transition-all text-[10px]"
              >
                {confirmState.type === 'VALIDATION_ERROR' ? 'Dismiss' : 'Abort'}
              </button>
              {confirmState.type !== 'VALIDATION_ERROR' && (
                <button 
                  onClick={handleConfirmAction} 
                  className={`flex-1 py-5 ${confirmState.type === 'DELETE' ? 'bg-red-600' : 'bg-red-950'} text-white font-black uppercase tracking-widest rounded-2xl shadow-xl text-[10px] transition-all transform hover:scale-105`}
                >
                  Confirm
                </button>
              )}
            </div>
          </div>
        </div>
      )}

      {isModalOpen && (
        <div className="fixed inset-0 bg-red-950/80 backdrop-blur-xl flex items-center justify-center z-[60] p-4">
          <div className="bg-white rounded-[3rem] shadow-2xl w-full max-w-md overflow-hidden animate-in zoom-in duration-300 border border-amber-200">
            <div className="bg-gradient-to-r from-amber-500 to-amber-700 p-12 text-center">
              <h3 className="text-3xl font-black text-red-950 tracking-tight">Staff Induction</h3>
              <p className="text-red-900/60 text-[10px] font-black uppercase tracking-widest mt-2">New Personnel Record</p>
            </div>
            <form onSubmit={handleSubmit} className="p-10 space-y-6">
              <div className="space-y-2">
                <label className="text-[10px] font-black text-amber-700 uppercase tracking-widest ml-1">Imperial Name</label>
                <input required placeholder="Subject Identity" className="w-full bg-amber-50/30 border border-amber-100 rounded-2xl p-5 font-black text-red-950 outline-none focus:ring-4 ring-amber-100 transition-all placeholder-amber-200" value={formData.name} onChange={e => setFormData({...formData, name: e.target.value})} />
              </div>
              <div className="space-y-2">
                <label className="text-[10px] font-black text-amber-700 uppercase tracking-widest ml-1">Staff Username</label>
                <input required placeholder="Node Handle" className="w-full bg-amber-50/30 border border-amber-100 rounded-2xl p-5 font-black text-red-950 outline-none focus:ring-4 ring-amber-100 transition-all placeholder-amber-200" value={formData.username} onChange={e => setFormData({...formData, username: e.target.value})} />
              </div>
              <div className="space-y-2">
                <label className="text-[10px] font-black text-amber-700 uppercase tracking-widest ml-1">Division</label>
                <select className="w-full bg-amber-50/30 border border-amber-100 rounded-2xl p-5 font-black text-red-950 outline-none focus:ring-4 ring-amber-100 transition-all appearance-none" value={formData.role} onChange={e => setFormData({...formData, role: e.target.value as Role})}>
                  <option value={Role.TC}>Tele-caller (TC)</option>
                  <option value={Role.QA}>Quality Assurance (QA)</option>
                  <option value={Role.MIS}>MIS Manager</option>
                  <option value={Role.ADMIN}>Administrator</option>
                </select>
              </div>
              <div className="flex gap-4 pt-6">
                <button type="button" onClick={() => setIsModalOpen(false)} className="flex-1 py-5 text-amber-700 font-black uppercase tracking-widest hover:bg-amber-50 rounded-2xl transition-all text-xs">Abort</button>
                <button type="submit" className="flex-1 py-5 bg-red-950 text-amber-400 font-black uppercase tracking-widest rounded-2xl shadow-2xl text-xs">Induct Staff</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

function getRoleColor(role: Role) {
  switch (role) {
    case Role.ADMIN: return 'bg-amber-50 text-amber-600';
    case Role.MIS: return 'bg-orange-50 text-orange-600';
    case Role.QA: return 'bg-red-50 text-red-600';
    case Role.TC: return 'bg-rose-50 text-rose-600';
    default: return 'bg-amber-50 text-amber-600';
  }
}

export default UserManager;
