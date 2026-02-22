// pages/RegisterPage.jsx
import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Sparkles, ArrowLeft } from 'lucide-react'
import useStore from '../store/useStore'
import { DEPARTMENTS, ROLES } from '../store/useStore'

export default function RegisterPage() {
    const navigate = useNavigate()
    const register = useStore(s => s.register)
    const [form, setForm] = useState({ name: '', email: '', password: '', confirmPwd: '', department: 'medical', role: 'contributor' })
    const [error, setError] = useState('')
    const [loading, setLoading] = useState(false)

    const handleSubmit = async (e) => {
        e.preventDefault()
        setError('')
        if (!form.name || !form.email || !form.password) { setError('请填写所有必填字段'); return }
        if (form.password !== form.confirmPwd) { setError('两次密码不一致'); return }
        if (form.password.length < 6) { setError('密码至少需要6个字符'); return }

        setLoading(true)
        await new Promise(r => setTimeout(r, 600))
        const result = register(form)
        setLoading(false)

        if (result.success) {
            navigate('/login')
        } else {
            setError(result.error)
        }
    }

    return (
        <div className="auth-page">
            <div className="auth-bg-glow" style={{ top: '10%', left: '20%' }} />
            <div style={{
                position: 'absolute', inset: 0, zIndex: 0,
                backgroundImage: `radial-gradient(rgba(26,115,232,0.08) 1px, transparent 1px)`,
                backgroundSize: '32px 32px',
            }} />

            <div className="auth-card animate-fade-in" style={{ maxWidth: 520 }}>
                <div className="auth-logo">
                    <div className="auth-logo-icon">
                        <Sparkles size={28} color="white" />
                    </div>
                    <div>
                        <h1 style={{ fontSize: '1.5rem', marginBottom: 4 }}>注册账号</h1>
                        <p style={{ fontSize: '0.85rem', color: 'var(--color-text-muted)', margin: 0 }}>创建您的 ProtocolAI 账号</p>
                    </div>
                </div>

                <form onSubmit={handleSubmit}>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
                        <div className="grid-2">
                            <div className="form-group">
                                <label className="form-label">姓名 <span className="required">*</span></label>
                                <input id="reg-name" className="form-input" placeholder="请输入姓名" value={form.name} onChange={e => setForm(f => ({ ...f, name: e.target.value }))} />
                            </div>
                            <div className="form-group">
                                <label className="form-label">所属部门 <span className="required">*</span></label>
                                <select id="reg-dept" className="form-select" value={form.department} onChange={e => setForm(f => ({ ...f, department: e.target.value }))}>
                                    {Object.values(DEPARTMENTS).map(d => (
                                        <option key={d.id} value={d.id}>{d.label}</option>
                                    ))}
                                </select>
                            </div>
                        </div>

                        <div className="form-group">
                            <label className="form-label">邮箱地址 <span className="required">*</span></label>
                            <input id="reg-email" type="email" className="form-input" placeholder="请输入邮箱" value={form.email} onChange={e => setForm(f => ({ ...f, email: e.target.value }))} />
                        </div>

                        <div className="form-group">
                            <label className="form-label">申请角色</label>
                            <select id="reg-role" className="form-select" value={form.role} onChange={e => setForm(f => ({ ...f, role: e.target.value }))}>
                                {Object.entries(ROLES).filter(([id]) => id !== 'admin').map(([id, r]) => (
                                    <option key={id} value={id}>{r.label}</option>
                                ))}
                            </select>
                        </div>

                        <div className="grid-2">
                            <div className="form-group">
                                <label className="form-label">密码 <span className="required">*</span></label>
                                <input id="reg-pwd" type="password" className="form-input" placeholder="至少6个字符" value={form.password} onChange={e => setForm(f => ({ ...f, password: e.target.value }))} />
                            </div>
                            <div className="form-group">
                                <label className="form-label">确认密码 <span className="required">*</span></label>
                                <input id="reg-pwd2" type="password" className="form-input" placeholder="再次输入密码" value={form.confirmPwd} onChange={e => setForm(f => ({ ...f, confirmPwd: e.target.value }))} />
                            </div>
                        </div>

                        {error && (
                            <div className="form-error" style={{ padding: '10px 14px', background: 'rgba(234,67,53,0.1)', borderRadius: 'var(--radius-md)', border: '1px solid rgba(234,67,53,0.2)' }}>
                                {error}
                            </div>
                        )}

                        <button id="register-btn" type="submit" className="btn btn-primary btn-lg" disabled={loading} style={{ marginTop: 4 }}>
                            {loading ? <><div className="loading-spinner" style={{ width: 16, height: 16 }} /> 注册中...</> : '创建账号'}
                        </button>
                    </div>
                </form>

                <div className="divider" />
                <p style={{ textAlign: 'center', fontSize: '0.85rem', color: 'var(--color-text-muted)' }}>
                    已有账号？{' '}
                    <Link to="/login" style={{ color: 'var(--color-brand-accent)', fontWeight: 500, display: 'inline-flex', alignItems: 'center', gap: 4 }}>
                        <ArrowLeft size={14} /> 返回登录
                    </Link>
                </p>
            </div>
        </div>
    )
}
