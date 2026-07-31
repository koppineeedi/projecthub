// Projects.jsx: Projects list, search/pagination filters, and creation modal
import React, { useState, useEffect, useCallback } from 'react';
import { useForm } from 'react-hook-form';
import { useNavigate } from 'react-router-dom';
import ProjectService from '../services/project.service';
import { useAuth } from '../context/AuthContext';
import { 
  Plus, 
  Search, 
  Calendar, 
  ChevronLeft, 
  ChevronRight,
  Archive,
  Info,
  X
} from 'lucide-react';

const Projects = () => {
  const { isAdmin, isManager } = useAuth();
  const navigate = useNavigate();
  
  const [projects, setProjects] = useState([]);
  const [pagination, setPagination] = useState({ page: 1, limit: 6, totalPages: 1 });
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [serverError, setServerError] = useState('');

  const { register, handleSubmit, reset, formState: { errors } } = useForm();

  const loadProjects = useCallback(async (page = 1) => {
    setLoading(true);
    try {
      const res = await ProjectService.list({
        search,
        status: statusFilter,
        page,
        limit: pagination.limit
      });
      if (res.success) {
        setProjects(res.data);
        setPagination(res.pagination);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  }, [search, statusFilter, pagination.limit]);

  useEffect(() => {
    loadProjects(1);
  }, [loadProjects]);

  const handleCreateProject = async (data) => {
    setServerError('');
    try {
      const res = await ProjectService.create({
        title: data.title,
        description: data.description,
        status: data.status,
        startDate: data.startDate || null,
        endDate: data.endDate || null
      });

      if (res.success) {
        setModalOpen(false);
        reset();
        loadProjects(1);
      }
    } catch (err) {
      setServerError(err.message || 'Failed to create project.');
    }
  };

  const handleArchiveProject = async (id, e) => {
    e.stopPropagation();
    if (!window.confirm('Are you sure you want to archive this project?')) return;
    try {
      const res = await ProjectService.archive(id);
      if (res.success) {
        loadProjects(pagination.page);
      }
    } catch (err) {
      alert(err.message || 'Archive failed');
    }
  };

  const statusColors = {
    Planning: 'bg-blue-500/10 text-blue-400 border border-blue-500/20',
    Active: 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20',
    'On Hold': 'bg-amber-500/10 text-amber-400 border border-amber-500/20',
    Completed: 'bg-cyan-500/10 text-cyan-400 border border-cyan-500/20',
    Archived: 'bg-slate-500/10 text-slate-400 border border-slate-700/20'
  };

  const canWrite = isAdmin || isManager;

  return (
    <div className="space-y-6">
      {/* Top Banner */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Enterprise Projects</h1>
          <p className="text-slate-400 mt-1">Manage, assign, and track organizational projects.</p>
        </div>
        {canWrite && (
          <button 
            onClick={() => setModalOpen(true)}
            className="btn-primary flex items-center justify-center space-x-2"
          >
            <Plus size={18} />
            <span>Create Project</span>
          </button>
        )}
      </div>

      {/* Filters Bar */}
      <div className="flex flex-col md:flex-row md:items-center gap-4 bg-dark-400/30 p-4 rounded-xl border border-slate-700/20">
        <div className="relative flex-1">
          <Search className="absolute left-3.5 top-3.5 text-slate-500" size={18} />
          <input
            type="text"
            placeholder="Search projects..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="glass-input pl-10"
          />
        </div>
        <div className="w-full md:w-48">
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="glass-input bg-dark-400 cursor-pointer"
          >
            <option value="">All Statuses</option>
            <option value="Planning">Planning</option>
            <option value="Active">Active</option>
            <option value="On Hold">On Hold</option>
            <option value="Completed">Completed</option>
            <option value="Archived">Archived</option>
          </select>
        </div>
      </div>

      {/* Grid of Projects */}
      {loading ? (
        <div className="flex items-center justify-center min-h-[40vh]">
          <div className="w-8 h-8 border-3 border-brand-500 border-t-transparent rounded-full animate-spin"></div>
        </div>
      ) : projects.length === 0 ? (
        <div className="glass-card py-16 text-center text-slate-500 text-sm">
          No projects found matching the criteria.
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {projects.map((p) => (
            <div 
              key={p.id}
              onClick={() => navigate(`/projects/${p.id}`)}
              className="glass-card-hover p-6 cursor-pointer flex flex-col justify-between"
            >
              <div className="space-y-4">
                <div className="flex items-start justify-between">
                  <span className={`px-2.5 py-0.5 rounded-full text-xxs font-medium ${statusColors[p.status]}`}>
                    {p.status}
                  </span>
                  {canWrite && p.status !== 'Archived' && (
                    <button
                      onClick={(e) => handleArchiveProject(p.id, e)}
                      className="text-slate-500 hover:text-slate-300 p-1 rounded-lg hover:bg-dark-300/40"
                      title="Archive Project"
                    >
                      <Archive size={16} />
                    </button>
                  )}
                </div>
                <div>
                  <h3 className="font-bold text-lg text-slate-100 line-clamp-1">{p.title}</h3>
                  <p className="text-slate-400 text-xs mt-2 line-clamp-3 leading-relaxed">
                    {p.description || 'No description provided.'}
                  </p>
                </div>
              </div>

              <div className="border-t border-slate-700/20 mt-6 pt-4 flex items-center justify-between text-xs text-slate-500">
                <div className="flex items-center space-x-1.5">
                  <Calendar size={14} />
                  <span>
                    {p.start_date ? new Date(p.start_date).toLocaleDateString() : 'TBD'} - {p.end_date ? new Date(p.end_date).toLocaleDateString() : 'TBD'}
                  </span>
                </div>
                <div className="flex items-center space-x-1 hover:text-brand-400 font-semibold transition-colors">
                  <span>Details</span>
                  <Info size={14} />
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Pagination Controls */}
      {pagination.totalPages > 1 && (
        <div className="flex items-center justify-center space-x-4 pt-4">
          <button
            onClick={() => loadProjects(pagination.page - 1)}
            disabled={pagination.page === 1}
            className="p-2 bg-dark-400/50 hover:bg-dark-400 border border-slate-700/30 rounded-lg text-slate-400 hover:text-white disabled:opacity-50 disabled:cursor-not-allowed transition-all"
          >
            <ChevronLeft size={18} />
          </button>
          <span className="text-sm text-slate-400">
            Page {pagination.page} of {pagination.totalPages}
          </span>
          <button
            onClick={() => loadProjects(pagination.page + 1)}
            disabled={pagination.page === pagination.totalPages}
            className="p-2 bg-dark-400/50 hover:bg-dark-400 border border-slate-700/30 rounded-lg text-slate-400 hover:text-white disabled:opacity-50 disabled:cursor-not-allowed transition-all"
          >
            <ChevronRight size={18} />
          </button>
        </div>
      )}

      {/* CREATE PROJECT MODAL */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
          <div className="w-full max-w-lg glass-card p-6 border-slate-700/40">
            <div className="flex items-center justify-between pb-4 border-b border-slate-700/20 mb-6">
              <h3 className="font-bold text-lg text-slate-100">Create New Project</h3>
              <button onClick={() => setModalOpen(false)} className="text-slate-400 hover:text-white">
                <X size={20} />
              </button>
            </div>

            {serverError && (
              <div className="mb-4 p-3 bg-red-500/10 border border-red-500/20 text-red-400 text-xs rounded-lg">
                {serverError}
              </div>
            )}

            <form onSubmit={handleSubmit(handleCreateProject)} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-slate-400 mb-1.5">Project Title</label>
                <input
                  type="text"
                  placeholder="e.g. Mobile App Dev"
                  className={`glass-input ${errors.title ? 'border-red-500 focus:ring-red-500' : ''}`}
                  {...register('title', { required: 'Project title is required' })}
                />
                {errors.title && <p className="text-red-400 text-xxs mt-1">{errors.title.message}</p>}
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-slate-400 mb-1.5">Description</label>
                <textarea
                  placeholder="Project specifications..."
                  rows={3}
                  className="glass-input"
                  {...register('description')}
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-slate-400 mb-1.5">Start Date</label>
                  <input
                    type="date"
                    className="glass-input"
                    {...register('startDate')}
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-slate-400 mb-1.5">End Date</label>
                  <input
                    type="date"
                    className="glass-input"
                    {...register('endDate')}
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-slate-400 mb-1.5">Initial Status</label>
                <select
                  className="glass-input bg-dark-400 cursor-pointer"
                  {...register('status')}
                  defaultValue="Planning"
                >
                  <option value="Planning">Planning</option>
                  <option value="Active">Active</option>
                  <option value="On Hold">On Hold</option>
                </select>
              </div>

              <div className="flex items-center justify-end space-x-3 pt-4 border-t border-slate-700/20 mt-6">
                <button 
                  type="button" 
                  onClick={() => setModalOpen(false)}
                  className="btn-secondary"
                >
                  Cancel
                </button>
                <button 
                  type="submit" 
                  className="btn-primary"
                >
                  Create Project
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Projects;
