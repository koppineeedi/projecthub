// Reports.jsx: Executive reporting dashboard containing projects, tasks, employee productivity, and monthly trends
import React, { useState, useEffect } from 'react';
import ReportService from '../services/report.service';
import { 
  BarChart, 
  AlertOctagon, 
  TrendingUp,
  UserCheck,
  Calendar
} from 'lucide-react';

const Reports = () => {
  const [activeTab, setActiveTab] = useState('projects');
  const [projReport, setProjReport] = useState(null);
  const [taskReport, setTaskReport] = useState(null);
  const [productivityReport, setProductivityReport] = useState([]);
  const [monthlyReport, setMonthlyReport] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadReportData = async () => {
    try {
      const [projRes, taskRes, prodRes, monthRes] = await Promise.all([
        ReportService.getProjectsReport(),
        ReportService.getTasksReport(),
        ReportService.getProductivityReport(),
        ReportService.getMonthlyReport()
      ]);

      if (projRes.success) setProjReport(projRes.data);
      if (taskRes.success) setTaskReport(taskRes.data);
      if (prodRes.success) setProductivityReport(prodRes.data);
      if (monthRes.success) setMonthlyReport(monthRes.data);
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
        <div className="w-10 h-10 border-4 border-brand-500 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {/* Top Banner */}
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Executive Analytics & Reports</h1>
        <p className="text-slate-400 mt-1">
          Comprehensive project completion ratios, task distributions, developer productivity, and monthly velocity metrics.
        </p>
      </div>

      {error && (
        <div className="p-4 bg-red-500/10 border border-red-500/20 text-red-400 text-sm rounded-xl">
          {error}
        </div>
      )}

      {/* Tabs */}
      <div className="flex flex-wrap border-b border-slate-700/40 gap-2">
        <button
          onClick={() => setActiveTab('projects')}
          className={`flex items-center space-x-2 px-4 py-2.5 font-medium text-sm border-b-2 transition-all ${
            activeTab === 'projects'
              ? 'border-brand-500 text-white bg-brand-500/10 rounded-t-xl'
              : 'border-transparent text-slate-400 hover:text-slate-200'
          }`}
        >
          <TrendingUp size={16} />
          <span>Project Report</span>
        </button>

        <button
          onClick={() => setActiveTab('tasks')}
          className={`flex items-center space-x-2 px-4 py-2.5 font-medium text-sm border-b-2 transition-all ${
            activeTab === 'tasks'
              ? 'border-brand-500 text-white bg-brand-500/10 rounded-t-xl'
              : 'border-transparent text-slate-400 hover:text-slate-200'
          }`}
        >
          <BarChart size={16} />
          <span>Task Report</span>
        </button>

        <button
          onClick={() => setActiveTab('productivity')}
          className={`flex items-center space-x-2 px-4 py-2.5 font-medium text-sm border-b-2 transition-all ${
            activeTab === 'productivity'
              ? 'border-brand-500 text-white bg-brand-500/10 rounded-t-xl'
              : 'border-transparent text-slate-400 hover:text-slate-200'
          }`}
        >
          <UserCheck size={16} />
          <span>Employee Productivity</span>
        </button>

        <button
          onClick={() => setActiveTab('monthly')}
          className={`flex items-center space-x-2 px-4 py-2.5 font-medium text-sm border-b-2 transition-all ${
            activeTab === 'monthly'
              ? 'border-brand-500 text-white bg-brand-500/10 rounded-t-xl'
              : 'border-transparent text-slate-400 hover:text-slate-200'
          }`}
        >
          <Calendar size={16} />
          <span>Monthly Trends</span>
        </button>
      </div>

      {/* Tab 1: Project Report */}
      {activeTab === 'projects' && (
        <div className="space-y-6">
          <div className="glass-card p-6 space-y-6">
            <h3 className="text-sm font-bold text-slate-200 uppercase tracking-wider flex items-center space-x-2">
              <TrendingUp size={16} className="text-brand-400" />
              <span>Active Project Completion Ratios</span>
            </h3>

            <div className="space-y-4 max-h-[400px] overflow-y-auto pr-1">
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
        </div>
      )}

      {/* Tab 2: Task Report */}
      {activeTab === 'tasks' && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Priorities */}
            <div className="glass-card p-6 space-y-6">
              <h3 className="text-sm font-bold text-slate-200 uppercase tracking-wider flex items-center space-x-2">
                <BarChart size={16} className="text-purple-400" />
                <span>Task Priority Distribution</span>
              </h3>

              <div className="space-y-4">
                {taskReport?.priorityBreakdown?.map((item) => {
                  const colors = {
                    Low: 'bg-blue-500',
                    Medium: 'bg-amber-500',
                    High: 'bg-orange-500',
                    Critical: 'bg-red-500'
                  };
                  return (
                    <div key={item.priority} className="flex items-center justify-between p-3 bg-dark-300/30 rounded-xl border border-slate-700/30">
                      <span className="font-semibold text-xs text-slate-200">{item.priority} Priority</span>
                      <span className={`px-3 py-1 rounded-full text-xs font-bold text-white ${colors[item.priority] || 'bg-brand-500'}`}>
                        {item.count} tasks
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Status Breakdown */}
            <div className="glass-card p-6 space-y-6">
              <h3 className="text-sm font-bold text-slate-200 uppercase tracking-wider flex items-center space-x-2">
                <BarChart size={16} className="text-emerald-400" />
                <span>Task Status Breakdown</span>
              </h3>

              <div className="space-y-4">
                {taskReport?.statusBreakdown?.map((item) => (
                  <div key={item.status} className="flex items-center justify-between p-3 bg-dark-300/30 rounded-xl border border-slate-700/30">
                    <span className="font-semibold text-xs text-slate-200">{item.status}</span>
                    <span className="px-3 py-1 rounded-full text-xs font-bold bg-brand-500/20 text-brand-400 border border-brand-500/30">
                      {item.count} tasks
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Overdue Tasks */}
          <div className="glass-card p-6 space-y-6">
            <h3 className="text-sm font-bold text-slate-200 uppercase tracking-wider flex items-center space-x-2">
              <AlertOctagon size={16} className="text-red-400" />
              <span>Overdue Tasks Detail</span>
            </h3>

            {taskReport?.overdueTasks?.length === 0 ? (
              <p className="text-emerald-400 text-xs py-6 text-center font-medium bg-emerald-500/5 rounded-xl border border-emerald-500/10">
                No overdue tasks in the system.
              </p>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm border-collapse">
                  <thead>
                    <tr className="border-b border-slate-700/30 text-slate-400 text-xs uppercase tracking-wider font-semibold">
                      <th className="py-3 px-4">Task</th>
                      <th className="py-3 px-4">Project</th>
                      <th className="py-3 px-4">Assignee</th>
                      <th className="py-3 px-4">Deadline</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-700/10 text-xs">
                    {taskReport?.overdueTasks?.map((t) => (
                      <tr key={t.id} className="hover:bg-dark-300/10">
                        <td className="py-3.5 px-4 font-semibold text-slate-200">{t.title}</td>
                        <td className="py-3.5 px-4 text-slate-400">{t.project_title}</td>
                        <td className="py-3.5 px-4 text-slate-300">{t.assignee_name || 'Unassigned'}</td>
                        <td className="py-3.5 px-4 text-red-400 font-medium">{new Date(t.due_date).toLocaleDateString()}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Tab 3: Developer Productivity Report */}
      {activeTab === 'productivity' && (
        <div className="glass-card p-6 space-y-6">
          <h3 className="text-sm font-bold text-slate-200 uppercase tracking-wider flex items-center space-x-2">
            <UserCheck size={16} className="text-brand-400" />
            <span>Developer Velocity & Task Completion Metrics</span>
          </h3>

          {productivityReport.length === 0 ? (
            <p className="text-slate-500 text-xs text-center py-8">No developer metrics available.</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm border-collapse">
                <thead>
                  <tr className="border-b border-slate-700/30 text-slate-400 text-xs uppercase tracking-wider font-semibold">
                    <th className="py-3 px-4">Developer</th>
                    <th className="py-3 px-4">Email</th>
                    <th className="py-3 px-4">Assigned Tasks</th>
                    <th className="py-3 px-4">Completed</th>
                    <th className="py-3 px-4">Overdue</th>
                    <th className="py-3 px-4">Completion Rate</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-700/10 text-xs">
                  {productivityReport.map((dev) => (
                    <tr key={dev.id} className="hover:bg-dark-300/10">
                      <td className="py-3.5 px-4 font-semibold text-slate-100">{dev.fullName}</td>
                      <td className="py-3.5 px-4 text-slate-400">{dev.email}</td>
                      <td className="py-3.5 px-4 text-slate-200 font-medium">{dev.totalAssigned}</td>
                      <td className="py-3.5 px-4 text-emerald-400 font-medium">{dev.completedTasks}</td>
                      <td className="py-3.5 px-4 text-red-400 font-medium">{dev.overdueTasks}</td>
                      <td className="py-3.5 px-4">
                        <div className="flex items-center space-x-2">
                          <div className="w-24 h-2 bg-dark-300 rounded-full overflow-hidden">
                            <div className="h-full bg-brand-500 rounded-full" style={{ width: `${dev.completionRate}%` }} />
                          </div>
                          <span className="font-bold text-brand-400">{dev.completionRate}%</span>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {/* Tab 4: Monthly Report */}
      {activeTab === 'monthly' && (
        <div className="glass-card p-6 space-y-6">
          <h3 className="text-sm font-bold text-slate-200 uppercase tracking-wider flex items-center space-x-2">
            <Calendar size={16} className="text-cyan-400" />
            <span>Monthly Activity & Task Velocity Trends</span>
          </h3>

          <div className="space-y-4">
            {monthlyReport?.monthlyTasks?.length === 0 ? (
              <p className="text-slate-500 text-xs text-center py-8">No monthly historical metrics recorded yet.</p>
            ) : (
              <div className="divide-y divide-slate-700/20">
                {monthlyReport?.monthlyTasks?.map((row, idx) => (
                  <div key={idx} className="py-3 flex items-center justify-between text-xs">
                    <span className="font-semibold text-slate-200">
                      {new Date(row.month).toLocaleDateString(undefined, { year: 'numeric', month: 'long' })}
                    </span>
                    <div className="flex items-center space-x-6">
                      <span className="text-slate-400">Tasks Created: <strong className="text-slate-200">{row.tasks_created}</strong></span>
                      <span className="text-emerald-400">Tasks Completed: <strong className="text-emerald-300">{row.tasks_completed}</strong></span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default Reports;
