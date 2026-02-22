// pages/ProjectsPage.jsx
import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Plus, Search, Filter, FolderOpen, Clock, Users, ChevronRight, Tag, X } from 'lucide-react'
import useStore, { DEPARTMENTS, TRIAL_PHASES, THERAPEUTIC_AREAS } from '../store/useStore'
import { format, parseISO } from 'date-fns'

const STATUS_CONFIG = {
    draft: { label: '草稿', badgeClass: 'badge-yellow' },
    in_progress: { label: '进行中', badgeClass: 'badge-blue' },
    review: { label: '审阅中', badgeClass: 'badge-purple' },
    completed: { label: '已完成', badgeClass: 'badge-green' },
    archived: { label: '已归档', badgeClass: 'badge-red' },
}

function CreateProjectModal({ onClose }) {
    const { createProject, currentUser, users } = useStore()
    const navigate = useNavigate()
    const [step, setStep] = useState(1)
    const [form, setForm] = useState({
        title: '', trialPhase: '', drugName: '', indication: '',
        therapeuticArea: '', primaryEndpoint: '', secondaryEndpoint: '',
        studyObjective: '', sponsor: '', tags: [],
        collaborators: [],
    })
    const [tagInput, setTagInput] = useState('')
    const [collabSearch, setCollabSearch] = useState('')

    const availableUsers = users.filter(u => u.id !== currentUser.id && u.status === 'active')
    const filteredUsers = availableUsers.filter(u =>
        u.name.includes(collabSearch) || u.email.includes(collabSearch)
    )

    const addTag = () => {
        if (tagInput.trim() && !form.tags.includes(tagInput.trim())) {
            setForm(f => ({ ...f, tags: [...f.tags, tagInput.trim()] }))
            setTagInput('')
        }
    }

    const removeTag = (tag) => setForm(f => ({ ...f, tags: f.tags.filter(t => t !== tag) }))

    const toggleCollaborator = (user) => {
        const exists = form.collaborators.find(c => c.userId === user.id)
        if (exists) {
            setForm(f => ({ ...f, collaborators: f.collaborators.filter(c => c.userId !== user.id) }))
        } else {
            setForm(f => ({
                ...f,
                collaborators: [...f.collaborators, {
                    userId: user.id,
                    department: user.department,
                    role: user.role,
                    permissions: ['section.read', 'section.update'],
                }]
            }))
        }
    }

    const handleSubmit = () => {
        if (!form.title || !form.trialPhase) return
        const result = createProject(form)
        if (result.success) {
            navigate(`/projects/${result.project.id}`)
            onClose()
        }
    }

    return (
        <div className="modal-overlay" onClick={e => e.target === e.currentTarget && onClose()}>
            <div className="modal modal-lg animate-slide-in">
                <div className="modal-header">
                    <div>
                        <h3>创建新项目</h3>
                        <p style={{ fontSize: '0.8rem', color: 'var(--color-text-muted)', marginTop: 2 }}>步骤 {step}/2 — {step === 1 ? '基础信息' : '团队协作'}</p>
                    </div>
                    <button className="btn btn-ghost btn-icon" onClick={onClose}><X size={18} /></button>
                </div>

                {/* Step Indicator */}
                <div style={{ padding: '0 24px 20px', display: 'flex', gap: 8 }}>
                    <div style={{ flex: 1, height: 3, borderRadius: 'var(--radius-full)', background: 'var(--gradient-brand)' }} />
                    <div style={{ flex: 1, height: 3, borderRadius: 'var(--radius-full)', background: step >= 2 ? 'var(--gradient-brand)' : 'var(--color-border)' }} />
                </div>

                <div className="modal-body" style={{ paddingTop: 0 }}>
                    {step === 1 && (
                        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
                            <div className="form-group">
                                <label className="form-label">项目标题 <span className="required">*</span></label>
                                <input id="proj-title" className="form-input" placeholder="例：BEACON-301: 信迪利单抗联合化疗一线治疗晚期NSCLC" value={form.title} onChange={e => setForm(f => ({ ...f, title: e.target.value }))} />
                            </div>
                            <div className="grid-2">
                                <div className="form-group">
                                    <label className="form-label">试验分期 <span className="required">*</span></label>
                                    <select id="proj-phase" className="form-select" value={form.trialPhase} onChange={e => setForm(f => ({ ...f, trialPhase: e.target.value }))}>
                                        <option value="">请选择</option>
                                        {TRIAL_PHASES.map(p => <option key={p} value={p}>{p}</option>)}
                                    </select>
                                </div>
                                <div className="form-group">
                                    <label className="form-label">治疗领域</label>
                                    <select id="proj-area" className="form-select" value={form.therapeuticArea} onChange={e => setForm(f => ({ ...f, therapeuticArea: e.target.value }))}>
                                        <option value="">请选择</option>
                                        {THERAPEUTIC_AREAS.map(a => <option key={a} value={a}>{a}</option>)}
                                    </select>
                                </div>
                            </div>
                            <div className="form-group">
                                <label className="form-label">试验药物</label>
                                <input id="proj-drug" className="form-input" placeholder="输入药物名称、规格等" value={form.drugName} onChange={e => setForm(f => ({ ...f, drugName: e.target.value }))} />
                            </div>
                            <div className="form-group">
                                <label className="form-label">适应症</label>
                                <input id="proj-indication" className="form-input" placeholder="例：非小细胞肺癌 (NSCLC)" value={form.indication} onChange={e => setForm(f => ({ ...f, indication: e.target.value }))} />
                            </div>
                            <div className="grid-2">
                                <div className="form-group">
                                    <label className="form-label">主要终点</label>
                                    <input id="proj-primary-ep" className="form-input" placeholder="例：总生存期 (OS)" value={form.primaryEndpoint} onChange={e => setForm(f => ({ ...f, primaryEndpoint: e.target.value }))} />
                                </div>
                                <div className="form-group">
                                    <label className="form-label">次要终点</label>
                                    <input id="proj-secondary-ep" className="form-input" placeholder="例：PFS, ORR, QoL" value={form.secondaryEndpoint} onChange={e => setForm(f => ({ ...f, secondaryEndpoint: e.target.value }))} />
                                </div>
                            </div>
                            <div className="form-group">
                                <label className="form-label">研究目的</label>
                                <textarea id="proj-objective" className="form-textarea" placeholder="详细描述研究目的..." value={form.studyObjective} onChange={e => setForm(f => ({ ...f, studyObjective: e.target.value }))} style={{ minHeight: 80 }} />
                            </div>
                            <div className="form-group">
                                <label className="form-label">申办者</label>
                                <input id="proj-sponsor" className="form-input" placeholder="申办机构名称" value={form.sponsor} onChange={e => setForm(f => ({ ...f, sponsor: e.target.value }))} />
                            </div>
                            <div className="form-group">
                                <label className="form-label">项目标签</label>
                                <div className="tags-container" onClick={() => document.getElementById('tag-input').focus()}>
                                    {form.tags.map(tag => (
                                        <span key={tag} className="tag">
                                            {tag}
                                            <button className="tag-remove" onClick={() => removeTag(tag)}><X size={10} /></button>
                                        </span>
                                    ))}
                                    <input id="tag-input" className="tag-input" placeholder="输入标签后按回车" value={tagInput}
                                        onChange={e => setTagInput(e.target.value)}
                                        onKeyDown={e => { if (e.key === 'Enter') { e.preventDefault(); addTag() } }}
                                    />
                                </div>
                            </div>
                        </div>
                    )}

                    {step === 2 && (
                        <div>
                            <p style={{ color: 'var(--color-text-secondary)', fontSize: '0.875rem', marginBottom: 16 }}>
                                选择您的团队成员并为他们分配权限。您可以稍后在项目设置中修改。
                            </p>
                            <div className="search-input-wrapper" style={{ marginBottom: 12 }}>
                                <Search size={16} className="search-icon" />
                                <input className="form-input search-input" placeholder="搜索团队成员..." value={collabSearch} onChange={e => setCollabSearch(e.target.value)} />
                            </div>
                            <div style={{ display: 'flex', flexDirection: 'column', gap: 8, maxHeight: 320, overflowY: 'auto' }}>
                                {filteredUsers.map(user => {
                                    const dept = DEPARTMENTS[user.department]
                                    const selected = form.collaborators.some(c => c.userId === user.id)
                                    return (
                                        <div key={user.id}
                                            className={`card ${selected ? 'animate-glow' : ''}`}
                                            style={{ padding: '12px 16px', cursor: 'pointer', borderColor: selected ? 'var(--color-brand-primary)' : '', background: selected ? 'rgba(26,115,232,0.08)' : '' }}
                                            onClick={() => toggleCollaborator(user)}
                                        >
                                            <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                                                <div style={{ width: 32, height: 32, borderRadius: '50%', background: `${dept?.color}22`, border: `1.5px solid ${dept?.color}44`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '0.82rem', fontWeight: 700, color: dept?.color }}>
                                                    {user.name.charAt(0)}
                                                </div>
                                                <div style={{ flex: 1 }}>
                                                    <div style={{ fontWeight: 500, fontSize: '0.875rem' }}>{user.name}</div>
                                                    <div style={{ fontSize: '0.75rem', color: 'var(--color-text-muted)' }}>{dept?.label} · {user.email}</div>
                                                </div>
                                                <div style={{ width: 18, height: 18, borderRadius: '50%', border: `2px solid ${selected ? 'var(--color-brand-primary)' : 'var(--color-border)'}`, background: selected ? 'var(--color-brand-primary)' : 'transparent', transition: 'all 200ms' }}>
                                                    {selected && <div style={{ width: '100%', height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                                                        <svg width="10" height="10" viewBox="0 0 10 10"><path d="M2 5l2 2 4-4" stroke="white" strokeWidth="1.5" fill="none" strokeLinecap="round" /></svg>
                                                    </div>}
                                                </div>
                                            </div>
                                        </div>
                                    )
                                })}
                            </div>
                            {form.collaborators.length > 0 && (
                                <div style={{ marginTop: 12, padding: '10px 14px', background: 'rgba(26,115,232,0.06)', border: '1px solid var(--color-border)', borderRadius: 'var(--radius-md)', fontSize: '0.8rem', color: 'var(--color-text-secondary)' }}>
                                    已选择 {form.collaborators.length} 名协作者
                                </div>
                            )}
                        </div>
                    )}
                </div>

                <div className="modal-footer">
                    {step === 2 && <button className="btn btn-ghost" onClick={() => setStep(1)}>上一步</button>}
                    <button className="btn btn-ghost" onClick={onClose}>取消</button>
                    {step === 1 ? (
                        <button id="proj-next-btn" className="btn btn-primary" onClick={() => setStep(2)} disabled={!form.title || !form.trialPhase}>
                            下一步 <ChevronRight size={16} />
                        </button>
                    ) : (
                        <button id="proj-create-btn" className="btn btn-primary" onClick={handleSubmit}>
                            创建项目
                        </button>
                    )}
                </div>
            </div>
        </div>
    )
}

export default function ProjectsPage() {
    const navigate = useNavigate()
    const { currentUser } = useStore()
    const getUserProjects = useStore(s => s.getUserProjects)
    const setProjectStatus = useStore(s => s.setProjectStatus)
    const deleteProject = useStore(s => s.deleteProject)
    const projects = getUserProjects()

    const [search, setSearch] = useState('')
    const [filterStatus, setFilterStatus] = useState('all')
    const [filterPhase, setFilterPhase] = useState('all')
    const [showCreate, setShowCreate] = useState(false)

    const canCreate = useStore(s => s.hasPermission)('project.create')

    const filtered = projects.filter(p => {
        const matchSearch = !search || p.title.toLowerCase().includes(search.toLowerCase()) || p.indication?.toLowerCase().includes(search.toLowerCase()) || p.drugName?.toLowerCase().includes(search.toLowerCase())
        const matchStatus = filterStatus === 'all' || p.status === filterStatus
        const matchPhase = filterPhase === 'all' || p.trialPhase === filterPhase
        return matchSearch && matchStatus && matchPhase
    })

    return (
        <div className="page-content">
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 24 }}>
                <div>
                    <h2 style={{ marginBottom: 4 }}>项目管理</h2>
                    <p style={{ color: 'var(--color-text-muted)', fontSize: '0.875rem', margin: 0 }}>管理您的临床试验方案项目</p>
                </div>
                {canCreate && (
                    <button id="btn-create-project" className="btn btn-primary" onClick={() => setShowCreate(true)}>
                        <Plus size={16} /> 新建项目
                    </button>
                )}
            </div>

            {/* Filters */}
            <div style={{ display: 'flex', gap: 12, marginBottom: 24, flexWrap: 'wrap' }}>
                <div className="search-input-wrapper" style={{ flex: 1, minWidth: 240 }}>
                    <Search size={16} className="search-icon" style={{ position: 'absolute', left: 12, color: 'var(--color-text-muted)', pointerEvents: 'none' }} />
                    <input id="search-projects" className="form-input" style={{ paddingLeft: 40 }} placeholder="搜索项目名称、适应症、药物..." value={search} onChange={e => setSearch(e.target.value)} />
                </div>
                <select id="filter-status" className="form-select" style={{ width: 140 }} value={filterStatus} onChange={e => setFilterStatus(e.target.value)}>
                    <option value="all">所有状态</option>
                    {Object.entries(STATUS_CONFIG).map(([k, v]) => <option key={k} value={k}>{v.label}</option>)}
                </select>
                <select id="filter-phase" className="form-select" style={{ width: 140 }} value={filterPhase} onChange={e => setFilterPhase(e.target.value)}>
                    <option value="all">所有分期</option>
                    {TRIAL_PHASES.map(p => <option key={p} value={p}>{p}</option>)}
                </select>
            </div>

            {/* Projects Table */}
            <div className="table-container">
                <table>
                    <thead>
                        <tr>
                            <th>项目名称</th>
                            <th>分期</th>
                            <th>适应症</th>
                            <th>状态</th>
                            <th>完成度</th>
                            <th>协作者</th>
                            <th>更新时间</th>
                            <th>操作</th>
                        </tr>
                    </thead>
                    <tbody>
                        {filtered.map(project => {
                            const status = STATUS_CONFIG[project.status] || STATUS_CONFIG.draft
                            return (
                                <tr key={project.id} style={{ cursor: 'pointer' }} onClick={() => navigate(`/projects/${project.id}`)}>
                                    <td style={{ maxWidth: 280 }}>
                                        <div style={{ fontWeight: 600, color: 'var(--color-text-primary)', fontSize: '0.875rem', marginBottom: 4, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                                            {project.title}
                                        </div>
                                        <div style={{ display: 'flex', gap: 4, flexWrap: 'wrap' }}>
                                            {project.tags?.slice(0, 2).map(tag => <span key={tag} className="badge badge-blue" style={{ fontSize: '0.7rem' }}>{tag}</span>)}
                                        </div>
                                    </td>
                                    <td><span className="badge badge-blue">{project.trialPhase}</span></td>
                                    <td style={{ maxWidth: 150, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', fontSize: '0.85rem' }}>
                                        {project.indication || '-'}
                                    </td>
                                    <td><span className={`badge ${status.badgeClass}`}>{status.label}</span></td>
                                    <td style={{ minWidth: 120 }}>
                                        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                                            <div className="progress-bar" style={{ flex: 1 }}>
                                                <div className="progress-fill" style={{ width: `${project.progress}%` }} />
                                            </div>
                                            <span style={{ fontSize: '0.78rem', color: 'var(--color-brand-accent)', width: 32, textAlign: 'right' }}>{project.progress}%</span>
                                        </div>
                                    </td>
                                    <td>
                                        <div style={{ display: 'flex', gap: -4 }}>
                                            {(project.collaborators || []).slice(0, 3).map((c, i) => {
                                                const d = DEPARTMENTS[c.department]
                                                return (
                                                    <div key={c.userId} style={{ width: 22, height: 22, borderRadius: '50%', background: `${d?.color}22`, border: `1.5px solid ${d?.color}44`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '0.62rem', color: d?.color, marginLeft: i > 0 ? -5 : 0, fontWeight: 700 }}>
                                                        {d?.label?.charAt(0)}
                                                    </div>
                                                )
                                            })}
                                            <span style={{ fontSize: '0.75rem', color: 'var(--color-text-muted)', marginLeft: 6 }}>
                                                {(project.collaborators || []).length}人
                                            </span>
                                        </div>
                                    </td>
                                    <td style={{ fontSize: '0.8rem', color: 'var(--color-text-muted)', whiteSpace: 'nowrap' }}>
                                        {format(parseISO(project.updatedAt), 'MM-dd HH:mm')}
                                    </td>
                                    <td onClick={e => e.stopPropagation()}>
                                        <div style={{ display: 'flex', gap: 6 }}>
                                            <button className="btn btn-secondary btn-sm" onClick={() => navigate(`/projects/${project.id}`)}>查看</button>
                                            {(project.createdBy === currentUser.id || currentUser.role === 'admin') && (
                                                <button className="btn btn-danger btn-sm" onClick={() => { if (confirm('确定删除此项目?')) deleteProject(project.id) }}>删除</button>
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
                        <div className="empty-state-icon"><FolderOpen size={28} color="var(--color-brand-primary)" /></div>
                        <h4>未找到项目</h4>
                        <p>{search ? '请尝试不同的搜索词' : '点击「新建项目」创建您的第一个项目'}</p>
                    </div>
                )}
            </div>

            {showCreate && <CreateProjectModal onClose={() => setShowCreate(false)} />}
        </div>
    )
}
