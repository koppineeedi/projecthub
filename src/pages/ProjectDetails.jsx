// ProjectDetails.jsx: Project details and members allocation panel
import React, { useState, useEffect, useCallback } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import ProjectService from '../services/project.service';
import UserService from '../services/user.service';
import { useAuth } from '../context/AuthContext';
import { 
  Calendar, 
  UserPlus, 
  UserMinus, 
  ListTodo, 
  ChevronLeft,
  Briefcase
} from 'lucide-react';

const ProjectDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { isAdmin, isManager } = useAuth();

  const [project, setProject] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  
  const [allUsers, setAllUsers] = useState([]);
  const [selectedUserId, setSelectedUserId] = useState('');
  const [assignError, setAssignError] = useState('');

  const loadProjectDetails = useCallback(async () => {
    try {
      const res = await ProjectService.getById(id);
      if (res.success) {
        setProject(res.data);
      }
    } catch (err) {
      setError(err.message || 'Failed to load project details.');
    } finally {
      setLoading(false);
    }
  }, [id]);

  const loadUsersList = useCallback(async () => {
    try {
      const res = await UserService.list({ page: 1, limit: 100 });
      if (res.success) {
        setAllUsers(res.data);
      }
    } catch (err) {
      console.error(err);
    }
  }, []);

  useEffect(() => {
    loadProjectDetails();
    if (isAdmin || isManager) {
      loadUsersList();
    }
  }, [id, isAdmin, isManager, loadProjectDetails, loadUsersList]);

  const handleAssignMember = async () => {
    setAssignError('');
    if (!selectedUserId) return;
    try {
      const res = await ProjectService.assignMember(id, selectedUserId);
      if (res.success) {
        setSelectedUserId('');
        loadProjectDetails();
      }
    } catch (err) {
      setAssignError(err.message || 'Failed to assign member.');
    }
  };

  const handleRemoveMember = async (userId) => {
    if (!window.confirm('Are you sure you want to remove this user from this project?')) return;
    try {
      const res = await ProjectService.removeMember(id, userId);
      if (res.success) {
        loadProjectDetails();
      }
    } catch (err) {
      alert(err.message || 'Failed to remove member.');
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="w-10 h-10 border-4 border-brand-500 border-t-transparent rounded-full animate-spin"></div>
      </div>
    );
  }

  if (error || !project) {
    return (
      <div className="glass-card p-8 text-center max-w-md mx-auto mt-12">
        <p className="text-red-400 font-medium mb-4">{error || 'Project not found'}</p>
        <button onClick={() => navigate('/projects')} className="btn-secondary flex items-center justify-center mx-auto space-x-2">
          <ChevronLeft size={16} />
          <span>Back to Projects</span>
        </button>
      </div>
    );
  }

  const canManage = isAdmin || isManager;
  // Filter out users who are already members
  const unassignedUsers = allUsers.filter(
    u => !project.members?.some(m => parseInt(m.id) === parseInt(u.id))
  );

  return (
    <div className="space-y-6">
      {/* Top Controls */}
      <button 
        onClick={() => navigate('/projects')}
        className="text-slate-400 hover:text-white flex items-center space-x-1.5 text-sm transition-colors"
      >
        <ChevronLeft size={16} />
        <span>Back to Projects</span>
      </button>

      {/* Main Details Panel */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Project Meta Info */}
        <div className="lg:col-span-2 glass-card p-6 flex flex-col justify-between">
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-semibold bg-brand-500/10 text-brand-400 border border-brand-500/20">
                {project.status}
              </span>
              <div className="flex items-center space-x-1.5 text-xs text-slate-400">
                <Calendar size={14} />
                <span>
                  {project.start_date ? new Date(project.start_date).toLocaleDateString() : 'TBD'} - {project.end_date ? new Date(project.end_date).toLocaleDateString() : 'TBD'}
                </span>
              </div>
            </div>

            <h1 className="text-3xl font-extrabold text-slate-100">{project.title}</h1>
            <p className="text-slate-400 text-sm leading-relaxed whitespace-pre-line">
              {project.description || 'No description provided.'}
            </p>
          </div>

          <div className="border-t border-slate-700/20 pt-6 mt-8 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <div className="flex items-center space-x-2 text-xs text-slate-400">
              <Briefcase size={14} className="text-slate-500" />
              <span>Created by: <strong className="text-slate-300">{project.creator_name || 'System Administrator'}</strong></span>
            </div>
            
            <button 
              onClick={() => navigate(`/tasks?projectId=${project.id}`)}
              className="btn-primary flex items-center justify-center space-x-2 self-start sm:self-auto"
            >
              <ListTodo size={16} />
              <span>View Tasks Board</span>
            </button>
          </div>
        </div>

        {/* Project Members Panel */}
        <div className="glass-card p-6 flex flex-col justify-between h-full">
          <div>
            <h3 className="font-bold text-lg text-slate-100 mb-4">Project Members</h3>

            {/* Member List */}
            {project.members?.length === 0 ? (
              <p className="text-slate-500 text-xs py-4 text-center">No members assigned to this project yet.</p>
            ) : (
              <div className="space-y-3 max-h-60 overflow-y-auto pr-1">
                {project.members?.map((m) => (
                  <div key={m.id} className="flex items-center justify-between p-2 rounded-xl bg-dark-300/30 hover:bg-dark-300/50 transition-colors">
                    <div className="flex items-center space-x-2.5">
                      <div className="w-8 h-8 rounded-full bg-brand-500/10 border border-brand-500/20 text-brand-400 flex items-center justify-center font-bold text-xs uppercase">
                        {m.full_name?.charAt(0)}
                      </div>
                      <div>
                        <p className="text-xs font-semibold text-slate-200">{m.full_name}</p>
                        <p className="text-[10px] text-slate-400">{m.role_name}</p>
                      </div>
                    </div>

                    {canManage && (
                      <button
                        onClick={() => handleRemoveMember(m.id)}
                        className="text-slate-500 hover:text-red-400 p-1.5 rounded-lg hover:bg-dark-200/50 transition-colors"
                        title="Remove Member"
                      >
                        <UserMinus size={14} />
                      </button>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Allocation Selector */}
          {canManage && (
            <div className="border-t border-slate-700/20 mt-6 pt-4 space-y-3">
              <span className="block text-xs font-semibold uppercase tracking-wider text-slate-400">Assign Member</span>
              
              {assignError && <p className="text-red-400 text-xxs">{assignError}</p>}
              
              <div className="flex space-x-2">
                <select
                  value={selectedUserId}
                  onChange={(e) => setSelectedUserId(e.target.value)}
                  className="glass-input py-2 text-xs bg-dark-400"
                >
                  <option value="">Choose User...</option>
                  {unassignedUsers.map((u) => (
                    <option key={u.id} value={u.id}>{u.full_name} ({u.role_name})</option>
                  ))}
                </select>
                <button
                  onClick={handleAssignMember}
                  className="btn-primary px-3 flex items-center justify-center shadow-md"
                  title="Add User"
                >
                  <UserPlus size={16} />
                </button>
              </div>
            </div>
          )}
        </div>

      </div>
    </div>
  );
};

export default ProjectDetails;
