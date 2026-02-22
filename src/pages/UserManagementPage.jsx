// pages/UserManagementPage.jsx
import { useState } from 'react'
import { Plus, Search, Edit2, Trash2, Shield, User, X, Eye, EyeOff } from 'lucide-react'
import useStore, { DEPARTMENTS, ROLES } from '../store/useStore'
import { format, parseISO } from 'date-fns'

function UserModal({ user, onClose }) {
    const { createUser, updateUser } = useStore()
    const isEdit = !!user
    const [form, setForm] = useState(user ? {
        name: user.name, email: user.email, role: user.role, department: user.department, status: user.status, password: ''
    } : {
        name: '', email: '', password: '', role: 'contributor', department: 'medical', status: 'active'
    })
    const [showPwd, setShowPwd] = useState(false)
    const [error, setError] = useState('')

    const handleSubmit = () => {
        setError('')
        if (!form.name || !form.email) { setError('请填写必填字段'); return }
        if (!isEdit && !form.password) { setError('请设置初始密码'); return }

        if (isEdit) {
            const updates = { name: form.name, role: form.role, department: form.department, status: form.status }
            if (form.password) updates.password = form.password
            updateUser(user.id, updates)
        } else {
            const result = createUser(form)
            if (!result.success) { setError(result.error); return }
        }
        onClose()
    }

    return (
        <div className="modal-overlay" onClick={e => e.target === e.currentTarget && onClose()}>
            <div className="modal animate-slide-in">
                <div className="modal-header">
                    <h3>{isEdit ? '编辑用户' : '创建用户'}</h3>
                    <button className="btn btn-ghost btn-icon" onClick={onClose}><X size={18} /></button>
                </div>
                <div className="modal-body">
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
                        <div className="grid-2">
                            <div className="form-group">
                                <label className="form-label">姓名 <span className="required">*</span></label>
                                <input id="user-name" className="form-input" value={form.name} onChange={e => setForm(f => ({ ...f, name: e.target.value }))} placeholder="用户姓名" />
                            </div>
                            <div className="form-group">
                                <label className="form-label">状态</label>
                                <select id="user-status" className="form-select" value={form.status} onChange={e => setForm(f => ({ ...f, status: e.target.value }))}>
                                    <option value="active">启用</option>
                                    <option value="inactive">禁用</option>
                                </select>
                            </div>
                        </div>
                        <div className="form-group">
                            <label className="form-label">邮箱 <span className="required">*</span></label>
                            <input id="user-email" type="email" className="form-input" value={form.email} onChange={e => setForm(f => ({ ...f, email: e.target.value }))} placeholder="user@example.com" disabled={isEdit} />
                        </div>
                        <div className="grid-2">
                            <div className="form-group">
                                <label className="form-label">角色</label>
                                <select id="user-role" className="form-select" value={form.role} onChange={e => setForm(f => ({ ...f, role: e.target.value }))}>
                                    {Object.entries(ROLES).map(([id, r]) => <option key={id} value={id}>{r.label}</option>)}
                                </select>
                            </div>
                            <div className="form-group">
                                <label className="form-label">所属部门</label>
                                <select id="user-dept" className="form-select" value={form.department} onChange={e => setForm(f => ({ ...f, department: e.target.value }))}>
                                    {Object.values(DEPARTMENTS).map(d => <option key={d.id} value={d.id}>{d.label}</option>)}
                                </select>
                            </div>
                        </div>
                        <div className="form-group">
                            <label className="form-label">{isEdit ? '新密码（留空不修改）' : '初始密码 *'}</label>
                            <div style={{ position: 'relative' }}>
                                <input id="user-pwd" type={showPwd ? 'text' : 'password'} className="form-input" value={form.password} onChange={e => setForm(f => ({ ...f, password: e.target.value }))} placeholder={isEdit ? '留空则不修改' : '设置初始密码'} style={{ paddingRight: 44 }} />
                                <button type="button" onClick={() => setShowPwd(!showPwd)} style={{ position: 'absolute', right: 12, top: '50%', transform: 'translateY(-50%)', background: 'none', border: 'none', cursor: 'pointer', color: 'var(--color-text-muted)', display: 'flex' }}>
                                    {showPwd ? <EyeOff size={16} /> : <Eye size={16} />}
                                </button>
                            </div>
                        </div>
                        {error && <div className="form-error">{error}</div>}
                    </div>
                </div>
                <div className="modal-footer">
                    <button className="btn btn-ghost" onClick={onClose}>取消</button>
                    <button id="save-user-btn" className="btn btn-primary" onClick={handleSubmit}>
                        {isEdit ? '保存修改' : '创建用户'}
                    </button>
                </div>
            </div>
        </div>
    )
}

export default function UserManagementPage() {
    const { users, deleteUser, currentUser } = useStore()
    const [search, setSearch] = useState('')
    const [filterDept, setFilterDept] = useState('all')
    const [filterRole, setFilterRole] = useState('all')
    const [editUser, setEditUser] = useState(null)
    const [showCreate, setShowCreate] = useState(false)

    const filtered = users.filter(u => {
        const matchSearch = !search || u.name.includes(search) || u.email.includes(search)
        const matchDept = filterDept === 'all' || u.department === filterDept
        const matchRole = filterRole === 'all' || u.role === filterRole
        return matchSearch && matchDept && matchRole
    })

    const stats = {
        total: users.length,
        active: users.filter(u => u.status === 'active').length,
        admins: users.filter(u => u.role === 'admin').length,
    }

    return (
        <div className="page-content">
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 24 }}>
                <div>
                    <h2 style={{ marginBottom: 4 }}>用户管理</h2>
                    <p style={{ color: 'var(--color-text-muted)', fontSize: '0.875rem', margin: 0 }}>管理系统用户、角色和权限</p>
                </div>
                <button id="btn-create-user" className="btn btn-primary" onClick={() => setShowCreate(true)}>
                    <Plus size={16} /> 创建用户
                </button>
            </div>

            {/* Stats */}
            <div className="grid-3" style={{ marginBottom: 24, maxWidth: 600 }}>
                {[
                    { label: '总用户数', value: stats.total, color: '#1a73e8' },
                    { label: '活跃用户', value: stats.active, color: '#34a853' },
                    { label: '管理员', value: stats.admins, color: '#9c27b0' },
                ].map(s => (
                    <div key={s.label} className="stat-card">
                        <div className="stat-value" style={{ fontSize: '1.5rem', color: s.color }}>{s.value}</div>
                        <div className="stat-label">{s.label}</div>
                    </div>
                ))}
            </div>

            {/* Filters */}
            <div style={{ display: 'flex', gap: 12, marginBottom: 20, flexWrap: 'wrap' }}>
                <div className="search-input-wrapper" style={{ flex: 1, minWidth: 240, position: 'relative' }}>
                    <Search size={16} style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', color: 'var(--color-text-muted)', pointerEvents: 'none' }} />
                    <input id="search-users" className="form-input" style={{ paddingLeft: 40 }} placeholder="搜索用户名或邮箱..." value={search} onChange={e => setSearch(e.target.value)} />
                </div>
                <select id="filter-dept" className="form-select" style={{ width: 140 }} value={filterDept} onChange={e => setFilterDept(e.target.value)}>
                    <option value="all">所有部门</option>
                    {Object.values(DEPARTMENTS).map(d => <option key={d.id} value={d.id}>{d.label}</option>)}
                </select>
                <select id="filter-role" className="form-select" style={{ width: 140 }} value={filterRole} onChange={e => setFilterRole(e.target.value)}>
                    <option value="all">所有角色</option>
                    {Object.entries(ROLES).map(([id, r]) => <option key={id} value={id}>{r.label}</option>)}
                </select>
            </div>

            {/* Users Table */}
            <div className="table-container">
                <table>
                    <thead>
                        <tr>
                            <th>用户</th>
                            <th>部门</th>
                            <th>角色</th>
                            <th>状态</th>
                            <th>最后登录</th>
                            <th>创建时间</th>
                            <th>操作</th>
                        </tr>
                    </thead>
                    <tbody>
                        {filtered.map(user => {
                            const dept = DEPARTMENTS[user.department]
                            const role = ROLES[user.role]
                            const isSelf = user.id === currentUser.id

                            return (
                                <tr key={user.id}>
                                    <td>
                                        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                                            <div style={{ width: 32, height: 32, borderRadius: '50%', background: `${dept?.color}20`, border: `1.5px solid ${dept?.color}44`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '0.8rem', fontWeight: 700, color: dept?.color, flexShrink: 0 }}>
                                                {user.name.charAt(0)}
                                            </div>
                                            <div>
                                                <div style={{ fontWeight: 500, color: 'var(--color-text-primary)', fontSize: '0.875rem' }}>
                                                    {user.name} {isSelf && <span style={{ fontSize: '0.7rem', color: 'var(--color-brand-accent)' }}>(您)</span>}
                                                </div>
                                                <div style={{ fontSize: '0.75rem', color: 'var(--color-text-muted)' }}>{user.email}</div>
                                            </div>
                                        </div>
                                    </td>
                                    <td>
                                        <span className="badge" style={{ borderColor: dept?.color, color: dept?.color, background: `${dept?.color}15` }}>
                                            {dept?.label || user.department}
                                        </span>
                                    </td>
                                    <td>
                                        <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                                            {user.role === 'admin' && <Shield size={12} color="#fbbc04" />}
                                            <span style={{ fontSize: '0.85rem' }}>{role?.label || user.role}</span>
                                        </div>
                                    </td>
                                    <td>
                                        <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                                            <div className={`status-dot ${user.status === 'active' ? 'status-dot-active' : 'status-dot-inactive'}`} />
                                            <span style={{ fontSize: '0.8rem', color: user.status === 'active' ? 'var(--color-success)' : 'var(--color-text-muted)' }}>
                                                {user.status === 'active' ? '启用' : '禁用'}
                                            </span>
                                        </div>
                                    </td>
                                    <td style={{ fontSize: '0.8rem', color: 'var(--color-text-muted)' }}>
                                        {user.lastLogin ? format(parseISO(user.lastLogin), 'MM-dd HH:mm') : '-'}
                                    </td>
                                    <td style={{ fontSize: '0.8rem', color: 'var(--color-text-muted)' }}>
                                        {format(parseISO(user.createdAt), 'yyyy-MM-dd')}
                                    </td>
                                    <td>
                                        <div style={{ display: 'flex', gap: 6 }}>
                                            <button id={`edit-user-${user.id}`} className="btn btn-secondary btn-sm" onClick={() => setEditUser(user)}>
                                                <Edit2 size={12} /> 编辑
                                            </button>
                                            {!isSelf && (
                                                <button id={`delete-user-${user.id}`} className="btn btn-danger btn-sm" onClick={() => { if (confirm(`确定删除用户 ${user.name}?`)) deleteUser(user.id) }}>
                                                    <Trash2 size={12} />
                                                </button>
                                            )}
                                        </div>
                                    </td>
                                </tr>
                            )
                        })}
                    </tbody>
                </table>
                {filtered.length === 0 && (
                    <div className="empty-state">
                        <div className="empty-state-icon"><User size={24} color="var(--color-brand-primary)" /></div>
                        <h4>未找到用户</h4>
                    </div>
                )}
            </div>

            {showCreate && <UserModal onClose={() => setShowCreate(false)} />}
            {editUser && <UserModal user={editUser} onClose={() => setEditUser(null)} />}
        </div>
    )
}
