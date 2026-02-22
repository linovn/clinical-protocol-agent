// pages/ChangelogPage.jsx
import { useParams, useNavigate } from 'react-router-dom'
import { ArrowLeft, GitBranch, Bot, User, Clock, Edit3, Plus, Trash } from 'lucide-react'
import useStore, { DEPARTMENTS, PROTOCOL_SECTIONS } from '../store/useStore'
import { format, parseISO } from 'date-fns'
import { zhCN } from 'date-fns/locale'

function getSectionTitle(sectionId) {
    for (const section of PROTOCOL_SECTIONS) {
        for (const sub of section.subsections) {
            if (sub.id === sectionId) return sub.title
        }
        if (section.id === sectionId) return section.title
    }
    return sectionId
}

const ACTION_CONFIG = {
    create: { label: '新建', icon: <Plus size={12} />, color: '#34a853' },
    update: { label: '更新', icon: <Edit3 size={12} />, color: '#1a73e8' },
    delete: { label: '删除', icon: <Trash size={12} />, color: '#ea4335' },
}

export default function ChangelogPage() {
    const { projectId } = useParams()
    const navigate = useNavigate()
    const { getProjectById, getProjectChangelogs, getUserById } = useStore()

    const project = getProjectById(projectId)
    const changelogs = getProjectChangelogs(projectId)

    if (!project) {
        return (
            <div className="page-content empty-state">
                <h4>项目不存在</h4>
                <button className="btn btn-primary" onClick={() => navigate('/projects')}>返回项目列表</button>
            </div>
        )
    }

    // Group by date
    const grouped = {}
    changelogs.forEach(log => {
        const date = format(parseISO(log.timestamp), 'yyyy-MM-dd')
        if (!grouped[date]) grouped[date] = []
        grouped[date].push(log)
    })

    const sortedDates = Object.keys(grouped).sort((a, b) => b.localeCompare(a))

    return (
        <div>
            {/* Header */}
            <div style={{ padding: '24px 32px', borderBottom: '1px solid var(--color-border)' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
                    <button className="btn btn-ghost btn-icon" onClick={() => navigate(`/projects/${projectId}`)}>
                        <ArrowLeft size={18} />
                    </button>
                    <div>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 4 }}>
                            <GitBranch size={18} color="var(--color-brand-primary)" />
                            <h2 style={{ fontSize: '1.1rem' }}>修改记录</h2>
                        </div>
                        <p style={{ color: 'var(--color-text-muted)', fontSize: '0.85rem', margin: 0 }}>{project.title}</p>
                    </div>
                    <div className="ml-auto">
                        <span className="badge badge-blue">{changelogs.length} 条记录</span>
                    </div>
                </div>
            </div>

            <div className="page-content" style={{ maxWidth: 860 }}>
                {changelogs.length === 0 ? (
                    <div className="empty-state">
                        <div className="empty-state-icon"><GitBranch size={28} color="var(--color-brand-primary)" /></div>
                        <h4>暂无修改记录</h4>
                        <p>开始编辑方案内容后，所有修改将在此处记录</p>
                    </div>
                ) : (
                    sortedDates.map(date => (
                        <div key={date} style={{ marginBottom: 32 }}>
                            {/* Date Header */}
                            <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 16 }}>
                                <div style={{ padding: '4px 12px', background: 'rgba(26,115,232,0.1)', border: '1px solid var(--color-border)', borderRadius: 'var(--radius-full)', fontSize: '0.8rem', fontWeight: 600, color: 'var(--color-brand-accent)' }}>
                                    {format(parseISO(date), 'yyyy年MM月dd日 EEEE', { locale: zhCN })}
                                </div>
                                <div style={{ flex: 1, height: 1, background: 'var(--color-border)' }} />
                                <span style={{ fontSize: '0.78rem', color: 'var(--color-text-muted)' }}>{grouped[date].length} 条</span>
                            </div>

                            {/* Log Items */}
                            <div style={{ paddingLeft: 20, position: 'relative' }}>
                                <div style={{ position: 'absolute', left: 11, top: 0, bottom: 0, width: 1, background: 'var(--color-border)' }} />
                                {grouped[date].map(log => {
                                    const user = log.userId === 'agent' ? null : getUserById(log.userId)
                                    const dept = DEPARTMENTS[user?.department]
                                    const actionConf = ACTION_CONFIG[log.action] || ACTION_CONFIG.update
                                    const hasChange = log.before !== log.after

                                    return (
                                        <div key={log.id} className="changelog-item" style={{ paddingLeft: 32, position: 'relative', borderBottom: 'none', marginBottom: 20 }}>
                                            {/* Timeline dot */}
                                            <div style={{ position: 'absolute', left: -11, top: 4, width: 22, height: 22, borderRadius: '50%', background: log.isAgent ? 'rgba(26,115,232,0.2)' : `${dept?.color}20`, border: `2px solid ${log.isAgent ? 'var(--color-brand-primary)' : (dept?.color || 'var(--color-border)')}`, display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1 }}>
                                                {log.isAgent ? <Bot size={10} color="var(--color-brand-primary)" /> : <User size={10} color={dept?.color} />}
                                            </div>

                                            <div className="card" style={{ padding: '16px 20px' }}>
                                                <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', marginBottom: 10 }}>
                                                    <div>
                                                        <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 4 }}>
                                                            <span style={{ fontWeight: 600, color: 'var(--color-text-primary)', fontSize: '0.875rem' }}>
                                                                {log.isAgent ? '🤖 AI智能代理' : user?.name || '未知用户'}
                                                            </span>
                                                            <span className="badge" style={{ fontSize: '0.68rem', color: actionConf.color, borderColor: `${actionConf.color}40`, background: `${actionConf.color}10`, display: 'flex', alignItems: 'center', gap: 3 }}>
                                                                {actionConf.icon} {actionConf.label}
                                                            </span>
                                                            {log.isAgent && <span className="badge badge-blue" style={{ fontSize: '0.68rem' }}>自动</span>}
                                                        </div>
                                                        <div style={{ fontSize: '0.78rem', color: 'var(--color-text-muted)', display: 'flex', gap: 10 }}>
                                                            <span><Clock size={10} style={{ display: 'inline', marginRight: 3 }} />{format(parseISO(log.timestamp), 'HH:mm:ss')}</span>
                                                            <span>📄 {getSectionTitle(log.sectionId)}</span>
                                                            {dept && !log.isAgent && <span style={{ color: dept.color }}>{dept.label}</span>}
                                                        </div>
                                                    </div>
                                                </div>

                                                <div style={{ fontSize: '0.875rem', color: 'var(--color-text-secondary)', marginBottom: hasChange ? 12 : 0 }}>
                                                    {log.summary}
                                                </div>

                                                {hasChange && (
                                                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
                                                        <div>
                                                            <div style={{ fontSize: '0.7rem', color: 'var(--color-error)', fontWeight: 600, marginBottom: 6, textTransform: 'uppercase', letterSpacing: '0.05em' }}>修改前</div>
                                                            <div style={{
                                                                padding: '10px 12px',
                                                                background: 'rgba(234,67,53,0.05)',
                                                                border: '1px solid rgba(234,67,53,0.15)',
                                                                borderRadius: 'var(--radius-sm)',
                                                                fontSize: '0.8rem',
                                                                color: 'var(--color-text-muted)',
                                                                lineHeight: 1.6,
                                                                maxHeight: 100,
                                                                overflow: 'hidden',
                                                                position: 'relative',
                                                            }}>
                                                                {log.before ? (
                                                                    <span dangerouslySetInnerHTML={{ __html: log.before.replace(/<[^>]*>/g, '').slice(0, 200) + (log.before.length > 200 ? '...' : '') }} />
                                                                ) : (
                                                                    <span style={{ color: 'var(--color-text-disabled)', fontStyle: 'italic' }}>（原为空）</span>
                                                                )}
                                                            </div>
                                                        </div>
                                                        <div>
                                                            <div style={{ fontSize: '0.7rem', color: 'var(--color-success)', fontWeight: 600, marginBottom: 6, textTransform: 'uppercase', letterSpacing: '0.05em' }}>修改后</div>
                                                            <div style={{
                                                                padding: '10px 12px',
                                                                background: 'rgba(52,168,83,0.05)',
                                                                border: '1px solid rgba(52,168,83,0.15)',
                                                                borderRadius: 'var(--radius-sm)',
                                                                fontSize: '0.8rem',
                                                                color: 'var(--color-text-secondary)',
                                                                lineHeight: 1.6,
                                                                maxHeight: 100,
                                                                overflow: 'hidden',
                                                            }}>
                                                                <span dangerouslySetInnerHTML={{ __html: log.after.replace(/<[^>]*>/g, '').slice(0, 200) + (log.after.length > 200 ? '...' : '') }} />
                                                            </div>
                                                        </div>
                                                    </div>
                                                )}
                                            </div>
                                        </div>
                                    )
                                })}
                            </div>
                        </div>
                    ))
                )}
            </div>
        </div>
    )
}
