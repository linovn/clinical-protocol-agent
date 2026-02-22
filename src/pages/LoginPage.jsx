// pages/LoginPage.jsx
import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Eye, EyeOff, Sparkles, Mail, Lock, ArrowRight } from 'lucide-react'
import useStore from '../store/useStore'

export default function LoginPage() {
    const navigate = useNavigate()
    const login = useStore(s => s.login)
    const [form, setForm] = useState({ email: '', password: '' })
    const [showPwd, setShowPwd] = useState(false)
    const [error, setError] = useState('')
    const [loading, setLoading] = useState(false)

    const handleSubmit = async (e) => {
        e.preventDefault()
        setError('')
        if (!form.email || !form.password) {
            setError('请填写邮箱和密码')
            return
        }
        setLoading(true)
        await new Promise(r => setTimeout(r, 600)) // simulate network
        const result = login(form.email, form.password)
        setLoading(false)
        if (result.success) {
            navigate('/dashboard')
        } else {
            setError(result.error)
        }
    }

    const quickLogin = (email, password) => {
        setForm({ email, password })
    }

    return (
        <div className="auth-page">
            {/* Background glows */}
            <div className="auth-bg-glow" style={{ top: '10%', left: '20%' }} />
            <div className="auth-bg-glow" style={{ bottom: '10%', right: '20%', width: 400, height: 400, background: 'radial-gradient(circle, rgba(64, 196, 255, 0.08) 0%, transparent 70%)' }} />

            {/* Grid background */}
            <div style={{
                position: 'absolute', inset: 0, zIndex: 0,
                backgroundImage: `radial-gradient(rgba(26,115,232,0.08) 1px, transparent 1px)`,
                backgroundSize: '32px 32px',
            }} />

            <div className="auth-card animate-fade-in">
                <div className="auth-logo">
                    <div className="auth-logo-icon">
                        <Sparkles size={28} color="white" />
                    </div>
                    <div>
                        <h1 style={{ fontSize: '1.6rem', marginBottom: 4, background: 'linear-gradient(135deg, #e8f0fe 0%, #8ab4f8 100%)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>
                            ProtocolAI
                        </h1>
                        <p style={{ fontSize: '0.85rem', color: 'var(--color-text-muted)', margin: 0 }}>
                            临床试验方案协作生成系统
                        </p>
                    </div>
                </div>

                <form onSubmit={handleSubmit}>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
                        <div className="form-group">
                            <label className="form-label">
                                <Mail size={14} /> 邮箱地址
                            </label>
                            <input
                                id="email-input"
                                type="email"
                                className="form-input"
                                placeholder="请输入邮箱"
                                value={form.email}
                                onChange={e => setForm(f => ({ ...f, email: e.target.value }))}
                                autoFocus
                            />
                        </div>

                        <div className="form-group">
                            <label className="form-label">
                                <Lock size={14} /> 密码
                            </label>
                            <div style={{ position: 'relative' }}>
                                <input
                                    id="password-input"
                                    type={showPwd ? 'text' : 'password'}
                                    className="form-input"
                                    placeholder="请输入密码"
                                    value={form.password}
                                    onChange={e => setForm(f => ({ ...f, password: e.target.value }))}
                                    style={{ paddingRight: 44 }}
                                />
                                <button
                                    type="button"
                                    onClick={() => setShowPwd(!showPwd)}
                                    style={{ position: 'absolute', right: 12, top: '50%', transform: 'translateY(-50%)', background: 'none', border: 'none', cursor: 'pointer', color: 'var(--color-text-muted)', display: 'flex' }}
                                >
                                    {showPwd ? <EyeOff size={16} /> : <Eye size={16} />}
                                </button>
                            </div>
                        </div>

                        {error && (
                            <div className="form-error" style={{ padding: '10px 14px', background: 'rgba(234,67,53,0.1)', borderRadius: 'var(--radius-md)', border: '1px solid rgba(234,67,53,0.2)' }}>
                                {error}
                            </div>
                        )}

                        <button id="login-btn" type="submit" className="btn btn-primary btn-lg" disabled={loading} style={{ marginTop: 4 }}>
                            {loading ? (
                                <><div className="loading-spinner" style={{ width: 16, height: 16 }} /> 登录中...</>
                            ) : (
                                <>登录系统 <ArrowRight size={16} /></>
                            )}
                        </button>
                    </div>
                </form>

                <div className="divider" />

                {/* Quick Login Demo */}
                <div style={{ marginBottom: 16 }}>
                    <p style={{ fontSize: '0.78rem', color: 'var(--color-text-muted)', marginBottom: 10, textAlign: 'center' }}>
                        演示账号快速登录
                    </p>
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
                        {[
                            { label: '管理员', email: 'admin@protocolai.com', pwd: 'Admin@123', color: '#1a73e8' },
                            { label: '医学写作', email: 'writer@protocolai.com', pwd: 'Writer@123', color: '#00bcd4' },
                            { label: '医学部', email: 'medical@protocolai.com', pwd: 'Medical@123', color: '#4caf50' },
                            { label: '统计部', email: 'stats@protocolai.com', pwd: 'Stats@123', color: '#9c27b0' },
                        ].map(acc => (
                            <button
                                key={acc.email}
                                type="button"
                                className="btn btn-ghost"
                                onClick={() => quickLogin(acc.email, acc.pwd)}
                                style={{ fontSize: '0.78rem', justifyContent: 'center', borderColor: `${acc.color}33`, color: acc.color }}
                            >
                                {acc.label}
                            </button>
                        ))}
                    </div>
                </div>

                <p style={{ textAlign: 'center', fontSize: '0.85rem', color: 'var(--color-text-muted)' }}>
                    还没有账号？{' '}
                    <Link to="/register" style={{ color: 'var(--color-brand-accent)', fontWeight: 500 }}>
                        立即注册
                    </Link>
                </p>
            </div>
        </div>
    )
}
