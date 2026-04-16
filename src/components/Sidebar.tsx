import React from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from './auth/AuthContext';
import { 
  LayoutDashboard, 
  ClipboardList, 
  Truck, 
  Users, 
  Settings, 
  LogOut, 
  Trash2, 
  BarChart3,
  MapPin,
  AlertCircle
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { Button } from './ui/button';

export function Sidebar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  const menuItems = [
    { 
      label: 'Dashboard', 
      icon: LayoutDashboard, 
      path: '/dashboard', 
      roles: ['resident', 'collector', 'admin', 'officer'] 
    },
    { 
      label: 'My Reports', 
      icon: ClipboardList, 
      path: '/dashboard', 
      roles: ['resident'] 
    },
    { 
      label: 'Assigned Tasks', 
      icon: Truck, 
      path: '/dashboard', 
      roles: ['collector'] 
    },
    { 
      label: 'System Analytics', 
      icon: BarChart3, 
      path: '/dashboard', 
      roles: ['officer', 'admin'] 
    },
    { 
      label: 'User Management', 
      icon: Users, 
      path: '/dashboard', 
      roles: ['admin'] 
    },
    { 
      label: 'Map View', 
      icon: MapPin, 
      path: '/dashboard', 
      roles: ['officer', 'collector', 'admin'] 
    },
  ];

  const filteredItems = menuItems.filter(item => user && item.roles.includes(user.role));

  return (
    <aside className="w-64 bg-sidebar border-r border-sidebar-border flex flex-col h-screen sticky top-0">
      <div className="p-6 flex items-center gap-3">
        <div className="bg-sleek-blue p-2 rounded-lg">
          <Trash2 className="text-white h-6 w-6" />
        </div>
        <span className="font-extrabold text-xl tracking-tight text-white">EcoClean</span>
      </div>

      <nav className="flex-1 px-4 space-y-1 mt-4">
        {filteredItems.map((item) => (
          <NavLink
            key={item.label}
            to={item.path}
            className={({ isActive }) => cn(
              "flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-bold transition-all duration-200",
              isActive 
                ? "bg-sidebar-accent text-white shadow-lg shadow-black/20" 
                : "text-sidebar-foreground/60 hover:text-white hover:bg-sidebar-accent/50"
            )}
          >
            <item.icon className="h-5 w-5" />
            {item.label}
          </NavLink>
        ))}
      </nav>

      <div className="p-4 mt-auto">
        <div className="bg-sidebar-accent/30 rounded-2xl p-4 mb-4 border border-sidebar-border">
          <div className="flex items-center gap-3 mb-3">
            <div className="h-10 w-10 rounded-full bg-sleek-blue flex items-center justify-center text-white font-bold">
              {user?.displayName?.[0] || 'U'}
            </div>
            <div className="overflow-hidden">
              <p className="text-sm font-bold text-white truncate">{user?.displayName}</p>
              <p className="text-[10px] font-bold text-sidebar-foreground/50 uppercase tracking-wider">{user?.role}</p>
            </div>
          </div>
          <Button 
            variant="ghost" 
            className="w-full justify-start text-sidebar-foreground/60 hover:text-white hover:bg-transparent p-0 h-auto font-bold text-xs"
            onClick={handleLogout}
          >
            <LogOut className="mr-2 h-4 w-4" /> Sign Out
          </Button>
        </div>
      </div>
    </aside>
  );
}
