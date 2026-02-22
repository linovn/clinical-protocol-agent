// pages/DashboardPage.jsx
import { useNavigate } from 'react-router-dom'
import { FolderOpen, Users, FileText, Activity, TrendingUp, Clock, CheckCircle, AlertCircle, Plus, ArrowRight, Bot } from 'lucide-react'
import useStore, { DEPARTMENTS } from '../store/useStore'
import { format, formatDistanceToNow, parseISO } from 'date-fns'
import { zhCN } from 'date-fns/locale'

const STATUS_CONFIG = {
    draft: { label: '草稿', color: '#fbbc04', badgeClass: 'badge-yellow' },
    in_progress: { label: '进行中', color: '#1a73e8', badgeClass: 'badge-blue' },
    review: { label: '审阅中', color: '#9c27b0', badgeClass: 'badge-purple' },
    completed: { label: '已完成', color: '#34a853', badgeClass: 'badge-green' },
    archived: { label: '已归档', color: '#5f7e9a', badgeClass: 'badge-blue' },
}

function StatCard({ icon, label, value, change, changeDir, color }) {
    return (
        <div className="stat-card">
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                <div style={{ width: 40, height: 40, borderRadius: 'var(--radius-md)', background: `${color}20`, border: `1px solid ${color}40`, display: 'flex', alignItems: 'center', justifyContent: 'center', color }}>
                    {icon}
                </div>
            </div>
            <div className="stat-value">{value}</div>
            <div className="stat-label">{label}</div>
            {change && (
                <div className={`stat-change ${changeDir}`}>
                    <TrendingUp size={12} /> {change}
                </div>
            )}
        </div>
    )
}

function ProjectCard({ project, onClick }) {
    const users = useStore(s => s.users)
    const status = STATUS_CONFIG[project.status] || STATUS_CONFIG.draft
    const dept = DEPARTMENTS[project.createdBy ? users.find(u => u.id === project.createdBy)?.department : 'writing']

    return (
        <div className="card" style={{ cursor: 'pointer', padding: '20px' }} onClick={onClick}>
            <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', marginBottom: 12 }}>
                <span className={`badge ${status.badgeClass}`}>{status.label}</span>
                <span style={{ fontSize: '0.75rem', color: 'var(--color-text-muted)' }}>
                    <Clock size={12} style={{ display: 'inline', marginRight: 4, verticalAlign: 'middle' }} />
                    {formatDistanceToNow(parseISO(project.updatedAt), { locale: zhCN, addSuffix: true })}
                </span>
            </div>

            <h4 style={{ fontSize: '0.9rem', marginBottom: 8, lineHeight: 1.4, color: 'var(--color-text-primary)' }}>
                {project.title}
            </h4>

            <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginBottom: 12 }}>
                <span className="badge badge-blue">{project.trialPhase}</span>
                <span className="badge badge-cyan">{project.indication ? project.indication.slice(0, 12) + (project.indication.length > 12 ? '...' : '') : ''}</span>
            </div>

            <div style={{ marginBottom: 12 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 4, fontSize: '0.75rem', color: 'var(--color-text-muted)' }}>
                    <span>方案完成度</span>
                    <span style={{ fontWeight: 600, color: 'var(--color-brand-accent)' }}>{project.progress}%</span>
                </div>
                <div className="progress-bar">
                    <div className="progress-fill" style={{ width: `${project.progress}%` }} />
                </div>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                <div style={{ display: 'flex', gap: -4 }}>
                    {(project.collaborators || []).slice(0, 4).map((c, i) => {
                        const u = users.find(u => u.id === c.userId)
                        const d = DEPARTMENTS[c.department]
                        return (
                            <div key={c.userId} style={{ width: 24, height: 24, borderRadius: '50%', background: `${d?.color}22`, border: `1.5px solid ${d?.color}66`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '0.65rem', color: d?.color, fontWeight: 700, marginLeft: i > 0 ? -6 : 0 }}>
                                {u?.name?.charAt(0) || '?'}
                            </div>
                        )
                    })}
                    {(project.collaborators || []).length > 4 && (
                        <div style={{ width: 24, height: 24, borderRadius: '50%', background: 'rgba(26,115,232,0.1)', border: '1.5px solid rgba(26,115,232,0.3)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '0.62rem', color: 'var(--color-brand-accent)', marginLeft: -6 }}>
                            +{(project.collaborators || []).length - 4}
                        </div>
                    )}
                </div>
                <ArrowRight size={14} color="var(--color-text-muted)" />
            </div>
        </div>
    )
}

export default function DashboardPage() {
    const navigate = useNavigate()
    const { currentUser, users, notifications } = useStore()
    const getUserProjects = useStore(s => s.getUserProjects)
    const projects = getUserProjects()

    const stats = {
        total: projects.length,
        inProgress: projects.filter(p => p.status === 'in_progress').length,
        completed: projects.filter(p => p.status === 'completed').length,
        team: users.filter(u => u.status === 'active').length,
    }

    const recentProjects = [...projects].sort((a, b) => new Date(b.updatedAt) - new Date(a.updatedAt)).slice(0, 4)

    const myNotifs = notifications.filter(n => n.userId === currentUser.id && !n.read).slice(0, 5)

    const dept = DEPARTMENTS[currentUser.department]

    return (
        <div className="page-content">
            {/* Welcome Banner */}
            <div style={{
                background: 'linear-gradient(135deg, #0d1f35 0%, #1a2a40 50%, #0d1f35 100%)',
                border: '1px solid var(--color-border-bright)',
                borderRadius: 'var(--radius-xl)',
                padding: '32px 40px',
                marginBottom: 32,
                position: 'relative',
                overflow: 'hidden',
            }}>
                <div style={{ position: 'absolute', top: '-40%', right: '-5%', width: 300, height: 300, background: 'radial-gradient(circle, rgba(26,115,232,0.12) 0%, transparent 70%)' }} />
                <div style={{ position: 'absolute', bottom: '-40%', left: '20%', width: 200, height: 200, background: 'radial-gradient(circle, rgba(64,196,255,0.08) 0%, transparent 70%)' }} />

                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', position: 'relative' }}>
                    <div>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 8 }}>
                            <span className="badge" style={{ borderColor: dept?.color, color: dept?.color, background: `${dept?.color}15` }}>
                                {dept?.label}
                            </span>
                            <span className="badge badge-blue" style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
                                <Bot size={11} /> AI辅助已激活
                            </span>
                        </div>
                        <h2 style={{ fontSize: '1.6rem', marginBottom: 8, background: 'linear-gradient(135deg, #e8f0fe 0%, #8ab4f8 100%)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>
                            欢迎回来，{currentUser.name} 👋
                        </h2>
                        <p style={{ color: 'var(--color-text-secondary)', fontSize: '0.9rem', margin: 0 }}>
                            今天是 {format(new Date(), 'yyyy年MM月dd日 EEEE', { locale: zhCN })}，您有 {projects.filter(p => p.status === 'in_progress').length} 个进行中的项目
                        </p>
                    </div>
                    <button id="btn-new-project" className="btn btn-primary btn-lg" onClick={() => navigate('/projects')}>
                        <Plus size={18} /> 新建项目
                    </button>
                </div>
            </div>

            {/* Stats Row */}
            <div className="grid-4" style={{ marginBottom: 32 }}>
                <StatCard icon={<FolderOpen size={18} />} label="我的项目" value={stats.total} color="#1a73e8" />
                <StatCard icon={<Activity size={18} />} label="进行中" value={stats.inProgress} color="#00bcd4" />
                <StatCard icon={<CheckCircle size={18} />} label="已完成" value={stats.completed} color="#34a853" />
                <StatCard icon={<Users size={18} />} label="团队成员" value={stats.team} color="#9c27b0" />
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 340px', gap: 24 }}>
                {/* Recent Projects */}
                <div>
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 16 }}>
                        <h3 style={{ fontSize: '1rem' }}>最近项目</h3>
                        <button className="btn btn-ghost btn-sm" onClick={() => navigate('/projects')}>
                            查看全部 <ArrowRight size={14} />
                        </button>
                    </div>
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
                        {recentProjects.map(p => (
                            <ProjectCard key={p.id} project={p} onClick={() => navigate(`/projects/${p.id}`)} />
                        ))}
                        {recentProjects.length === 0 && (
                            <div className="card" style={{ gridColumn: '1/-1' }}>
                                <div className="empty-state">
                                    <div className="empty-state-icon"><FolderOpen size={28} color="var(--color-brand-primary)" /></div>
                                    <h4>暂无项目</h4>
                                    <p>点击「新建项目」开始您的第一个临床试验方案</p>
                                    <button className="btn btn-primary" onClick={() => navigate('/projects')}>
                                        <Plus size={16} /> 新建项目
                                    </button>
                                </div>
                            </div>
                        )}
                    </div>
                </div>

                {/* Right Panel: Notifications + Activity */}
                <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
                    {/* Notifications */}
                    <div className="card" style={{ padding: 0, overflow: 'hidden' }}>
                        <div className="card-header" style={{ padding: '16px 20px', marginBottom: 0 }}>
                            <span className="card-title" style={{ fontSize: '0.9rem' }}>未读通知</span>
                            <span className="badge badge-blue">{myNotifs.length}</span>
                        </div>
                        <div style={{ padding: '8px 0' }}>
                            {myNotifs.length === 0 ? (
                                <div style={{ padding: '20px', textAlign: 'center', color: 'var(--color-text-muted)', fontSize: '0.85rem' }}>
                                    暂无未读通知
                                </div>
                            ) : myNotifs.map(n => (
                                <div key={n.id} style={{ padding: '12px 20px', borderBottom: '1px solid rgba(26,115,232,0.06)', display: 'flex', gap: 10 }}>
                                    <div style={{ fontSize: '1rem', lineHeight: 1, flexShrink: 0, marginTop: 2 }}>
                                        {n.type === 'agent' ? '🤖' : n.type === 'collaboration' ? '👥' : '📋'}
                                    </div>
                                    <div>
                                        <div style={{ fontSize: '0.82rem', fontWeight: 500, color: 'var(--color-text-primary)', marginBottom: 2 }}>{n.title}</div>
                                        <div style={{ fontSize: '0.75rem', color: 'var(--color-text-muted)', lineHeight: 1.5 }}>{n.message}</div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>

                    {/* Quick Actions */}
                    <div className="card">
                        <div className="card-header"><span className="card-title" style={{ fontSize: '0.9rem' }}>快速操作</span></div>
                        <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                            {[
                                { icon: <Plus size={15} />, label: '创建新项目', action: () => navigate('/projects'), color: '#1a73e8' },
                                { icon: <FileText size={15} />, label: '查看所有项目', action: () => navigate('/projects'), color: '#00bcd4' },
                                { icon: <Bot size={15} />, label: 'AI智能辅助', action: () => navigate('/projects'), color: '#9c27b0' },
                            ].map((item, i) => (
                                <button key={i} className="btn btn-ghost" style={{ justifyContent: 'flex-start', gap: 10, color: item.color, borderColor: `${item.color}22` }} onClick={item.action}>
                                    {item.icon} {item.label}
                                </button>
                            ))}
                        </div>
                    </div>
                </div>
            </div>
        </div>
    )
}
