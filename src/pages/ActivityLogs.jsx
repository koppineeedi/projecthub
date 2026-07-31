// ActivityLogs.jsx: System audit logs and activity history viewer
import React, { useState, useEffect, useCallback } from 'react';
import ActivityLogService from '../services/activityLog.service';
import { 
  Activity, 
  User, 
  Clock, 
  ChevronLeft, 
  ChevronRight,
  Filter
} from 'lucide-react';

const ActivityLogs = () => {
  const [logs, setLogs] = useState([]);
  const [pagination, setPagination] = useState({ page: 1, limit: 10, totalPages: 1 });
  const [moduleFilter, setModuleFilter] = useState('');
  const [loading, setLoading] = useState(true);

  const fetchLogs = useCallback(async (page = 1) => {
    setLoading(true);
    try {
      const res = await ActivityLogService.list({
        page,
        limit: pagination.limit,
        module: moduleFilter || undefined
      });
      if (res.success) {
        setLogs(res.data);
        setPagination(res.pagination);
      }
    } catch (err) {
      console.error('Failed to fetch activity logs:', err);
    } finally {
      setLoading(false);
    }
  }, [moduleFilter, pagination.limit]);

  useEffect(() => {
    fetchLogs(1);
  }, [fetchLogs]);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-100 flex items-center space-x-2">
            <Activity className="text-brand-400" size={24} />
            <span>Activity Audit Logs</span>
          </h1>
          <p className="text-xs text-slate-400">
            Real-time audit trail of all enterprise system events, user activities, and module updates.
          </p>
        </div>

        {/* Module Filter */}
        <div className="flex items-center space-x-2 glass-card px-3 py-2">
          <Filter size={16} className="text-slate-400" />
          <select
            value={moduleFilter}
            onChange={(e) => setModuleFilter(e.target.value)}
            className="bg-transparent text-xs text-slate-200 focus:outline-none cursor-pointer"
          >
            <option value="" className="bg-dark-400 text-slate-100">All Modules</option>
            <option value="Authentication" className="bg-dark-400 text-slate-100">Authentication</option>
            <option value="Projects" className="bg-dark-400 text-slate-100">Projects</option>
            <option value="Tasks" className="bg-dark-400 text-slate-100">Tasks</option>
            <option value="Comments" className="bg-dark-400 text-slate-100">Comments</option>
            <option value="Users" className="bg-dark-400 text-slate-100">Users</option>
          </select>
        </div>
      </div>

      {/* Logs Timeline Table */}
      <div className="glass-card overflow-hidden">
        {loading ? (
          <div className="py-12 flex justify-center">
            <div className="w-8 h-8 border-4 border-brand-500 border-t-transparent rounded-full animate-spin" />
          </div>
        ) : logs.length === 0 ? (
          <div className="py-12 text-center text-slate-400 text-sm">
            No activity logs recorded for the selected filter.
          </div>
        ) : (
          <div className="divide-y divide-slate-700/30">
            {logs.map((log) => (
              <div key={log.id} className="p-4 hover:bg-dark-300/20 transition-colors flex items-start justify-between">
                <div className="flex items-start space-x-3">
                  <div className="w-9 h-9 rounded-xl bg-brand-500/10 border border-brand-500/20 flex items-center justify-center text-brand-400 mt-0.5">
                    <Activity size={18} />
                  </div>
                  <div>
                    <div className="flex items-center space-x-2">
                      <span className="font-semibold text-sm text-slate-100">{log.action}</span>
                      <span className="px-2 py-0.5 text-[10px] font-medium bg-dark-200 border border-slate-700 text-brand-400 rounded-md">
                        {log.module}
                      </span>
                    </div>
                    <div className="flex items-center space-x-3 text-xs text-slate-400 mt-1">
                      <span className="flex items-center space-x-1">
                        <User size={12} />
                        <span>{log.user_name || 'System User'} ({log.user_email || 'n/a'})</span>
                      </span>
                      {log.reference_id && (
                        <span className="text-[11px] text-slate-500">
                          Ref ID: #{log.reference_id}
                        </span>
                      )}
                    </div>
                  </div>
                </div>

                <div className="flex items-center space-x-1 text-xs text-slate-500 font-mono">
                  <Clock size={12} />
                  <span>{new Date(log.created_at).toLocaleString()}</span>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Pagination Controls */}
        <div className="p-4 border-t border-slate-700/30 flex items-center justify-between">
          <span className="text-xs text-slate-400">
            Page {pagination.page} of {pagination.totalPages} ({pagination.totalItems} events)
          </span>
          <div className="flex items-center space-x-2">
            <button
              disabled={pagination.page <= 1}
              onClick={() => fetchLogs(pagination.page - 1)}
              className="btn-secondary py-1.5 px-3 text-xs flex items-center space-x-1 disabled:opacity-40"
            >
              <ChevronLeft size={14} />
              <span>Prev</span>
            </button>
            <button
              disabled={pagination.page >= pagination.totalPages}
              onClick={() => fetchLogs(pagination.page + 1)}
              className="btn-secondary py-1.5 px-3 text-xs flex items-center space-x-1 disabled:opacity-40"
            >
              <span>Next</span>
              <ChevronRight size={14} />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ActivityLogs;
