// Dashboard.jsx: Core analytics dashboard showing metrics widgets and audit logs
import React, { useState, useEffect } from 'react';
import ReportService from '../services/report.service';
import { useAuth } from '../context/AuthContext';
import { 
  Users, 
  FolderKanban, 
  CheckCircle2, 
  AlertTriangle, 
  Clock, 
  ListTodo, 
  CalendarDays,
  UserCheck
} from 'lucide-react';

const Dashboard = () => {
  const { user } = useAuth();
  const [metrics, setMetrics] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadMetrics = async () => {
    try {
      const res = await ReportService.getDashboardMetrics();
      if (res.success) {
        setMetrics(res.data);
      }
    } catch (err) {
      setError('Failed to fetch dashboard metrics.');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadMetrics();
  }, []);

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="w-10 h-10 border-4 border-brand-500 border-t-transparent rounded-full animate-spin"></div>
      </div>
    );
  }

  const statCards = [
    { title: 'Total Users', value: metrics?.totalUsers, icon: Users, color: 'text-blue-400 bg-blue-500/10' },
    { title: 'Total Projects', value: metrics?.totalProjects, icon: FolderKanban, color: 'text-indigo-400 bg-indigo-500/10' },
    { title: 'Completed Projects', value: metrics?.completedProjects, icon: CheckCircle2, color: 'text-emerald-400 bg-emerald-500/10' },
    { title: 'Pending Projects', value: metrics?.pendingProjects, icon: Clock, color: 'text-amber-400 bg-amber-500/10' },
    { title: 'Total Tasks', value: metrics?.totalTasks, icon: ListTodo, color: 'text-purple-400 bg-purple-500/10' },
    { title: 'Completed Tasks', value: metrics?.completedTasks, icon: UserCheck, color: 'text-cyan-400 bg-cyan-500/10' },
    { title: 'Overdue Tasks', value: metrics?.overdueTasks, icon: AlertTriangle, color: 'text-red-400 bg-red-500/10' },
    { title: "Today's Tasks", value: metrics?.todaysTasks, icon: CalendarDays, color: 'text-pink-400 bg-pink-500/10' },
  ];

  return (
    <div className="space-y-8">
      {/* Header greetings */}
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Welcome, {user?.full_name}</h1>
        <p className="text-slate-400 mt-1">Here is a quick overview of your organization's projects and activities.</p>
      </div>

      {error && (
        <div className="p-4 bg-red-500/10 border border-red-500/20 text-red-400 text-sm rounded-xl">
          {error}
        </div>
      )}

      {/* Grid widgets */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {statCards.map((card) => {
          const Icon = card.icon;
          return (
            <div key={card.title} className="glass-card-hover p-6 flex items-center justify-between">
              <div className="space-y-2">
                <span className="text-slate-400 text-xs font-semibold uppercase tracking-wider block">
                  {card.title}
                </span>
                <span className="text-3xl font-extrabold text-slate-100">
                  {card.value ?? 0}
                </span>
              </div>
              <div className={`w-12 h-12 rounded-xl flex items-center justify-center ${card.color}`}>
                <Icon size={24} />
              </div>
            </div>
          );
        })}
      </div>

      {/* Recent Activity Table */}
      <div className="glass-card p-6">
        <h3 className="text-lg font-bold text-slate-100 mb-6">Recent System Activities</h3>
        
        {metrics?.recentActivities?.length === 0 ? (
          <p className="text-slate-500 text-sm py-4 text-center">No recent activities found.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm border-collapse">
              <thead>
                <tr className="border-b border-slate-700/30 text-slate-400 text-xs uppercase tracking-wider font-semibold">
                  <th className="py-3 px-4">User</th>
                  <th className="py-3 px-4">Action</th>
                  <th className="py-3 px-4">Module</th>
                  <th className="py-3 px-4">Date & Time</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-700/10">
                {metrics?.recentActivities?.map((activity) => (
                  <tr key={activity.id} className="hover:bg-dark-300/10 transition-colors">
                    <td className="py-4 px-4 font-medium text-slate-200">
                      {activity.user_name || 'System / Deleted'}
                    </td>
                    <td className="py-4 px-4 text-slate-300">
                      {activity.action}
                    </td>
                    <td className="py-4 px-4">
                      <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xxs font-medium bg-brand-500/10 text-brand-400 border border-brand-500/20">
                        {activity.module}
                      </span>
                    </td>
                    <td className="py-4 px-4 text-slate-400 text-xs">
                      {new Date(activity.created_at).toLocaleString()}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};

export default Dashboard;
