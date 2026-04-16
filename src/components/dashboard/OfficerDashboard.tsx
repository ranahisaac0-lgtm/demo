import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { GarbageReport } from '@/types';
import { db, handleFirestoreError, OperationType } from '@/lib/firebase';
import { collection, onSnapshot, query } from 'firebase/firestore';
import { cn } from '@/lib/utils';
import { TrendingUp, Users, Truck, CheckCircle2, Calendar, Download, BarChart3, Clock, AlertCircle, MapPin } from 'lucide-react';
import { Legend, Cell, Pie, PieChart, ResponsiveContainer, Tooltip, Bar, BarChart, XAxis, YAxis, CartesianGrid } from 'recharts';
import { format } from 'date-fns';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';

export function OfficerDashboard() {
  const [reports, setReports] = useState<GarbageReport[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const q = query(collection(db, 'reports'));
    const unsubscribe = onSnapshot(q, (snapshot) => {
      setReports(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })) as GarbageReport[]);
      setLoading(false);
    }, (error) => {
      handleFirestoreError(error, OperationType.LIST, 'reports');
      setLoading(false);
    });

    return () => unsubscribe();
  }, []);

  const statusData = [
    { name: 'Pending', value: reports.filter(r => r.status === 'pending').length, color: '#f59e0b' },
    { name: 'In Progress', value: reports.filter(r => r.status === 'in-progress').length, color: '#2563eb' },
    { name: 'Completed', value: reports.filter(r => r.status === 'completed').length, color: '#10b981' },
  ];

  // Collector Analytics
  const completedReports = reports.filter(r => r.status === 'completed' && r.assignedCollectorName);
  const collectorStatsMap = completedReports.reduce((acc: Record<string, any>, report) => {
    const collectorId = report.assignedCollectorId!;
    const collectorName = report.assignedCollectorName!;
    
    if (!acc[collectorId]) {
      acc[collectorId] = { 
        name: collectorName, 
        totalTime: 0, 
        count: 0, 
        weeklyCount: 0,
        activeTasks: reports.filter(r => r.assignedCollectorId === collectorId && r.status === 'in-progress').length
      };
    }
    
    const duration = (new Date(report.updatedAt).getTime() - new Date(report.createdAt).getTime()) / (1000 * 60 * 60); // in hours
    acc[collectorId].totalTime += duration;
    acc[collectorId].count += 1;
    
    const oneWeekAgo = new Date();
    oneWeekAgo.setDate(oneWeekAgo.getDate() - 7);
    if (new Date(report.updatedAt) > oneWeekAgo) {
      acc[collectorId].weeklyCount += 1;
    }
    
    return acc;
  }, {});

  const collectorPerformanceData = Object.values(collectorStatsMap).map((s: any) => ({
    name: s.name,
    avgHours: parseFloat((s.totalTime / s.count).toFixed(1)),
    weeklyTasks: s.weeklyCount,
    activeTasks: s.activeTasks,
    totalCompleted: s.count
  })).sort((a, b) => b.totalCompleted - a.totalCompleted);

  if (loading) {
    return (
      <div className="flex h-screen items-center justify-center bg-bg-sleek">
        <div className="flex flex-col items-center gap-4">
          <div className="h-12 w-12 animate-spin rounded-full border-4 border-sleek-blue border-t-transparent" />
          <p className="text-sm font-medium text-text-muted">Loading Analytics...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-8 max-w-7xl mx-auto">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-text-main">Performance Analytics</h1>
          <p className="text-sm text-text-muted">Monitor city-wide waste management efficiency and compliance.</p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" className="sleek-card h-10"><Calendar className="mr-2 h-4 w-4" /> Last 30 Days</Button>
          <Button variant="outline" className="sleek-card h-10"><Download className="mr-2 h-4 w-4" /> Export Report</Button>
        </div>
      </div>

      <div className="grid gap-6 sm:grid-cols-4">
        <Card className="sleek-card">
          <CardContent className="p-6">
            <div className="text-2xl font-bold text-text-main">{reports.length}</div>
            <div className="text-xs font-medium text-text-muted uppercase tracking-wider mt-1">Total Reports</div>
          </CardContent>
        </Card>
        <Card className="sleek-card">
          <CardContent className="p-6">
            <div className="text-2xl font-bold text-emerald-600">
              {reports.length > 0 ? ((reports.filter(r => r.status === 'completed').length / reports.length) * 100).toFixed(1) : 0}%
            </div>
            <div className="text-xs font-medium text-text-muted uppercase tracking-wider mt-1">Resolution Rate</div>
          </CardContent>
        </Card>
        <Card className="sleek-card">
          <CardContent className="p-6">
            <div className="text-2xl font-bold text-blue-600">
              {completedReports.length > 0 
                ? (completedReports.reduce((acc, r) => acc + (new Date(r.updatedAt).getTime() - new Date(r.createdAt).getTime()), 0) / (completedReports.length * 1000 * 60 * 60)).toFixed(1)
                : '0'}h
            </div>
            <div className="text-xs font-medium text-text-muted uppercase tracking-wider mt-1">Avg. Response Time</div>
          </CardContent>
        </Card>
        <Card className="sleek-card">
          <CardContent className="p-6">
            <div className="text-2xl font-bold text-text-main">1.2t</div>
            <div className="text-xs font-medium text-text-muted uppercase tracking-wider mt-1">Waste Collected</div>
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-8 lg:grid-cols-2">
        <Card className="sleek-card">
          <CardHeader className="border-b border-border-sleek">
            <CardTitle className="text-base font-bold">Report Status Distribution</CardTitle>
          </CardHeader>
          <CardContent className="pt-6">
            <div className="h-[300px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={statusData}
                    cx="50%"
                    cy="50%"
                    innerRadius={60}
                    outerRadius={80}
                    paddingAngle={5}
                    dataKey="value"
                  >
                    {statusData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip 
                    contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 12px rgba(0,0,0,0.1)' }}
                  />
                  <Legend verticalAlign="bottom" height={36}/>
                </PieChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>

        <Card className="sleek-card">
          <CardHeader className="border-b border-border-sleek">
            <CardTitle className="text-base font-bold">Avg. Completion Time by Collector (Hours)</CardTitle>
          </CardHeader>
          <CardContent className="pt-6">
            <div className="h-[300px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={collectorPerformanceData} layout="vertical">
                  <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="#f1f5f9" />
                  <XAxis type="number" axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: '#64748b' }} />
                  <YAxis dataKey="name" type="category" axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: '#64748b' }} width={100} />
                  <Tooltip 
                    cursor={{ fill: '#f8fafc' }}
                    contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 12px rgba(0,0,0,0.1)' }}
                  />
                  <Bar dataKey="avgHours" fill="#2563eb" radius={[0, 4, 4, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-8 lg:grid-cols-3">
        <div className="lg:col-span-2">
          <div className="sleek-panel">
            <div className="sleek-panel-header">
              <h3 className="font-bold text-text-main">Recent Activity Log</h3>
              <Button variant="ghost" size="sm" className="text-sleek-blue font-bold">View Full Log</Button>
            </div>
            {/* Desktop Table */}
            <div className="hidden md:block overflow-x-auto">
              <table className="w-full sleek-table">
                <thead>
                  <tr>
                    <th>Event</th>
                    <th>Location</th>
                    <th>Officer / Collector</th>
                    <th>Time</th>
                  </tr>
                </thead>
                <tbody>
                  {reports.slice(0, 5).map((report) => (
                    <tr key={report.id} className="hover:bg-slate-50 transition-colors">
                      <td>
                        <div className="flex items-center gap-2">
                          <div className={cn(
                            "w-2 h-2 rounded-full",
                            report.status === 'completed' ? "bg-emerald-500" : "bg-amber-500"
                          )} />
                          <span className="font-medium text-text-main">
                            {report.status === 'completed' ? 'Collection Finalized' : 'New Report Filed'}
                          </span>
                        </div>
                      </td>
                      <td className="text-text-muted text-sm">{report.location.address || 'Unknown'}</td>
                      <td className="text-sm text-text-main font-medium">{report.assignedCollectorName || 'Unassigned'}</td>
                      <td className="text-text-muted text-sm">{format(new Date(report.createdAt), 'h:mm a')}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            {/* Mobile List */}
            <div className="md:hidden divide-y divide-border-sleek">
              {reports.slice(0, 5).map((report) => (
                <div key={report.id} className="p-4 space-y-2">
                  <div className="flex items-center gap-2">
                    <div className={cn(
                      "w-2 h-2 rounded-full",
                      report.status === 'completed' ? "bg-emerald-500" : "bg-amber-500"
                    )} />
                    <span className="font-bold text-sm text-text-main">
                      {report.status === 'completed' ? 'Collection Finalized' : 'New Report Filed'}
                    </span>
                  </div>
                  <p className="text-xs text-text-muted truncate">{report.location.address || 'Unknown'}</p>
                  <div className="flex justify-between items-center text-[10px] font-bold uppercase tracking-wider">
                    <span className="text-text-main">{report.assignedCollectorName || 'Unassigned'}</span>
                    <span className="text-text-muted">{format(new Date(report.createdAt), 'h:mm a')}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        <Card className="sleek-card">
          <CardHeader className="border-b border-border-sleek">
            <CardTitle className="text-base font-bold">Collector Efficiency & Workload</CardTitle>
          </CardHeader>
          <CardContent className="pt-6">
            <div className="space-y-6">
              {collectorPerformanceData.length === 0 ? (
                <div className="text-center py-10 text-text-muted italic">No performance data available yet.</div>
              ) : (
                collectorPerformanceData.map((collector) => (
                  <div key={collector.name} className="space-y-2 p-4 bg-slate-50 rounded-xl border border-slate-100">
                    <div className="flex justify-between items-center">
                      <span className="text-sm font-bold text-text-main">{collector.name}</span>
                      <div className="flex gap-2">
                        <Badge variant="outline" className="bg-blue-50 text-blue-700 border-blue-100 text-[10px]">
                          {collector.activeTasks} Active
                        </Badge>
                        <Badge variant="outline" className="bg-emerald-50 text-emerald-700 border-emerald-100 text-[10px]">
                          {collector.totalCompleted} Total
                        </Badge>
                      </div>
                    </div>
                    <div className="w-full bg-slate-200 h-2 rounded-full overflow-hidden">
                      <div 
                        className="bg-emerald-500 h-full rounded-full transition-all duration-500" 
                        style={{ width: `${Math.min((collector.weeklyTasks / 20) * 100, 100)}%` }}
                      />
                    </div>
                    <div className="flex justify-between text-[10px] text-text-muted uppercase tracking-wider font-bold">
                      <span>Avg Speed: {collector.avgHours}h / task</span>
                      <span>Weekly: {collector.weeklyTasks} / 20</span>
                    </div>
                  </div>
                ))
              )}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
