import React, { useState, useEffect } from 'react';
import { useAuth } from '@/components/auth/AuthContext';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Plus, MapPin, Clock, CheckCircle2, AlertCircle, Calendar } from 'lucide-react';
import { GarbageReport } from '@/types';
import { format } from 'date-fns';
import { cn } from '@/lib/utils';
import { db, handleFirestoreError, OperationType } from '@/lib/firebase';
import { collection, query, where, onSnapshot, orderBy } from 'firebase/firestore';

import { ReportDialog } from './ReportDialog';

export function ResidentDashboard() {
  const { user } = useAuth();
  const [reports, setReports] = useState<GarbageReport[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) return;

    const q = query(
      collection(db, 'reports'),
      where('reporterId', '==', user.uid),
      orderBy('createdAt', 'desc')
    );

    const unsubscribe = onSnapshot(q, (snapshot) => {
      const reportsData = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      })) as GarbageReport[];
      setReports(reportsData);
      setLoading(false);
    }, (error) => {
      handleFirestoreError(error, OperationType.LIST, 'reports');
      setLoading(false);
    });

    return () => unsubscribe();
  }, [user]);

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'pending':
        return <Badge variant="outline" className="bg-yellow-50 text-yellow-700 border-yellow-200"><Clock className="mr-1 h-3 w-3" /> Pending</Badge>;
      case 'in-progress':
        return <Badge variant="outline" className="bg-blue-50 text-blue-700 border-blue-200"><AlertCircle className="mr-1 h-3 w-3" /> In Progress</Badge>;
      case 'completed':
        return <Badge variant="outline" className="bg-green-50 text-green-700 border-green-200"><CheckCircle2 className="mr-1 h-3 w-3" /> Completed</Badge>;
      default:
        return <Badge>{status}</Badge>;
    }
  };

  return (
    <div className="space-y-8 max-w-5xl mx-auto">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-text-main">My Dashboard</h1>
          <p className="text-sm text-text-muted">Track your reports and view collection status in real-time.</p>
        </div>
        <div className="w-full sm:w-auto">
          <ReportDialog />
        </div>
      </div>

      <div className="grid gap-6 sm:grid-cols-3">
        <Card className="sleek-card">
          <CardContent className="p-6">
            <div className="text-2xl font-bold text-text-main">{reports.length}</div>
            <div className="text-xs font-medium text-text-muted uppercase tracking-wider mt-1">Total Reports</div>
          </CardContent>
        </Card>
        <Card className="sleek-card">
          <CardContent className="p-6">
            <div className="text-2xl font-bold text-amber-600">{reports.filter(r => r.status === 'pending').length}</div>
            <div className="text-xs font-medium text-text-muted uppercase tracking-wider mt-1">Pending Pickup</div>
          </CardContent>
        </Card>
        <Card className="sleek-card">
          <CardContent className="p-6">
            <div className="text-2xl font-bold text-emerald-600">{reports.filter(r => r.status === 'completed').length}</div>
            <div className="text-xs font-medium text-text-muted uppercase tracking-wider mt-1">Resolved</div>
          </CardContent>
        </Card>
      </div>

      <div className="sleek-panel">
        <div className="sleek-panel-header">
          <h3 className="font-bold text-text-main">Recent Reports</h3>
          <Button variant="ghost" size="sm" className="text-sleek-blue font-bold">View History</Button>
        </div>
        <div className="divide-y divide-border-sleek">
          {reports.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-16 text-center">
              <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-slate-50 text-slate-300">
                <MapPin size={32} />
              </div>
              <h3 className="text-lg font-bold text-text-main">No reports yet</h3>
              <p className="mb-6 text-sm text-text-muted max-w-xs">You haven't reported any garbage issues yet. Start by reporting a new pickup.</p>
            </div>
          ) : (
            reports.map((report) => (
              <div key={report.id} className="p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4 hover:bg-slate-50/50 transition-colors">
                <div className="space-y-1">
                  <div className="flex items-center gap-3">
                    <span className="font-bold text-text-main">{report.description}</span>
                    <span className={cn(
                      "status-pill",
                      report.status === 'pending' ? "status-pending" : 
                      report.status === 'in-progress' ? "status-in-progress" : "status-completed"
                    )}>
                      {report.status === 'pending' && <Clock className="h-3 w-3" />}
                      {report.status === 'in-progress' && <AlertCircle className="h-3 w-3" />}
                      {report.status === 'completed' && <CheckCircle2 className="h-3 w-3" />}
                      {report.status}
                    </span>
                  </div>
                  <div className="flex items-center gap-4 text-xs text-text-muted font-medium">
                    <span className="flex items-center gap-1"><MapPin size={12} /> {report.location.address || 'Location provided'}</span>
                    <span className="flex items-center gap-1"><Calendar size={12} /> {format(new Date(report.createdAt), 'MMM d, yyyy')}</span>
                  </div>
                </div>
                <Button variant="outline" size="sm" className="sleek-card h-9 px-4 font-bold text-xs">View Details</Button>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
