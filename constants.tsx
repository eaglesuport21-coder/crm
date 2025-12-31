
import { Role, User, Lead, LeadStatus, ServiceProvider, Recharge, Interaction, InteractionType } from './types';

export const INITIAL_USERS: User[] = [
  {
    id: '1',
    name: 'Master Admin',
    username: 'Firstadmin',
    password: '123456',
    role: Role.ADMIN,
    isApproved: true,
    createdAt: new Date().toISOString()
  },
  {
    id: '2',
    name: 'MIS Operations',
    username: 'mis_user',
    password: 'password',
    role: Role.MIS,
    isApproved: true,
    createdAt: new Date().toISOString()
  },
  {
    id: '3',
    name: 'TC Agent 1',
    username: 'tc_john',
    password: 'password',
    role: Role.TC,
    isApproved: true,
    createdAt: new Date().toISOString()
  }
];

export const INITIAL_PROVIDERS: ServiceProvider[] = [
  { id: 'p1', name: 'Azure FinTech', balance: 4500.00, status: 'ACTIVE', contact: 'finance@azure.com', category: 'Lending' },
  { id: 'p2', name: 'CloudPay India', balance: 1200.50, status: 'ACTIVE', contact: 'ops@cloudpay.in', category: 'Utility' },
  { id: 'p3', name: 'SecureShield Insurance', balance: 0.00, status: 'SUSPENDED', contact: 'admin@secureshield.com', category: 'Insurance' }
];

export const INITIAL_RECHARGES: Recharge[] = [
  { id: 'r1', providerId: 'p1', amount: 5000, byUserId: '1', timestamp: new Date().toISOString() }
];

export const INITIAL_LEADS: Lead[] = [
  {
    id: 'l1',
    consumerName: 'Alice Smith',
    phone: '9876543210',
    email: 'alice@example.com',
    status: LeadStatus.NEW,
    notes: 'Needs call back for Azure Gold plan',
    createdAt: new Date().toISOString()
  },
  {
    id: 'l2',
    consumerName: 'Bob Brown',
    phone: '8765432109',
    email: 'bob@example.com',
    status: LeadStatus.VERIFIED,
    assignedTo: '3',
    verifiedBy: '1',
    notes: 'Verified interested in home loans',
    createdAt: new Date().toISOString()
  }
];

export const INITIAL_INTERACTIONS: Interaction[] = [
  {
    id: 'i1',
    type: InteractionType.LEAD_CALL,
    targetId: 'l1',
    targetName: 'Alice Smith',
    staffId: '3',
    staffName: 'TC Agent 1',
    outcome: 'Follow-up Scheduled',
    notes: 'Consumer requested a call back after 6 PM.',
    timestamp: new Date(Date.now() - 3600000).toISOString()
  },
  {
    id: 'i2',
    type: InteractionType.PROVIDER_CALL,
    targetId: 'p1',
    targetName: 'Azure FinTech',
    staffId: '2',
    staffName: 'MIS Operations',
    outcome: 'Recharge Pending',
    notes: 'Discussed wallet balance; they will initiate ₹10,000 transfer by tomorrow.',
    timestamp: new Date(Date.now() - 7200000).toISOString()
  }
];
