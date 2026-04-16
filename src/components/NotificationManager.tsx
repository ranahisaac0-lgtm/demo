import { useEffect, useRef } from 'react';
import { useAuth } from '@/components/auth/AuthContext';
import { db, handleFirestoreError, OperationType } from '@/lib/firebase';
import { collection, query, where, onSnapshot } from 'firebase/firestore';
import { toast } from 'sonner';
import { GarbageReport } from '@/types';

export function NotificationManager() {
  const { user } = useAuth();
  const isFirstRun = useRef(true);

  useEffect(() => {
    if (!user || user.role !== 'collector') return;

    const q = query(
      collection(db, 'reports'),
      where('assignedCollectorId', '==', user.uid),
      where('status', '==', 'pending')
    );

    const unsubscribe = onSnapshot(q, (snapshot) => {
      // We only want to notify for NEW additions after the initial load
      if (isFirstRun.current) {
        isFirstRun.current = false;
        return;
      }

      snapshot.docChanges().forEach((change) => {
        if (change.type === 'added') {
          const newTask = change.doc.data() as GarbageReport;
          
          toast.success('New Task Assigned!', {
            description: newTask.description || 'A new garbage report requires your attention.',
            duration: 8000,
            action: {
              label: 'View Tasks',
              onClick: () => {
                // In a real app, we might navigate to the dashboard
                window.location.href = '/dashboard';
              }
            }
          });

          // Play notification sound
          try {
            const audio = new Audio('https://assets.mixkit.co/active_storage/sfx/2358/2358-preview.mp3');
            audio.volume = 0.4;
            audio.play().catch(() => {});
          } catch (e) {
            // Ignore audio errors
          }
        }
      });
    }, (error) => {
      handleFirestoreError(error, OperationType.LIST, 'reports');
    });

    return () => unsubscribe();
  }, [user]);

  return null;
}
