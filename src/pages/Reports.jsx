// Reports.jsx: Executive reporting dashboard containing projects completion rates and tasks statistics
import React, { useState, useEffect } from 'react';
import ReportService from '../services/report.service';
import { 
  BarChart, 
  PieChart, 
  AlertOctagon, 
  CheckCircle2, 
  TrendingUp,
  FileSpreadsheet
} from 'lucide-react';

const Reports = () => {
  const [projReport, setProjReport] = useState(null);
  const [taskReport, setTaskReport] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadReportData = async () => {
    try {
      const [projRes, taskRes] = await Promise.all([
        ReportService.getProjectsReport(),
        ReportService.getTasksReport()
      ]);

      if (projRes.success) setProjReport(projRes.data);
      if (taskRes.success) setTaskReport(taskRes.data);
    } catch (err) {
      setError('Failed to generate reporting analytics.');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadReportData();
  }, []);

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="w-10 h-10 border-4 border-brand-500 border-t-transparent rounded-full animate-spin"></div>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {/* Top Banner */}
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Executive Analytics</h1>
        <p className="text-slate-400 mt-1">Review organization productivity statistics, project completion ratios, and overdue task status updates.</p>
      </div>

      {error && (
        <div className="p-4 bg-red-500/10 border border-red-500/20 text-red-400 text-sm rounded-xl">
          {error}
        </div>
      )}

      {/* Ratios and Breakdowns section */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        
        {/* Projects Completion Rates */}
        <div className="glass-card p-6 space-y-6">
          <h3 className="text-sm font-bold text-slate-200 uppercase tracking-wider flex items-center space-x-2">
            <TrendingUp size={16} className="text-brand-400" />
            <span>Active Project Completion Rates</span>
          </h3>

          <div className="space-y-4 max-h-[300px] overflow-y-auto pr-1">
            {projReport?.projectCompletionRatios?.length === 0 ? (
              <p className="text-slate-500 text-xs text-center py-8">No active projects found.</p>
            ) : (
              projReport?.projectCompletionRatios?.map((p) => (
                <div key={p.id} className="space-y-2">
                  <div className="flex justify-between text-xs font-semibold">
                    <span className="text-slate-200 truncate max-w-[250px]">{p.title}</span>
                    <span className="text-brand-400">{p.completionRate}% ({p.completedTasks}/{p.totalTasks} tasks)</span>
                  </div>
                  <div className="w-full h-2.5 bg-dark-300 rounded-full overflow-hidden border border-slate-700/20">
                    <div 
                      className="h-full bg-brand-500 rounded-full transition-all duration-500" 
                      style={{ width: `${p.completionRate}%` }}
                    />
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Task Priorities Breakdown */}
        <div className="glass-card p-6 space-y-6">
          <h3 className="text-sm font-bold text-slate-200 uppercase tracking-wider flex items-center space-x-2">
            <BarChart size={16} className="text-purple-400" />
            <span>Tasks Distribution by Priority</span>
          </h3>

          <div className="space-y-4">
            {taskReport?.priorityBreakdown?.length === 0 ? (
              <p className="text-slate-500 text-xs text-center py-8">No tasks recorded.</p>
            ) : (
              taskReport?.priorityBreakdown?.map((item) => {
                const colors = {
                  Low: 'bg-blue-500',
                  Medium: 'bg-amber-500',
                  High: 'bg-orange-500',
                  Critical: 'bg-red-500'
                };
                
                const percentage = taskReport.priorityBreakdown.reduce((sum, i) => sum + parseInt(i.count), 0) > 0
                  ? Math.round((parseInt(item.count) / taskReport.priorityBreakdown.reduce((sum, i) => sum + parseInt(i.count), 0)) * 100)
                  : 0;

                return (
                  <div key={item.priority} className="space-y-2">
                    <div className="flex justify-between text-xs font-semibold">
                      <span className="text-slate-200">{item.priority}</span>
                      <span className="text-slate-400">{item.count} tasks ({percentage}%)</span>
                    </div>
                    <div className="w-full h-2.5 bg-dark-300 rounded-full overflow-hidden border border-slate-700/20">
                      <div 
                        className={`h-full ${colors[item.priority] || 'bg-brand-500'} rounded-full`} 
                        style={{ width: `${percentage}%` }}
                      />
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>

      </div>

      {/* Overdue Tasks Detail List */}
      <div className="glass-card p-6 space-y-6">
        <h3 className="text-sm font-bold text-slate-200 uppercase tracking-wider flex items-center space-x-2">
          <AlertOctagon size={16} className="text-red-400 animate-pulse" />
          <span>Critical Alert: Overdue Tasks Detail</span>
        </h3>

        {taskReport?.overdueTasks?.length === 0 ? (
          <p className="text-emerald-400 text-xs py-6 text-center font-medium bg-emerald-500/5 rounded-xl border border-emerald-500/10">
            Excellent! There are no overdue tasks in the system.
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm border-collapse">
              <thead>
                <tr className="border-b border-slate-700/30 text-slate-400 text-xs uppercase tracking-wider font-semibold">
                  <th className="py-3 px-4">Task Title</th>
                  <th className="py-3 px-4">Project</th>
                  <th className="py-3 px-4">Assignee</th>
                  <th className="py-3 px-4">Priority</th>
                  <th className="py-3 px-4">Deadline</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-700/10 text-xs">
                {taskReport?.overdueTasks?.map((t) => (
                  <tr key={t.id} className="hover:bg-dark-300/10 transition-colors">
                    <td className="py-3.5 px-4 font-semibold text-slate-200">{t.title}</td>
                    <td className="py-3.5 px-4 text-slate-400">{t.project_title}</td>
                    <td className="py-3.5 px-4 text-slate-300 font-medium">{t.assignee_name || 'Unassigned'}</td>
                    <td className="py-3.5 px-4">
                      <span className="inline-flex items-center px-2 py-0.5 rounded-full font-bold bg-red-500/10 text-red-400 border border-red-500/20">
                        {t.priority}
                      </span>
                    </td>
                    <td className="py-3.5 px-4 text-red-400 font-medium">{new Date(t.due_date).toLocaleDateString()}</td>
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

export default Reports;
