// Tasks.jsx: Interactive Kanban Board with task details, comments, and file attachments
import React, { useState, useEffect } from 'react';
import { useLocation, useSearchParams } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import TaskService from '../services/task.service';
import ProjectService from '../services/project.service';
import CommentService from '../services/comment.service';
import UserService from '../services/user.service';
import API from '../services/api';
import { useAuth } from '../context/AuthContext';
import { 
  Plus, 
  Search, 
  Calendar, 
  Clock, 
  User, 
  Paperclip, 
  MessageSquare, 
  Trash2, 
  Upload, 
  X, 
  Edit2,
  FileText
} from 'lucide-react';

const Tasks = () => {
  const { user, isAdmin, isManager } = useAuth();
  const [searchParams, setSearchParams] = useSearchParams();
  const initialProjectId = searchParams.get('projectId') || '';

  // Kanban and Filters State
  const [tasks, setTasks] = useState([]);
  const [projects, setProjects] = useState([]);
  const [teamMembers, setTeamMembers] = useState([]);
  const [selectedProject, setSelectedProject] = useState(initialProjectId);
  const [search, setSearch] = useState('');
  const [priorityFilter, setPriorityFilter] = useState('');
  const [assigneeFilter, setAssigneeFilter] = useState('');
  const [loading, setLoading] = useState(true);

  // Modal States
  const [createModalOpen, setCreateModalOpen] = useState(false);
  const [detailModalOpen, setDetailModalOpen] = useState(false);
  const [selectedTask, setSelectedTask] = useState(null);
  
  // Comments and Attachments State
  const [comments, setComments] = useState([]);
  const [attachments, setAttachments] = useState([]);
  const [newCommentText, setNewCommentText] = useState('');
  const [uploadingFile, setUploadingFile] = useState(false);
  const [serverError, setServerError] = useState('');

  const { register, handleSubmit, reset, formState: { errors } } = useForm();

  // Load baseline projects list for the dropdown filter
  const loadProjectsDropdown = async () => {
    try {
      const res = await ProjectService.list({ page: 1, limit: 100 });
      if (res.success) {
        setProjects(res.data);
      }
    } catch (err) {
      console.error(err);
    }
  };

  // Load team members of the selected project
  const loadProjectMembers = async (projId) => {
    if (!projId) {
      setTeamMembers([]);
      return;
    }
    try {
      const res = await ProjectService.getById(projId);
      if (res.success && res.data.members) {
        setTeamMembers(res.data.members);
      }
    } catch (err) {
      console.error(err);
    }
  };

  // Load all tasks based on filters
  const loadTasks = async () => {
    setLoading(true);
    try {
      const res = await TaskService.list({
        projectId: selectedProject || undefined,
        priority: priorityFilter || undefined,
        assignedTo: assigneeFilter || undefined,
        search: search || undefined,
        page: 1,
        limit: 200 // Load all for Kanban view
      });
      if (res.success) {
        setTasks(res.data);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadProjectsDropdown();
  }, []);

  useEffect(() => {
    loadTasks();
    loadProjectMembers(selectedProject);
    // Sync search param URL
    if (selectedProject) {
      setSearchParams({ projectId: selectedProject });
    } else {
      setSearchParams({});
    }
  }, [selectedProject, priorityFilter, assigneeFilter, search]);

  // Handle Drag & Drop Status changes
  const handleDragStart = (e, taskId) => {
    e.dataTransfer.setData('text/plain', taskId);
  };

  const handleDragOver = (e) => {
    e.preventDefault();
  };

  const handleDrop = async (e, targetStatus) => {
    e.preventDefault();
    const taskId = e.dataTransfer.getData('text/plain');
    const taskObj = tasks.find(t => t.id === parseInt(taskId));

    if (!taskObj || taskObj.status === targetStatus) return;

    // Optimistic UI update
    setTasks(prev => prev.map(t => t.id === parseInt(taskId) ? { ...t, status: targetStatus } : t));

    try {
      await TaskService.update(taskId, { status: targetStatus });
    } catch (err) {
      console.error('Failed to update task status:', err);
      // Revert on failure
      loadTasks();
    }
  };

  // Task Creation Handler
  const handleCreateTask = async (data) => {
    setServerError('');
    try {
      const res = await TaskService.create({
        projectId: parseInt(selectedProject),
        title: data.title,
        description: data.description,
        priority: data.priority,
        status: 'Todo',
        assignedTo: data.assignedTo ? parseInt(data.assignedTo) : null,
        dueDate: data.dueDate || null
      });

      if (res.success) {
        setCreateModalOpen(false);
        reset();
        loadTasks();
      }
    } catch (err) {
      setServerError(err.message || 'Failed to create task.');
    }
  };

  // Open Task details modal
  const handleOpenDetails = async (task) => {
    setSelectedTask(task);
    setDetailModalOpen(true);
    setComments([]);
    setAttachments([]);
    
    // Load Comments and Attachments
    try {
      const [commentRes, attachmentRes] = await Promise.all([
        CommentService.getByTaskId(task.id),
        API.get(`/attachments/${task.id}`)
      ]);
      if (commentRes.success) setComments(commentRes.data);
      if (attachmentRes.success) setAttachments(attachmentRes.data);
    } catch (err) {
      console.error('Failed to load comments/attachments:', err);
    }
  };

  // Comments Handling
  const handleAddComment = async (e) => {
    e.preventDefault();
    if (!newCommentText.trim()) return;

    try {
      const res = await CommentService.create({
        taskId: selectedTask.id,
        comment: newCommentText.trim()
      });
      if (res.success) {
        setComments(prev => [...prev, res.data]);
        setNewCommentText('');
        // Sync tasks counts in Kanban card
        loadTasks();
      }
    } catch (err) {
      alert(err.message || 'Failed to add comment');
    }
  };

  const handleDeleteComment = async (commentId) => {
    if (!window.confirm('Delete this comment?')) return;
    try {
      const res = await CommentService.delete(commentId);
      if (res.success) {
        setComments(prev => prev.filter(c => c.id !== commentId));
        loadTasks();
      }
    } catch (err) {
      alert(err.message || 'Failed to delete comment');
    }
  };

  // File Upload Handlers
  const handleFileUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    setUploadingFile(true);
    const formData = new FormData();
    formData.append('file', file);
    formData.append('taskId', selectedTask.id);

    try {
      const res = await API.post('/attachments/upload', formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });
      if (res.success) {
        setAttachments(prev => [res.data, ...prev]);
        loadTasks();
      }
    } catch (err) {
      alert(err.message || 'File upload failed. Check format size limits (10MB).');
    } finally {
      setUploadingFile(false);
    }
  };

  const handleDeleteAttachment = async (id) => {
    if (!window.confirm('Delete this file?')) return;
    try {
      const res = await API.delete(`/attachments/${id}`);
      if (res.success) {
        setAttachments(prev => prev.filter(a => a.id !== id));
        loadTasks();
      }
    } catch (err) {
      alert(err.message || 'Delete file failed');
    }
  };

  const columns = ['Todo', 'In Progress', 'Testing', 'Done'];

  const priorityColors = {
    Low: 'text-blue-400 bg-blue-500/10 border-blue-500/20',
    Medium: 'text-amber-400 bg-amber-500/10 border-amber-500/20',
    High: 'text-orange-400 bg-orange-500/10 border-orange-500/20',
    Critical: 'text-red-400 bg-red-500/10 border-red-500/20'
  };

  return (
    <div className="space-y-6">
      {/* Top Controls */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Project Board</h1>
          <p className="text-slate-400 mt-1">Kanban board style tasks management and tracking.</p>
        </div>
        {isManager || isAdmin ? (
          <button
            onClick={() => setCreateModalOpen(true)}
            disabled={!selectedProject}
            className="btn-primary flex items-center justify-center space-x-2 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <Plus size={18} />
            <span>Create Task</span>
          </button>
        ) : null}
      </div>

      {/* Filters Bar */}
      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4 bg-dark-400/30 p-4 rounded-xl border border-slate-700/20">
        <div>
          <label className="block text-xxs font-semibold uppercase tracking-wider text-slate-500 mb-1">Select Project</label>
          <select
            value={selectedProject}
            onChange={(e) => setSelectedProject(e.target.value)}
            className="glass-input py-2 text-xs bg-dark-400"
          >
            <option value="">All Projects</option>
            {projects.map((p) => (
              <option key={p.id} value={p.id}>{p.title}</option>
            ))}
          </select>
        </div>

        <div>
          <label className="block text-xxs font-semibold uppercase tracking-wider text-slate-500 mb-1">Search Tasks</label>
          <div className="relative">
            <Search className="absolute left-3 top-2.5 text-slate-500" size={14} />
            <input
              type="text"
              placeholder="Search..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="glass-input pl-9 py-2 text-xs"
            />
          </div>
        </div>

        <div>
          <label className="block text-xxs font-semibold uppercase tracking-wider text-slate-500 mb-1">Priority</label>
          <select
            value={priorityFilter}
            onChange={(e) => setPriorityFilter(e.target.value)}
            className="glass-input py-2 text-xs bg-dark-400"
          >
            <option value="">All Priorities</option>
            <option value="Low">Low</option>
            <option value="Medium">Medium</option>
            <option value="High">High</option>
            <option value="Critical">Critical</option>
          </select>
        </div>

        <div>
          <label className="block text-xxs font-semibold uppercase tracking-wider text-slate-500 mb-1">Assignee</label>
          <select
            value={assigneeFilter}
            onChange={(e) => setAssigneeFilter(e.target.value)}
            className="glass-input py-2 text-xs bg-dark-400"
            disabled={!selectedProject}
          >
            <option value="">All Assignees</option>
            {teamMembers.map((m) => (
              <option key={m.id} value={m.id}>{m.full_name}</option>
            ))}
          </select>
        </div>
      </div>

      {/* Kanban columns Grid */}
      {loading ? (
        <div className="flex items-center justify-center min-h-[40vh]">
          <div className="w-8 h-8 border-3 border-brand-500 border-t-transparent rounded-full animate-spin"></div>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          {columns.map((column) => {
            const columnTasks = tasks.filter(t => t.status === column);
            return (
              <div 
                key={column}
                onDragOver={handleDragOver}
                onDrop={(e) => handleDrop(e, column)}
                className="glass-card p-4 flex flex-col min-h-[500px]"
              >
                <div className="flex items-center justify-between pb-3 border-b border-slate-700/25 mb-4">
                  <h3 className="font-bold text-sm text-slate-200 uppercase tracking-wide">{column}</h3>
                  <span className="text-xxs px-2 py-0.5 rounded-full bg-slate-800 text-slate-400 font-semibold">
                    {columnTasks.length}
                  </span>
                </div>

                <div className="flex-1 space-y-3 overflow-y-auto max-h-[600px] pr-1">
                  {columnTasks.map((t) => (
                    <div
                      key={t.id}
                      draggable="true"
                      onDragStart={(e) => handleDragStart(e, t.id)}
                      onClick={() => handleOpenDetails(t)}
                      className="p-4 bg-dark-300/40 border border-slate-700/35 hover:border-brand-500/30 hover:shadow-accent hover:-translate-y-0.5 rounded-xl cursor-grab active:cursor-grabbing transition-all duration-200 space-y-3"
                    >
                      <div className="flex justify-between items-center">
                        <span className={`px-2 py-0.5 rounded-full text-[10px] font-semibold border ${priorityColors[t.priority]}`}>
                          {t.priority}
                        </span>
                        {t.due_date && (
                          <div className="flex items-center space-x-1 text-[10px] text-slate-500">
                            <Clock size={10} />
                            <span>{new Date(t.due_date).toLocaleDateString()}</span>
                          </div>
                        )}
                      </div>

                      <h4 className="font-semibold text-xs text-slate-100 line-clamp-2 leading-relaxed">{t.title}</h4>

                      <div className="flex justify-between items-center border-t border-slate-700/10 pt-2.5 text-slate-500 text-[10px]">
                        <div className="flex items-center space-x-2.5">
                          {t.comment_count > 0 && (
                            <span className="flex items-center space-x-1">
                              <MessageSquare size={10} />
                              <span>{t.comment_count}</span>
                            </span>
                          )}
                          {t.attachment_count > 0 && (
                            <span className="flex items-center space-x-1">
                              <Paperclip size={10} />
                              <span>{t.attachment_count}</span>
                            </span>
                          )}
                        </div>
                        <div className="flex items-center space-x-1" title={t.assignee_name || 'Unassigned'}>
                          <User size={10} />
                          <span className="truncate max-w-[80px]">{t.assignee_name || 'Unassigned'}</span>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* CREATE TASK MODAL */}
      {createModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
          <div className="w-full max-w-lg glass-card p-6 border-slate-700/40">
            <div className="flex items-center justify-between pb-4 border-b border-slate-700/20 mb-6">
              <h3 className="font-bold text-lg text-slate-100">Create Task</h3>
              <button onClick={() => setCreateModalOpen(false)} className="text-slate-400 hover:text-white">
                <X size={20} />
              </button>
            </div>

            {serverError && (
              <div className="mb-4 p-3 bg-red-500/10 border border-red-500/20 text-red-400 text-xs rounded-lg">
                {serverError}
              </div>
            )}

            <form onSubmit={handleSubmit(handleCreateTask)} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-slate-400 mb-1.5">Task Title</label>
                <input
                  type="text"
                  placeholder="Task title..."
                  className={`glass-input ${errors.title ? 'border-red-500 focus:ring-red-500' : ''}`}
                  {...register('title', { required: 'Title is required' })}
                />
                {errors.title && <p className="text-red-400 text-xxs mt-1">{errors.title.message}</p>}
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-slate-400 mb-1.5">Description</label>
                <textarea
                  placeholder="Provide scope details..."
                  rows={3}
                  className="glass-input"
                  {...register('description')}
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-slate-400 mb-1.5">Priority</label>
                  <select className="glass-input bg-dark-400" {...register('priority')} defaultValue="Medium">
                    <option value="Low">Low</option>
                    <option value="Medium">Medium</option>
                    <option value="High">High</option>
                    <option value="Critical">Critical</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-slate-400 mb-1.5">Due Date</label>
                  <input type="date" className="glass-input" {...register('dueDate')} />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-slate-400 mb-1.5">Assign User</label>
                <select className="glass-input bg-dark-400" {...register('assignedTo')}>
                  <option value="">Choose User...</option>
                  {teamMembers.map((m) => (
                    <option key={m.id} value={m.id}>{m.full_name}</option>
                  ))}
                </select>
              </div>

              <div className="flex justify-end space-x-3 pt-4 border-t border-slate-700/20 mt-6">
                <button type="button" onClick={() => setCreateModalOpen(false)} className="btn-secondary">Cancel</button>
                <button type="submit" className="btn-primary">Create Task</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* TASK DETAIL / COMMENTS / FILE ATTACHMENTS MODAL */}
      {detailModalOpen && selectedTask && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
          <div className="w-full max-w-4xl glass-card p-6 border-slate-700/40 flex flex-col md:flex-row gap-6 max-h-[90vh] overflow-y-auto">
            {/* Left details pane */}
            <div className="flex-1 space-y-4">
              <div className="flex items-center justify-between">
                <span className={`px-2.5 py-0.5 rounded-full text-xxs font-semibold border ${priorityColors[selectedTask.priority]}`}>
                  {selectedTask.priority}
                </span>
                <span className="text-slate-500 text-xs">ID: #{selectedTask.id}</span>
              </div>

              <h2 className="text-2xl font-bold text-slate-100">{selectedTask.title}</h2>
              <p className="text-slate-400 text-sm leading-relaxed whitespace-pre-line bg-dark-300/20 p-4 rounded-xl border border-slate-700/10">
                {selectedTask.description || 'No description provided.'}
              </p>

              <div className="grid grid-cols-2 gap-4 text-xs">
                <div className="p-3 bg-dark-300/20 rounded-xl border border-slate-700/15">
                  <span className="text-slate-500 block">Due Date</span>
                  <span className="text-slate-200 font-semibold mt-1 block">
                    {selectedTask.due_date ? new Date(selectedTask.due_date).toLocaleDateString() : 'No Deadline'}
                  </span>
                </div>
                <div className="p-3 bg-dark-300/20 rounded-xl border border-slate-700/15">
                  <span className="text-slate-500 block">Assignee</span>
                  <span className="text-slate-200 font-semibold mt-1 block">
                    {selectedTask.assignee_name || 'Unassigned'}
                  </span>
                </div>
              </div>

              {/* Comments Panel */}
              <div className="border-t border-slate-700/20 pt-4">
                <h3 className="font-bold text-sm text-slate-200 mb-4 flex items-center space-x-1.5">
                  <MessageSquare size={16} />
                  <span>Discussion ({comments.length})</span>
                </h3>

                {/* Comment Input */}
                <form onSubmit={handleAddComment} className="flex space-x-2 mb-4">
                  <input
                    type="text"
                    placeholder="Add comment..."
                    value={newCommentText}
                    onChange={(e) => setNewCommentText(e.target.value)}
                    className="glass-input py-2 text-xs"
                  />
                  <button type="submit" className="btn-primary py-2 px-4 text-xs">Post</button>
                </form>

                {/* Comments List */}
                <div className="space-y-3 max-h-48 overflow-y-auto pr-1">
                  {comments.length === 0 ? (
                    <p className="text-slate-500 text-xxs py-2">No comments posted yet.</p>
                  ) : (
                    comments.map((c) => (
                      <div key={c.id} className="p-2.5 rounded-xl bg-dark-300/30 border border-slate-700/10 space-y-1">
                        <div className="flex items-center justify-between text-xxs">
                          <span className="font-semibold text-brand-400">{c.user_name}</span>
                          <div className="flex items-center space-x-2 text-slate-500">
                            <span>{new Date(c.created_at).toLocaleString()}</span>
                            {(user?.role_name === 'Admin' || parseInt(c.user_id) === parseInt(user.id)) && (
                              <button onClick={() => handleDeleteComment(c.id)} className="text-slate-600 hover:text-red-400">
                                <Trash2 size={10} />
                              </button>
                            )}
                          </div>
                        </div>
                        <p className="text-xs text-slate-300">{c.comment}</p>
                      </div>
                    ))
                  )}
                </div>
              </div>
            </div>

            {/* Right side file pane */}
            <div className="w-full md:w-72 border-t md:border-t-0 md:border-l border-slate-700/20 pt-4 md:pt-0 md:pl-6 space-y-6">
              <div className="flex justify-between items-center">
                <h3 className="font-bold text-sm text-slate-200 flex items-center space-x-1.5">
                  <Paperclip size={16} />
                  <span>Files ({attachments.length})</span>
                </h3>
                <button onClick={() => setDetailModalOpen(false)} className="text-slate-400 hover:text-white">
                  <X size={20} />
                </button>
              </div>

              {/* Upload panel */}
              <div className="space-y-3">
                <label className="border border-dashed border-slate-700 hover:border-brand-500/50 rounded-xl p-4 flex flex-col items-center justify-center cursor-pointer transition-all">
                  <Upload size={20} className="text-slate-400" />
                  <span className="text-[10px] text-slate-400 mt-2 font-medium">Click to upload files</span>
                  <input type="file" onChange={handleFileUpload} className="hidden" disabled={uploadingFile} />
                </label>
                {uploadingFile && <p className="text-xxs text-slate-400 text-center animate-pulse">Uploading file...</p>}
              </div>

              {/* Attachments List */}
              <div className="space-y-2 max-h-60 overflow-y-auto pr-1">
                {attachments.map((a) => (
                  <div key={a.id} className="flex items-center justify-between p-2 rounded-xl bg-dark-300/30 border border-slate-700/10">
                    <div className="flex items-center space-x-2 min-w-0">
                      <FileText size={16} className="text-slate-500 shrink-0" />
                      <a 
                        href={`http://localhost:5000${a.file_url}`} 
                        target="_blank" 
                        rel="noreferrer"
                        className="text-xs text-brand-400 hover:text-brand-300 font-medium truncate block"
                      >
                        {a.file_name}
                      </a>
                    </div>
                    <button 
                      onClick={() => handleDeleteAttachment(a.id)}
                      className="text-slate-500 hover:text-red-400 p-1"
                    >
                      <Trash2 size={12} />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Tasks;
