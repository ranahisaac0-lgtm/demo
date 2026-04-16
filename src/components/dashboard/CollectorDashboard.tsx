import React, { useState, useEffect } from 'react';
import { useAuth } from '@/components/auth/AuthContext';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { MapPin, Clock, CheckCircle2, Navigation, Play, Check, TrendingUp } from 'lucide-react';
import { GarbageReport } from '@/types';
import { format } from 'date-fns';
import { toast } from 'sonner';
import { cn } from '@/lib/utils';
import { db, handleFirestoreError, OperationType } from '@/lib/firebase';
import { collection, query, where, onSnapshot, doc, updateDoc } from 'firebase/firestore';

export function CollectorDashboard() {
  const { user } = useAuth();
  const [tasks, setTasks] = useState<GarbageReport[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) return;

    const q = query(
      collection(db, 'reports'),
      where('assignedCollectorId', '==', user.uid)
    );

    const unsubscribe = onSnapshot(q, (snapshot) => {
      const tasksData = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      })) as GarbageReport[];
      setTasks(tasksData);
      setLoading(false);
    }, (error) => {
      handleFirestoreError(error, OperationType.LIST, 'reports');
      setLoading(false);
    });

    return () => unsubscribe();
  }, [user]);

  const handleUpdateStatus = async (taskId: string, newStatus: 'in-progress' | 'completed') => {
    const task = tasks.find(t => t.id === taskId);
    if (!task || !user) return;

    try {
      const taskRef = doc(db, 'reports', taskId);
      const now = new Date().toISOString();
      const historyItem = {
        status: newStatus,
        updatedAt: now,
        updatedBy: user.uid,
        updatedByName: user.displayName,
        notes: newStatus === 'completed' ? 'Waste collected and area cleared.' : 'Collection started.'
      };

      await updateDoc(taskRef, {
        status: newStatus,
        updatedAt: now,
        history: [...(task.history || []), historyItem]
      });
      toast.success(`Task marked as ${newStatus}`);
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, `reports/${taskId}`);
    }
  };

  return (
    <div className="space-y-8 max-w-6xl mx-auto">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-text-main">Collector Workspace</h1>
          <p className="text-sm text-text-muted">Manage your assigned collection tasks and track your daily progress.</p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" className="sleek-card h-10"><Navigation className="mr-2 h-4 w-4" /> Route Map</Button>
        </div>
      </div>

      <div className="grid gap-8 lg:grid-cols-3">
        <div className="lg:col-span-2 space-y-6">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-bold text-text-main">Assigned Tasks</h2>
            <span className="text-xs font-bold text-text-muted uppercase tracking-wider">{tasks.length} Active</span>
          </div>
          
          {tasks.length === 0 ? (
            <div className="sleek-panel py-20 flex flex-col items-center justify-center text-center">
              <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-emerald-50 text-emerald-500">
                <CheckCircle2 size={32} />
              </div>
              <h3 className="text-lg font-bold text-text-main">All caught up!</h3>
              <p className="text-sm text-text-muted max-w-xs">There are no tasks assigned to you at the moment. Check back later for new assignments.</p>
            </div>
          ) : (
            <div className="grid gap-4">
              {tasks.map((task) => (
                <Card key={task.id} className="sleek-card overflow-hidden group">
                  <div className="p-6">
                    <div className="flex justify-between items-start mb-4">
                      <div className="space-y-1">
                        <div className="flex items-center gap-3">
                          <h3 className="font-bold text-text-main text-lg">{task.description}</h3>
                          <span className={cn(
                            "status-pill",
                            task.status === 'pending' ? "status-pending" : 
                            task.status === 'in-progress' ? "status-in-progress" : "status-completed"
                          )}>
                            {task.status}
                          </span>
                        </div>
                        <div className="flex items-center gap-2 text-sm text-text-muted font-medium">
                          <MapPin size={14} className="text-sleek-blue" />
                          {task.location.address || 'Location provided'}
                        </div>
                      </div>
                      <div className="text-right">
                        <div className="text-[10px] font-bold text-text-muted uppercase tracking-widest">Reported</div>
                        <div className="text-sm font-bold text-text-main">{format(new Date(task.createdAt), 'h:mm a')}</div>
                      </div>
                    </div>

                    <div className="flex items-center gap-6 py-4 border-y border-slate-50 my-4">
                      <div className="flex items-center gap-2">
                        <div className="p-2 bg-slate-50 rounded-lg">
                          <Navigation size={16} className="text-sleek-blue" />
                        </div>
                        <div>
                          <p className="text-[10px] font-bold text-text-muted uppercase">Distance</p>
                          <p className="text-sm font-bold text-text-main">2.4 km</p>
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        <div className="p-2 bg-slate-50 rounded-lg">
                          <Clock size={16} className="text-sleek-blue" />
                        </div>
                        <div>
                          <p className="text-[10px] font-bold text-text-muted uppercase">Est. Time</p>
                          <p className="text-sm font-bold text-text-main">15 mins</p>
                        </div>
                      </div>
                    </div>

                    <div className="flex gap-3">
                      {task.status === 'pending' && (
                        <Button 
                          className="flex-1 bg-sleek-blue hover:bg-blue-700 h-11 font-bold rounded-xl shadow-lg shadow-blue-200" 
                          onClick={() => handleUpdateStatus(task.id, 'in-progress')}
                        >
                          <Play className="mr-2 h-4 w-4" /> Start Collection
                        </Button>
                      )}
                      {task.status === 'in-progress' && (
                        <Button 
                          className="flex-1 bg-emerald-600 hover:bg-emerald-700 h-11 font-bold rounded-xl shadow-lg shadow-emerald-200" 
                          onClick={() => handleUpdateStatus(task.id, 'completed')}
                        >
                          <Check className="mr-2 h-4 w-4" /> Complete Task
                        </Button>
                      )}
                      <Button 
                        variant="outline" 
                        className="flex-1 sleek-card h-11 font-bold"
                        onClick={() => {
                          const { lat, lng } = task.location;
                          if (lat && lng) {
                            window.open(`https://www.google.com/maps/search/?api=1&query=${lat},${lng}`, '_blank');
                          } else {
                            toast.error('Coordinates not available for this task');
                          }
                        }}
                      >
                        <Navigation className="mr-2 h-4 w-4" /> Open in Maps
                      </Button>
                    </div>
                  </div>
                </Card>
              ))}
            </div>
          )}
        </div>

        <div className="space-y-6">
          <Card className="sleek-card overflow-hidden">
            <div className="bg-sidebar p-6 text-white">
              <h3 className="font-bold text-lg mb-1">Daily Progress</h3>
              <p className="text-xs text-white/50 font-bold uppercase tracking-wider">Today's Performance</p>
            </div>
            <CardContent className="p-6 space-y-6">
              <div className="space-y-2">
                <div className="flex justify-between text-sm font-bold">
                  <span className="text-text-muted">Tasks Completed</span>
                  <span className="text-text-main">8 / 12</span>
                </div>
                <div className="w-full bg-slate-100 h-2 rounded-full overflow-hidden">
                  <div className="bg-sleek-blue h-full w-[66%] rounded-full" />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="p-4 bg-slate-50 rounded-xl border border-slate-100">
                  <p className="text-[10px] font-bold text-text-muted uppercase tracking-wider mb-1">Avg Time</p>
                  <p className="text-xl font-extrabold text-text-main">18m</p>
                </div>
                <div className="p-4 bg-slate-50 rounded-xl border border-slate-100">
                  <p className="text-[10px] font-bold text-text-muted uppercase tracking-wider mb-1">Rating</p>
                  <p className="text-xl font-extrabold text-emerald-600">4.9</p>
                </div>
              </div>
            </CardContent>
          </Card>

          <div className="bg-emerald-600 rounded-2xl p-6 text-white shadow-xl shadow-emerald-100 relative overflow-hidden">
            <div className="relative z-10">
              <div className="bg-white/20 w-10 h-10 rounded-lg flex items-center justify-center mb-4">
                <TrendingUp size={20} />
              </div>
              <h3 className="font-bold text-lg mb-1">Eco Impact</h3>
              <p className="text-sm text-white/80 leading-relaxed">
                You've collected <span className="font-bold text-white">142kg</span> of waste this week, preventing <span className="font-bold text-white">84kg</span> of CO2 emissions.
              </p>
            </div>
            <div className="absolute -right-4 -bottom-4 w-24 h-24 bg-white/10 rounded-full blur-2xl" />
          </div>
        </div>
      </div>
    </div>
  );
}
