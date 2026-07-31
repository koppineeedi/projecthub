// Users.jsx: Administrative accounts directory and CRUD control center
import React, { useState, useEffect, useCallback } from 'react';
import { useForm } from 'react-hook-form';
import UserService from '../services/user.service';
import { useAuth } from '../context/AuthContext';
import { 
  Plus, 
  Search, 
  Trash2, 
  Edit2, 
  ChevronLeft, 
  ChevronRight, 
  X
} from 'lucide-react';

const Users = () => {
  const { user } = useAuth();
  
  const [users, setUsers] = useState([]);
  const [pagination, setPagination] = useState({ page: 1, limit: 8, totalPages: 1 });
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingUser, setEditingUser] = useState(null);
  const [serverError, setServerError] = useState('');

  const { register, handleSubmit, reset, setValue, formState: { errors } } = useForm();

  const loadUsers = useCallback(async (page = 1) => {
    setLoading(true);
    try {
      const res = await UserService.list({
        search,
        page,
        limit: pagination.limit
      });
      if (res.success) {
        setUsers(res.data);
        setPagination(res.pagination);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  }, [search, pagination.limit]);

  useEffect(() => {
    loadUsers(1);
  }, [loadUsers]);

  const handleOpenCreate = () => {
    setEditingUser(null);
    setServerError('');
    reset();
    setModalOpen(true);
  };

  const handleOpenEdit = (userObj) => {
    setEditingUser(userObj);
    setServerError('');
    reset();
    setModalOpen(true);
    
    // Seed fields
    setValue('fullName', userObj.full_name);
    setValue('email', userObj.email);
    setValue('roleId', userObj.role_id.toString());
  };

  const handleFormSubmit = async (data) => {
    setServerError('');
    try {
      let res;
      if (editingUser) {
        // Edit User
        res = await UserService.update(editingUser.id, {
          fullName: data.fullName,
          email: data.email,
          roleId: parseInt(data.roleId),
          // Only send password if provided
          password: data.password ? data.password : undefined
        });
      } else {
        // Create User
        res = await UserService.create({
          fullName: data.fullName,
          email: data.email,
          password: data.password,
          roleId: parseInt(data.roleId)
        });
      }

      if (res.success) {
        setModalOpen(false);
        reset();
        loadUsers(pagination.page);
      }
    } catch (err) {
      setServerError(err.message || 'Action failed.');
    }
  };

  const handleDeleteUser = async (id, email) => {
    if (parseInt(id) === parseInt(user.id)) {
      alert('Self-deletion is forbidden.');
      return;
    }
    if (!window.confirm(`Are you sure you want to delete user account: ${email}?`)) return;

    try {
      const res = await UserService.delete(id);
      if (res.success) {
        loadUsers(pagination.page);
      }
    } catch (err) {
      alert(err.message || 'Delete failed.');
    }
  };

  const roleBadges = {
    Admin: 'bg-red-500/10 text-red-400 border border-red-500/20',
    Manager: 'bg-amber-500/10 text-amber-400 border border-amber-500/20',
    Developer: 'bg-blue-500/10 text-blue-400 border border-blue-500/20'
  };

  return (
    <div className="space-y-6">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Organization Directory</h1>
          <p className="text-slate-400 mt-1 font-sans">Manage user permissions, authentication accounts, and systems access roles.</p>
        </div>
        <button 
          onClick={handleOpenCreate}
          className="btn-primary flex items-center justify-center space-x-2"
        >
          <Plus size={18} />
          <span>Add User Account</span>
        </button>
      </div>

      {/* Search Filter Bar */}
      <div className="relative bg-dark-400/30 p-4 rounded-xl border border-slate-700/20">
        <Search className="absolute left-7 top-7 text-slate-500" size={18} />
        <input
          type="text"
          placeholder="Search accounts by name or email..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="glass-input pl-10"
        />
      </div>

      {/* Directory Table */}
      {loading ? (
        <div className="flex items-center justify-center min-h-[40vh]">
          <div className="w-8 h-8 border-3 border-brand-500 border-t-transparent rounded-full animate-spin"></div>
        </div>
      ) : (
        <div className="glass-card overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm border-collapse">
              <thead>
                <tr className="border-b border-slate-700/30 text-slate-400 text-xs uppercase tracking-wider font-semibold">
                  <th className="py-4 px-6">Full Name</th>
                  <th className="py-4 px-6">Email Address</th>
                  <th className="py-4 px-6">Access Role</th>
                  <th className="py-4 px-6">Created On</th>
                  <th className="py-4 px-6 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-700/10">
                {users.map((u) => (
                  <tr key={u.id} className="hover:bg-dark-300/10 transition-colors">
                    <td className="py-4 px-6 font-semibold text-slate-200">
                      <div className="flex items-center space-x-3">
                        <div className="w-8 h-8 rounded-full bg-brand-500/10 border border-brand-500/20 text-brand-400 flex items-center justify-center font-bold text-xs uppercase shadow-inner">
                          {u.full_name?.charAt(0)}
                        </div>
                        <span>{u.full_name}</span>
                      </div>
                    </td>
                    <td className="py-4 px-6 text-slate-400 font-medium">
                      {u.email}
                    </td>
                    <td className="py-4 px-6">
                      <span className={`px-2.5 py-0.5 rounded-full text-xxs font-medium ${roleBadges[u.role_name]}`}>
                        {u.role_name}
                      </span>
                    </td>
                    <td className="py-4 px-6 text-slate-500 text-xs">
                      {new Date(u.created_at).toLocaleDateString()}
                    </td>
                    <td className="py-4 px-6 text-right space-x-2">
                      <button
                        onClick={() => handleOpenEdit(u)}
                        className="text-slate-400 hover:text-white p-2 hover:bg-dark-300/40 rounded-lg transition-colors"
                        title="Edit User"
                      >
                        <Edit2 size={14} />
                      </button>
                      <button
                        onClick={() => handleDeleteUser(u.id, u.email)}
                        disabled={parseInt(u.id) === parseInt(user.id)}
                        className="text-slate-400 hover:text-red-400 p-2 hover:bg-dark-300/40 rounded-lg transition-colors disabled:opacity-30 disabled:cursor-not-allowed"
                        title="Delete User"
                      >
                        <Trash2 size={14} />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Pagination Controls */}
      {pagination.totalPages > 1 && (
        <div className="flex items-center justify-center space-x-4 pt-4">
          <button
            onClick={() => loadUsers(pagination.page - 1)}
            disabled={pagination.page === 1}
            className="p-2 bg-dark-400/50 hover:bg-dark-400 border border-slate-700/30 rounded-lg text-slate-400 hover:text-white disabled:opacity-50 disabled:cursor-not-allowed transition-all"
          >
            <ChevronLeft size={18} />
          </button>
          <span className="text-sm text-slate-400">
            Page {pagination.page} of {pagination.totalPages}
          </span>
          <button
            onClick={() => loadUsers(pagination.page + 1)}
            disabled={pagination.page === pagination.totalPages}
            className="p-2 bg-dark-400/50 hover:bg-dark-400 border border-slate-700/30 rounded-lg text-slate-400 hover:text-white disabled:opacity-50 disabled:cursor-not-allowed transition-all"
          >
            <ChevronRight size={18} />
          </button>
        </div>
      )}

      {/* CREATE / EDIT ACCOUNT MODAL */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
          <div className="w-full max-w-lg glass-card p-6 border-slate-700/40">
            <div className="flex items-center justify-between pb-4 border-b border-slate-700/20 mb-6">
              <h3 className="font-bold text-lg text-slate-100">
                {editingUser ? 'Edit User Credentials' : 'Create User Account'}
              </h3>
              <button onClick={() => setModalOpen(false)} className="text-slate-400 hover:text-white">
                <X size={20} />
              </button>
            </div>

            {serverError && (
              <div className="mb-4 p-3 bg-red-500/10 border border-red-500/20 text-red-400 text-xs rounded-lg">
                {serverError}
              </div>
            )}

            <form onSubmit={handleSubmit(handleFormSubmit)} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-slate-400 mb-1.5">Full Name</label>
                <input
                  type="text"
                  placeholder="e.g. Jane Doe"
                  className={`glass-input ${errors.fullName ? 'border-red-500' : ''}`}
                  {...register('fullName', { required: 'Full name is required' })}
                />
                {errors.fullName && <p className="text-red-400 text-xxs mt-1">{errors.fullName.message}</p>}
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-slate-400 mb-1.5">Email Address</label>
                <input
                  type="email"
                  placeholder="e.g. email@projecthub.com"
                  className={`glass-input ${errors.email ? 'border-red-500' : ''}`}
                  {...register('email', { required: 'Email address is required' })}
                />
                {errors.email && <p className="text-red-400 text-xxs mt-1">{errors.email.message}</p>}
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-slate-400 mb-1.5">
                  Password {editingUser && <span className="text-slate-500 text-xxs italic">(leave empty to keep unchanged)</span>}
                </label>
                <input
                  type="password"
                  placeholder={editingUser ? '••••••••' : 'Min. 6 characters'}
                  className={`glass-input ${errors.password ? 'border-red-500' : ''}`}
                  {...register('password', { 
                    required: !editingUser ? 'Password is required' : false,
                    minLength: { value: 6, message: 'Password must be at least 6 characters' }
                  })}
                />
                {errors.password && <p className="text-red-400 text-xxs mt-1">{errors.password.message}</p>}
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-slate-400 mb-1.5">System Access Role</label>
                <select
                  className="glass-input bg-dark-400 cursor-pointer"
                  {...register('roleId', { required: 'Role selection is required' })}
                >
                  <option value="3">Developer</option>
                  <option value="2">Manager</option>
                  <option value="1">Admin</option>
                </select>
                {errors.roleId && <p className="text-red-400 text-xxs mt-1">{errors.roleId.message}</p>}
              </div>

              <div className="flex justify-end space-x-3 pt-4 border-t border-slate-700/20 mt-6">
                <button type="button" onClick={() => setModalOpen(false)} className="btn-secondary">Cancel</button>
                <button type="submit" className="btn-primary">
                  {editingUser ? 'Save Updates' : 'Create Account'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Users;
