import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Search, Filter, UserPlus, MoreHorizontal, UserCheck } from 'lucide-react';
import { GarbageReport, UserProfile } from '@/types';
import { format } from 'date-fns';
import { db, handleFirestoreError, OperationType } from '@/lib/firebase';
import { collection, onSnapshot, query, orderBy, doc, updateDoc } from 'firebase/firestore';
import { toast } from 'sonner';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { cn } from '@/lib/utils';

export function AdminDashboard() {
  const [reports, setReports] = useState<GarbageReport[]>([]);
  const [users, setUsers] = useState<UserProfile[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');

  useEffect(() => {
    const reportsQ = query(collection(db, 'reports'), orderBy('createdAt', 'desc'));
    const unsubscribeReports = onSnapshot(reportsQ, (snapshot) => {
      setReports(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })) as GarbageReport[]);
    }, (error) => handleFirestoreError(error, OperationType.LIST, 'reports'));

    const usersQ = query(collection(db, 'users'), orderBy('createdAt', 'desc'));
    const unsubscribeUsers = onSnapshot(usersQ, (snapshot) => {
      setUsers(snapshot.docs.map(doc => ({ ...doc.data() })) as UserProfile[]);
      setLoading(false);
    }, (error) => handleFirestoreError(error, OperationType.LIST, 'users'));

    return () => {
      unsubscribeReports();
      unsubscribeUsers();
    };
  }, []);

  const collectors = users.filter(u => u.role === 'collector');

  const assignCollector = async (reportId: string, collectorId: string) => {
    const collector = collectors.find(c => c.uid === collectorId);
    if (!collector) return;

    const report = reports.find(r => r.id === reportId);
    if (!report) return;

    try {
      const reportRef = doc(db, 'reports', reportId);
      const now = new Date().toISOString();
      const historyItem = {
        status: 'in-progress' as const,
        updatedAt: now,
        updatedBy: 'admin', // In a real app, this would be the admin's UID
        updatedByName: 'System Admin',
        notes: `Assigned to ${collector.displayName}`
      };

      await updateDoc(reportRef, {
        assignedCollectorId: collector.uid,
        assignedCollectorName: collector.displayName,
        status: 'in-progress',
        updatedAt: now,
        history: [...(report.history || []), historyItem]
      });
      toast.success(`Assigned to ${collector.displayName}`);
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, `reports/${reportId}`);
    }
  };

  return (
    <div className="space-y-8 max-w-7xl mx-auto">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-text-main">Administration Console</h1>
          <p className="text-sm text-text-muted">Manage system operations, user roles, and task assignments.</p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" className="sleek-card h-10"><UserPlus className="mr-2 h-4 w-4" /> Add Collector</Button>
          <Button className="bg-sleek-blue hover:bg-blue-700 h-10 font-bold rounded-xl shadow-lg shadow-blue-200">Export Data</Button>
        </div>
      </div>

      <Tabs defaultValue="reports" className="space-y-6">
        <TabsList className="bg-slate-100 p-1 rounded-xl">
          <TabsTrigger value="reports" className="rounded-lg font-bold px-6 data-[state=active]:bg-white data-[state=active]:shadow-sm">Garbage Reports</TabsTrigger>
          <TabsTrigger value="collectors" className="rounded-lg font-bold px-6 data-[state=active]:bg-white data-[state=active]:shadow-sm">Collectors</TabsTrigger>
          <TabsTrigger value="users" className="rounded-lg font-bold px-6 data-[state=active]:bg-white data-[state=active]:shadow-sm">Residents</TabsTrigger>
        </TabsList>

        <TabsContent value="reports" className="space-y-6">
          <div className="flex items-center gap-4">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-text-muted" />
              <Input 
                placeholder="Search reports by location or description..." 
                className="pl-10 h-11 bg-white border-border-sleek rounded-xl focus:ring-sleek-blue" 
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>
            <Button variant="outline" size="icon" className="sleek-card h-11 w-11"><Filter className="h-4 w-4" /></Button>
          </div>

          <div className="sleek-panel">
            {/* Desktop Table */}
            <div className="hidden md:block overflow-x-auto">
              <table className="sleek-table">
                <thead>
                  <tr>
                    <th>Description</th>
                    <th>Reporter</th>
                    <th>Status</th>
                    <th>Assigned To</th>
                    <th>Date</th>
                    <th className="text-right">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {reports.length === 0 ? (
                    <tr>
                      <td colSpan={6} className="h-32 text-center text-text-muted italic">
                        No reports found in the system.
                      </td>
                    </tr>
                  ) : (
                    reports.filter(r => 
                      r.description.toLowerCase().includes(searchTerm.toLowerCase()) || 
                      r.location.address?.toLowerCase().includes(searchTerm.toLowerCase())
                    ).map((report) => (
                      <tr key={report.id} className="hover:bg-slate-50/50 transition-colors">
                        <td className="font-bold text-text-main">{report.description}</td>
                        <td className="text-sm text-text-muted">{report.reporterName}</td>
                        <td>
                          <span className={cn(
                            "status-pill",
                            report.status === 'pending' ? "status-pending" : 
                            report.status === 'in-progress' ? "status-in-progress" : "status-completed"
                          )}>
                            {report.status}
                          </span>
                        </td>
                        <td>
                          {report.status === 'completed' ? (
                            <div className="flex items-center gap-2 text-sm font-bold text-text-main">
                              <UserCheck className="h-4 w-4 text-emerald-500" />
                              {report.assignedCollectorName}
                            </div>
                          ) : (
                            <Select 
                              value={report.assignedCollectorId || ""} 
                              onValueChange={(value) => assignCollector(report.id, value)}
                            >
                              <SelectTrigger className="w-[220px] h-11 bg-white border-border-sleek rounded-lg text-xs font-bold">
                                <SelectValue placeholder="Assign Collector" />
                              </SelectTrigger>
                              <SelectContent>
                                {collectors.map((c) => {
                                  const activeTasks = reports.filter(r => r.assignedCollectorId === c.uid && r.status === 'in-progress').length;
                                  const completedTasks = reports.filter(r => r.assignedCollectorId === c.uid && r.status === 'completed');
                                  const lastCompleted = completedTasks.length > 0 
                                    ? format(new Date(Math.max(...completedTasks.map(t => new Date(t.updatedAt || t.createdAt).getTime()))), 'h:mm a')
                                    : 'None';

                                  return (
                                    <SelectItem key={c.uid} value={c.uid} className="text-xs font-bold py-2">
                                      <div className="flex flex-col gap-0.5">
                                        <span className="text-text-main">{c.displayName}</span>
                                        <span className="text-[10px] text-text-muted font-medium flex items-center gap-1">
                                          <span className={cn(
                                            "w-1.5 h-1.5 rounded-full", 
                                            activeTasks === 0 ? "bg-emerald-500" : 
                                            activeTasks < 3 ? "bg-blue-500" : "bg-amber-500"
                                          )} />
                                          {activeTasks} active • Last: {lastCompleted}
                                        </span>
                                      </div>
                                    </SelectItem>
                                  );
                                })}
                              </SelectContent>
                            </Select>
                          )}
                        </td>
                        <td className="text-sm text-text-muted">{format(new Date(report.createdAt), 'MMM d, yyyy')}</td>
                        <td className="text-right">
                          <DropdownMenu>
                            <DropdownMenuTrigger asChild>
                              <Button variant="ghost" size="icon" className="h-8 w-8 text-text-muted hover:text-text-main">
                                <MoreHorizontal className="h-4 w-4" />
                              </Button>
                            </DropdownMenuTrigger>
                            <DropdownMenuContent align="end" className="w-48">
                              <DropdownMenuLabel>Report Actions</DropdownMenuLabel>
                              <DropdownMenuSeparator />
                              <DropdownMenuItem className="text-xs font-bold">View Details</DropdownMenuItem>
                              <DropdownMenuItem className="text-xs font-bold">View History ({report.history?.length || 0})</DropdownMenuItem>
                              <DropdownMenuSeparator />
                              <DropdownMenuItem className="text-xs font-bold text-red-600">Delete Report</DropdownMenuItem>
                            </DropdownMenuContent>
                          </DropdownMenu>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>

            {/* Mobile Cards */}
            <div className="md:hidden divide-y divide-border-sleek">
              {reports.length === 0 ? (
                <div className="p-8 text-center text-text-muted italic">No reports found.</div>
              ) : (
                reports.filter(r => 
                  r.description.toLowerCase().includes(searchTerm.toLowerCase()) || 
                  r.location.address?.toLowerCase().includes(searchTerm.toLowerCase())
                ).map((report) => (
                  <div key={report.id} className="p-4 space-y-4">
                    <div className="flex justify-between items-start">
                      <div>
                        <h4 className="font-bold text-text-main">{report.description}</h4>
                        <p className="text-xs text-text-muted">{report.reporterName} • {format(new Date(report.createdAt), 'MMM d, yyyy')}</p>
                      </div>
                      <span className={cn(
                        "status-pill",
                        report.status === 'pending' ? "status-pending" : 
                        report.status === 'in-progress' ? "status-in-progress" : "status-completed"
                      )}>
                        {report.status}
                      </span>
                    </div>
                    
                    <div className="space-y-2">
                      <p className="text-[10px] font-bold text-text-muted uppercase tracking-wider">Assignment</p>
                      {report.status === 'completed' ? (
                        <div className="flex items-center gap-2 text-sm font-bold text-text-main p-3 bg-slate-50 rounded-xl">
                          <UserCheck className="h-4 w-4 text-emerald-500" />
                          {report.assignedCollectorName}
                        </div>
                      ) : (
                        <Select 
                          value={report.assignedCollectorId || ""} 
                          onValueChange={(value) => assignCollector(report.id, value)}
                        >
                          <SelectTrigger className="w-full h-12 bg-white border-border-sleek rounded-xl text-sm font-bold">
                            <SelectValue placeholder="Assign Collector" />
                          </SelectTrigger>
                          <SelectContent>
                            {collectors.map((c) => (
                              <SelectItem key={c.uid} value={c.uid} className="text-sm font-bold py-3">
                                {c.displayName}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      )}
                    </div>

                    <div className="flex gap-2">
                      <Button variant="outline" className="flex-1 h-11 font-bold rounded-xl text-xs">Details</Button>
                      <Button variant="outline" className="flex-1 h-11 font-bold rounded-xl text-xs text-red-600 border-red-100">Delete</Button>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </TabsContent>

        <TabsContent value="collectors">
          <div className="sleek-panel">
            <div className="sleek-panel-header">
              <h3 className="font-bold text-text-main">Collectors Management</h3>
              <Button variant="outline" size="sm" className="sleek-card font-bold text-xs h-8">Add New</Button>
            </div>
            {/* Desktop Table */}
            <div className="hidden md:block overflow-x-auto">
              <table className="sleek-table">
                <thead>
                  <tr>
                    <th>Name</th>
                    <th>Email</th>
                    <th>Status</th>
                    <th>Active Tasks</th>
                    <th className="text-right">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {collectors.map((collector) => (
                    <tr key={collector.uid} className="hover:bg-slate-50/50 transition-colors">
                      <td className="font-bold text-text-main">{collector.displayName}</td>
                      <td className="text-sm text-text-muted">{collector.email}</td>
                      <td>
                        <span className="status-pill bg-emerald-50 text-emerald-600 border border-emerald-100">
                          Active
                        </span>
                      </td>
                      <td className="text-sm font-bold text-text-main">
                        {reports.filter(r => r.assignedCollectorId === collector.uid && r.status === 'in-progress').length}
                      </td>
                      <td className="text-right">
                        <Button variant="ghost" size="sm" className="font-bold text-sleek-blue text-xs">Manage</Button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            {/* Mobile Cards */}
            <div className="md:hidden divide-y divide-border-sleek">
              {collectors.map((collector) => (
                <div key={collector.uid} className="p-4 flex items-center justify-between">
                  <div>
                    <p className="font-bold text-text-main">{collector.displayName}</p>
                    <p className="text-xs text-text-muted">{collector.email}</p>
                    <p className="text-[10px] font-bold text-emerald-600 mt-1 uppercase tracking-wider">
                      {reports.filter(r => r.assignedCollectorId === collector.uid && r.status === 'in-progress').length} Active Tasks
                    </p>
                  </div>
                  <Button variant="outline" size="sm" className="h-9 px-4 font-bold text-xs rounded-xl">Manage</Button>
                </div>
              ))}
            </div>
          </div>
        </TabsContent>

        <TabsContent value="users">
          <div className="sleek-panel">
            <div className="sleek-panel-header">
              <h3 className="font-bold text-text-main">Resident Management</h3>
              <div className="text-xs font-bold text-text-muted uppercase tracking-wider">
                {users.filter(u => u.role === 'resident').length} Total Residents
              </div>
            </div>
            {/* Desktop Table */}
            <div className="hidden md:block overflow-x-auto">
              <table className="sleek-table">
                <thead>
                  <tr>
                    <th>Name</th>
                    <th>Email</th>
                    <th>Joined Date</th>
                    <th>Reports Filed</th>
                    <th className="text-right">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {users.filter(u => u.role === 'resident').map((resident) => (
                    <tr key={resident.uid} className="hover:bg-slate-50/50 transition-colors">
                      <td className="font-bold text-text-main">{resident.displayName}</td>
                      <td className="text-sm text-text-muted">{resident.email}</td>
                      <td className="text-sm text-text-muted">
                        {resident.createdAt ? format(new Date(resident.createdAt), 'MMM d, yyyy') : 'N/A'}
                      </td>
                      <td className="text-sm font-bold text-text-main">
                        {reports.filter(r => r.reporterId === resident.uid).length}
                      </td>
                      <td className="text-right">
                        <Button variant="ghost" size="sm" className="font-bold text-sleek-blue text-xs">View Activity</Button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            {/* Mobile Cards */}
            <div className="md:hidden divide-y divide-border-sleek">
              {users.filter(u => u.role === 'resident').map((resident) => (
                <div key={resident.uid} className="p-4 flex items-center justify-between">
                  <div>
                    <p className="font-bold text-text-main">{resident.displayName}</p>
                    <p className="text-xs text-text-muted">{resident.email}</p>
                    <p className="text-[10px] font-bold text-blue-600 mt-1 uppercase tracking-wider">
                      {reports.filter(r => r.reporterId === resident.uid).length} Reports Filed
                    </p>
                  </div>
                  <Button variant="outline" size="sm" className="h-9 px-4 font-bold text-xs rounded-xl">View</Button>
                </div>
              ))}
            </div>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}
