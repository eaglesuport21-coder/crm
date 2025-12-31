
import React from 'react';

export enum Role {
  ADMIN = 'ADMIN',
  MIS = 'MIS',
  QA = 'QA',
  TC = 'TC',
  SERVICE_PROVIDER = 'SERVICE_PROVIDER'
}

export enum LeadStatus {
  NEW = 'NEW',
  VERIFIED = 'VERIFIED',
  REJECTED = 'REJECTED',
  PUSHED = 'PUSHED',
  ASSIGNED = 'ASSIGNED'
}

export enum InteractionType {
  LEAD_CALL = 'LEAD_CALL',
  PROVIDER_CALL = 'PROVIDER_CALL',
  SYSTEM_NOTE = 'SYSTEM_NOTE'
}

export interface Interaction {
  id: string;
  type: InteractionType;
  targetId: string; // Lead ID or Provider ID
  targetName: string;
  staffId: string;
  staffName: string;
  outcome: string;
  notes: string;
  timestamp: string;
  duration?: number; // in seconds
}

export interface User {
  id: string;
  name: string;
  username: string;
  password?: string;
  role: Role;
  isApproved: boolean; // Managed by ADMIN
  createdAt: string;
}

export interface ServiceProvider {
  id: string;
  name: string;
  balance: number;
  status: 'ACTIVE' | 'SUSPENDED';
  contact: string;
  category: string;
}

export interface Recharge {
  id: string;
  providerId: string;
  amount: number;
  byUserId: string;
  timestamp: string;
}

export interface Lead {
  id: string;
  consumerName: string;
  phone: string;
  email: string;
  status: LeadStatus;
  assignedTo?: string;
  assignedAt?: string;
  verifiedBy?: string; // ID of staff member who verified the lead
  verifiedAt?: string;
  pushedBy?: string;
  pushedAt?: string;
  pushedTo?: string; // Links to ServiceProvider.id
  notes: string;
  createdAt: string;
}

export interface StatCardProps {
  title: string;
  value: string | number;
  icon: React.ReactNode;
  color: string;
  trend?: string;
}
