// pages/SettingsPage.jsx
import { useState } from 'react'
import { User, Lock, Bell, Shield, Save, Eye, EyeOff, CheckCircle } from 'lucide-react'
import useStore, { DEPARTMENTS, ROLES } from '../store/useStore'

function ProfileTab() {
    const { currentUser, updateProfile, showToast } = useStore()
    const [form, setForm] = useState({ name: currentUser.name, department: currentUser.department })

    const handleSave = () => {
        updateProfile(form)
        showToast('个人信息已更新', 'success')
    }

    const dept = DEPARTMENTS[currentUser.department]
    const role = ROLES[currentUser.role]

    return (
        <div>
            {/* Avatar Section */}
            <div style={{ display: 'flex', alignItems: 'center', gap: 20, marginBottom: 32 }}>
                <div style={{ width: 72, height: 72, borderRadius: '50%', background: `${dept?.color}20`, border: `3px solid ${dept?.color}44`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1.8rem', fontWeight: 700, color: dept?.color }}>
                    {currentUser.name.charAt(0)}
                </div>
                <div>
                    <h3 style={{ marginBottom: 4 }}>{currentUser.name}</h3>
                    <div style={{ display: 'flex', gap: 8 }}>
                        <span className="badge" style={{ borderColor: dept?.color, color: dept?.color, background: `${dept?.color}15` }}>{dept?.label}</span>
                        <span className="badge badge-blue">{role?.label}</span>
                    </div>
                    <p style={{ color: 'var(--color-text-muted)', fontSize: '0.85rem', marginTop: 4 }}>{currentUser.email}</p>
                </div>
            </div>

            <div className="card">
                <div className="card-header"><span className="card-title">基本信息</span></div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
                    <div className="form-group">
                        <label className="form-label">姓名</label>
                        <input id="settings-name" className="form-input" value={form.name} onChange={e => setForm(f => ({ ...f, name: e.target.value }))} />
                    </div>
                    <div className="form-group">
                        <label className="form-label">邮箱（不可修改）</label>
                        <input className="form-input" value={currentUser.email} disabled style={{ opacity: 0.6 }} />
                    </div>
                    <div className="form-group">
                        <label className="form-label">所属部门</label>
                        <select id="settings-dept" className="form-select" value={form.department} onChange={e => setForm(f => ({ ...f, department: e.target.value }))}>
                            {Object.values(DEPARTMENTS).map(d => <option key={d.id} value={d.id}>{d.label}</option>)}
                        </select>
                    </div>
                    <div className="form-group">
                        <label className="form-label">角色（不可修改）</label>
                        <input className="form-input" value={role?.label || currentUser.role} disabled style={{ opacity: 0.6 }} />
                    </div>
                    <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
                        <button id="save-profile-btn" className="btn btn-primary" onClick={handleSave}>
                            <Save size={15} /> 保存修改
                        </button>
                    </div>
                </div>
            </div>
        </div>
    )
}

function SecurityTab() {
    const { changePassword, showToast } = useStore()
    const [form, setForm] = useState({ old: '', new: '', confirm: '' })
    const [showPwds, setShowPwds] = useState({ old: false, new: false, confirm: false })
    const [error, setError] = useState('')
    const [success, setSuccess] = useState(false)

    const handleSave = () => {
        setError('')
        setSuccess(false)
        if (!form.old || !form.new) { setError('请填写所有密码字段'); return }
        if (form.new !== form.confirm) { setError('两次新密码不一致'); return }
        if (form.new.length < 6) { setError('新密码至少6个字符'); return }

        const result = changePassword(form.old, form.new)
        if (result.success) {
            setSuccess(true)
            setForm({ old: '', new: '', confirm: '' })
            showToast('密码修改成功', 'success')
        } else {
            setError(result.error)
        }
    }

    const PwdInput = ({ id, placeholder, field }) => (
        <div style={{ position: 'relative' }}>
            <input id={id} type={showPwds[field] ? 'text' : 'password'} className="form-input" placeholder={placeholder} value={form[field]} onChange={e => setForm(f => ({ ...f, [field]: e.target.value }))} style={{ paddingRight: 44 }} />
            <button type="button" onClick={() => setShowPwds(p => ({ ...p, [field]: !p[field] }))} style={{ position: 'absolute', right: 12, top: '50%', transform: 'translateY(-50%)', background: 'none', border: 'none', cursor: 'pointer', color: 'var(--color-text-muted)', display: 'flex' }}>
                {showPwds[field] ? <EyeOff size={16} /> : <Eye size={16} />}
            </button>
        </div>
    )

    return (
        <div>
            <div className="card">
                <div className="card-header"><span className="card-title">修改密码</span></div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
                    <div className="form-group">
                        <label className="form-label">当前密码</label>
                        <PwdInput id="old-pwd" placeholder="输入当前密码" field="old" />
                    </div>
                    <div className="form-group">
                        <label className="form-label">新密码</label>
                        <PwdInput id="new-pwd" placeholder="至少6个字符" field="new" />
                    </div>
                    <div className="form-group">
                        <label className="form-label">确认新密码</label>
                        <PwdInput id="confirm-pwd" placeholder="再次输入新密码" field="confirm" />
                    </div>
                    {error && <div className="form-error">{error}</div>}
                    {success && (
                        <div style={{ display: 'flex', alignItems: 'center', gap: 8, color: 'var(--color-success)', fontSize: '0.875rem', padding: '10px 14px', background: 'rgba(52,168,83,0.08)', border: '1px solid rgba(52,168,83,0.2)', borderRadius: 'var(--radius-md)' }}>
                            <CheckCircle size={16} /> 密码修改成功！
                        </div>
                    )}
                    <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
                        <button id="change-pwd-btn" className="btn btn-primary" onClick={handleSave}>
                            <Lock size={15} /> 修改密码
                        </button>
                    </div>
                </div>
            </div>

            <div className="card" style={{ marginTop: 20 }}>
                <div className="card-header"><span className="card-title">权限概览</span></div>
                <div>
                    {ROLES[useStore.getState().currentUser.role]?.permissions?.map(p => (
                        <div key={p} style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '8px 0', borderBottom: '1px solid rgba(26,115,232,0.06)', fontSize: '0.875rem' }}>
                            <CheckCircle size={14} color="var(--color-success)" />
                            <span style={{ color: 'var(--color-text-secondary)' }}>{p === '*' ? '全部权限（管理员）' : p}</span>
                        </div>
                    ))}
                </div>
            </div>
        </div>
    )
}

function SystemTab() {
    const { currentUser } = useStore()
    const dept = DEPARTMENTS[currentUser.department]

    const systemInfo = [
        { label: '应用版本', value: 'v1.0.0' },
        { label: '数据存储', value: '本地浏览器存储 (LocalStorage)' },
        { label: 'AI引擎', value: 'ProtocolAI Agent v2.1' },
        { label: '支持部门', value: Object.values(DEPARTMENTS).map(d => d.label).join(' · ') },
        { label: '方案模板', value: 'ICH E6(R3) / ICH E8(R1) 标准' },
        { label: '实时协作', value: '多用户同步（模拟）' },
    ]

    return (
        <div>
            <div className="card">
                <div className="card-header"><span className="card-title">系统信息</span></div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                    {systemInfo.map(item => (
                        <div key={item.label} style={{ display: 'flex', alignItems: 'flex-start', gap: 16, padding: '10px 0', borderBottom: '1px solid rgba(26,115,232,0.06)' }}>
                            <div style={{ width: 160, fontSize: '0.8rem', color: 'var(--color-text-muted)', fontWeight: 500, flexShrink: 0 }}>{item.label}</div>
                            <div style={{ fontSize: '0.875rem', color: 'var(--color-text-secondary)' }}>{item.value}</div>
                        </div>
                    ))}
                </div>
            </div>

            <div className="card" style={{ marginTop: 20 }}>
                <div className="card-header"><span className="card-title">AI技能配置</span></div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                    {Object.values(DEPARTMENTS).map(d => (
                        <div key={d.id} style={{ display: 'flex', alignItems: 'flex-start', gap: 12, padding: '12px 16px', background: 'rgba(26,115,232,0.03)', border: '1px solid rgba(26,115,232,0.06)', borderRadius: 'var(--radius-md)' }}>
                            <div style={{ width: 8, height: 8, borderRadius: '50%', background: d.color, flexShrink: 0, marginTop: 6 }} />
                            <div>
                                <div style={{ fontWeight: 600, fontSize: '0.85rem', color: d.color, marginBottom: 4 }}>{d.label} Skill</div>
                                <div style={{ fontSize: '0.78rem', color: 'var(--color-text-muted)', lineHeight: 1.6 }}>
                                    {d.id === 'medical' && '临床医学 · 研究设计 · 入排标准 · 终点评估'}
                                    {d.id === 'operations' && '项目管理 · 访视设计 · 多中心协调 · 质量控制'}
                                    {d.id === 'statistics' && '统计方法 · 样本量计算 · 随机化设计 · 期中分析'}
                                    {d.id === 'pharmacology' && '药理机制 · 药代动力学 · 剂量设计 · 药物相互作用'}
                                    {d.id === 'translational' && '生物标志物 · 精准医学 · 转化研究 · 探索性设计'}
                                    {d.id === 'pharmacovigilance' && '不良事件 · 安全性报告 · DSMB · 风险管理'}
                                    {d.id === 'writing' && 'ICH规范 · 格式统一 · 内容整合 · 逻辑优化'}
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            </div>
        </div>
    )
}

export default function SettingsPage() {
    const [activeTab, setActiveTab] = useState('profile')

    const tabs = [
        { id: 'profile', label: '个人信息', icon: <User size={15} /> },
        { id: 'security', label: '安全设置', icon: <Lock size={15} /> },
        { id: 'system', label: '系统信息', icon: <Shield size={15} /> },
    ]

    return (
        <div className="page-content">
            <div style={{ marginBottom: 24 }}>
                <h2 style={{ marginBottom: 4 }}>设置</h2>
                <p style={{ color: 'var(--color-text-muted)', fontSize: '0.875rem', margin: 0 }}>管理您的账号设置和系统配置</p>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '220px 1fr', gap: 24 }}>
                {/* Sidebar */}
                <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
                    {tabs.map(tab => (
                        <button key={tab.id} id={`settings-tab-${tab.id}`} className={`nav-item ${activeTab === tab.id ? 'active' : ''}`} onClick={() => setActiveTab(tab.id)} style={{ width: '100%', cursor: 'pointer', background: 'none', border: '1px solid transparent', textAlign: 'left' }}>
                            {tab.icon} {tab.label}
                        </button>
                    ))}
                </div>

                {/* Content */}
                <div>
                    {activeTab === 'profile' && <ProfileTab />}
                    {activeTab === 'security' && <SecurityTab />}
                    {activeTab === 'system' && <SystemTab />}
                </div>
            </div>
        </div>
    )
}
