/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export type UserRole = 'resident' | 'collector' | 'admin' | 'officer';

export type ReportStatus = 'pending' | 'in-progress' | 'completed';

export interface UserProfile {
  uid: string;
  email: string;
  displayName: string;
  role: UserRole;
  createdAt: string;
  emailVerified?: boolean;
}

export interface ReportHistoryItem {
  status: ReportStatus;
  updatedAt: string;
  updatedBy: string;
  updatedByName: string;
  notes?: string;
}

export interface GarbageReport {
  id: string;
  reporterId: string;
  reporterName: string;
  location: {
    lat: number;
    lng: number;
    address?: string;
  };
  description: string;
  imageUrl?: string;
  status: ReportStatus;
  assignedCollectorId?: string;
  assignedCollectorName?: string;
  createdAt: string;
  updatedAt: string;
  notes?: string;
  history?: ReportHistoryItem[];
}

export interface TaskAssignment {
  reportId: string;
  collectorId: string;
  assignedBy: string;
  assignedAt: string;
}
