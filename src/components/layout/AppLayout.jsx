// components/layout/AppLayout.jsx
import { useState } from 'react'
import { Outlet, NavLink, useNavigate } from 'react-router-dom'
import {
    LayoutDashboard, FolderOpen, Users, Settings, Bell, LogOut,
    ChevronDown, GitBranch, Menu, Moon, Sun, Sparkles, User, BookOpen
} from 'lucide-react'
import useStore, { DEPARTMENTS } from '../../store/useStore'
import { format } from 'date-fns'

function NotificationDropdown({ onClose }) {
    const { notifications, currentUser, markNotificationRead, markAllNotificationsRead } = useStore()
    const myNotifs = notifications.filter(n => n.userId === currentUser?.id).slice(0, 8)
    const unread = myNotifs.filter(n => !n.read)
    const typeIcon = (type) => type === 'agent' ? '🤖' : type === 'collaboration' ? '👥' : '📋'
    return (
        <>
            <div style={{ padding: '12px 16px', borderBottom: '1px solid var(--color-border)', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                <span style={{ fontWeight: 600, fontSize: '0.9rem', color: 'var(--color-text-primary)' }}>
                    通知 {unread.length > 0 && <span className="badge badge-blue" style={{ marginLeft: 6 }}>{unread.length}</span>}
                </span>
                {unread.length > 0 && (
                    <button className="btn btn-ghost btn-sm" onClick={() => { markAllNotificationsRead(); onClose() }}>全部已读</button>
                )}
            </div>
            <div style={{ maxHeight: 360, overflowY: 'auto' }}>
                {myNotifs.length === 0 ? (
                    <div style={{ padding: '24px 16px', textAlign: 'center', color: 'var(--color-text-muted)', fontSize: '0.875rem' }}>暂无通知</div>
                ) : myNotifs.map(n => (
                    <div key={n.id} className="dropdown-item" style={{ alignItems: 'flex-start', padding: '12px 16px', gap: 12, background: n.read ? '' : 'rgba(26,115,232,0.05)' }}
                        onClick={() => { markNotificationRead(n.id); onClose() }}>
                        <div style={{ fontSize: '1.1rem', flexShrink: 0, lineHeight: 1 }}>{typeIcon(n.type)}</div>
                        <div style={{ flex: 1, minWidth: 0 }}>
                            <div style={{ fontWeight: 500, fontSize: '0.83rem', color: 'var(--color-text-primary)', marginBottom: 3, display: 'flex', alignItems: 'center', gap: 6 }}>
                                {n.title}
                                {!n.read && <div className="status-dot status-dot-active" />}
                            </div>
                            <div style={{ fontSize: '0.75rem', color: 'var(--color-text-muted)', lineHeight: 1.5 }}>{n.message}</div>
                            <div style={{ fontSize: '0.7rem', color: 'var(--color-text-disabled)', marginTop: 3 }}>
                                {format(new Date(n.timestamp), 'MM-dd HH:mm')}
                            </div>
                        </div>
                    </div>
                ))}
            </div>
        </>
    )
}

export default function AppLayout() {
    const navigate = useNavigate()
    const { currentUser, logout, notifications, theme, toggleTheme } = useStore()
    const [showNotifications, setShowNotifications] = useState(false)
    const [showUserMenu, setShowUserMenu] = useState(false)

    const myUnreadCount = notifications.filter(n => n.userId === currentUser?.id && !n.read).length
    const dept = DEPARTMENTS[currentUser?.department]

    const handleLogout = () => { logout(); navigate('/login') }

    const navItems = [
        { to: '/dashboard', icon: <LayoutDashboard size={17} />, label: '控制台' },
        { to: '/projects', icon: <FolderOpen size={17} />, label: '项目管理' },
        { to: '/skills', icon: <BookOpen size={17} />, label: 'Skills管理' },
    ]
    const adminNavItems = [
        { to: '/users', icon: <Users size={17} />, label: '用户管理' },
    ]
    const bottomNavItems = [
        { to: '/settings', icon: <Settings size={17} />, label: '设置' },
    ]

    return (
        <div className="app-layout">
            {/* Sidebar */}
            <aside className="sidebar">
                <div className="sidebar-logo">
                    <div className="sidebar-logo-icon">
                        <Sparkles size={18} color="white" />
                    </div>
                    <div>
                        <div className="sidebar-logo-text">ProtocolAI</div>
                        <div className="sidebar-logo-sub">临床试验方案系统</div>
                    </div>
                </div>

                <nav className="sidebar-nav">
                    <div className="nav-section-title">主菜单</div>
                    {navItems.map(item => (
                        <NavLink key={item.to} to={item.to} className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}>
                            {item.icon}
                            <span>{item.label}</span>
                        </NavLink>
                    ))}

                    {currentUser?.role === 'admin' && (
                        <>
                            <div className="nav-section-title" style={{ marginTop: 12 }}>系统管理</div>
                            {adminNavItems.map(item => (
                                <NavLink key={item.to} to={item.to} className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}>
                                    {item.icon}
                                    <span>{item.label}</span>
                                </NavLink>
                            ))}
                        </>
                    )}

                    <div style={{ flex: 1 }} />
                    <div style={{ height: 1, background: 'rgba(255,255,255,0.08)', margin: '8px 0' }} />
                    {bottomNavItems.map(item => (
                        <NavLink key={item.to} to={item.to} className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}>
                            {item.icon}
                            <span>{item.label}</span>
                        </NavLink>
                    ))}
                </nav>

                <div className="sidebar-footer">
                    <div style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '4px' }}>
                        <div style={{ width: 32, height: 32, borderRadius: '50%', background: `${dept?.color}30`, border: `1.5px solid ${dept?.color}60`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '0.82rem', fontWeight: 700, color: dept?.color, flexShrink: 0 }}>
                            {currentUser?.name?.charAt(0) || '?'}
                        </div>
                        <div style={{ flex: 1, minWidth: 0 }}>
                            <div style={{ fontSize: '0.83rem', fontWeight: 600, color: '#e8f0fe', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{currentUser?.name}</div>
                            <div style={{ fontSize: '0.7rem', color: dept?.color || 'rgba(255,255,255,0.35)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{dept?.label}</div>
                        </div>
                        <button className="btn btn-ghost btn-icon" style={{ color: 'rgba(255,255,255,0.4)' }} onClick={handleLogout} title="退出登录">
                            <LogOut size={15} />
                        </button>
                    </div>
                </div>
            </aside>

            {/* Main */}
            <main className="main-content">
                <header className="page-header">
                    <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                        {dept && (
                            <span className="badge" style={{ borderColor: dept.color, color: dept.color, background: `${dept.color}15`, fontSize: '0.75rem' }}>
                                {dept.label}
                            </span>
                        )}
                    </div>

                    <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                        {/* Theme Toggle */}
                        <button id="btn-theme-toggle" className="btn btn-ghost btn-icon" onClick={toggleTheme} title={theme === 'dark' ? '切换亮色主题' : '切换暗色主题'}>
                            {theme === 'dark' ? <Sun size={17} /> : <Moon size={17} />}
                        </button>

                        {/* Notifications */}
                        <div style={{ position: 'relative' }}>
                            <button id="btn-notifications" className="btn btn-ghost btn-icon" onClick={() => { setShowNotifications(!showNotifications); setShowUserMenu(false) }} style={{ position: 'relative' }}>
                                <Bell size={17} />
                                {myUnreadCount > 0 && (
                                    <span style={{ position: 'absolute', top: 5, right: 5, width: 7, height: 7, borderRadius: '50%', background: 'var(--color-error)', border: '1.5px solid var(--color-bg-primary)' }} />
                                )}
                            </button>
                            {showNotifications && (
                                <>
                                    <div style={{ position: 'absolute', top: 'calc(100% + 8px)', right: 0, background: 'var(--color-bg-modal)', border: '1px solid var(--color-border-bright)', borderRadius: 'var(--radius-md)', boxShadow: 'var(--shadow-lg)', z: 300, width: 380, animation: 'slideUp 150ms ease', overflow: 'hidden', zIndex: 300 }}>
                                        <NotificationDropdown onClose={() => setShowNotifications(false)} />
                                    </div>
                                    <div style={{ position: 'fixed', inset: 0, zIndex: 200 }} onClick={() => setShowNotifications(false)} />
                                </>
                            )}
                        </div>

                        {/* User Menu */}
                        <div style={{ position: 'relative' }}>
                            <button id="btn-user-menu" className="btn btn-ghost" onClick={() => { setShowUserMenu(!showUserMenu); setShowNotifications(false) }} style={{ gap: 8, padding: '6px 10px' }}>
                                <div style={{ width: 26, height: 26, borderRadius: '50%', background: `${dept?.color}20`, border: `1.5px solid ${dept?.color}40`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '0.72rem', fontWeight: 700, color: dept?.color }}>
                                    {currentUser?.name?.charAt(0)}
                                </div>
                                <span style={{ fontSize: '0.875rem', fontWeight: 500 }}>{currentUser?.name}</span>
                                <ChevronDown size={14} />
                            </button>
                            {showUserMenu && (
                                <>
                                    <div className="dropdown-menu" style={{ right: 0, left: 'auto', minWidth: 200, zIndex: 300 }}>
                                        <div style={{ padding: '12px 16px', borderBottom: '1px solid var(--color-border)' }}>
                                            <div style={{ fontSize: '0.875rem', fontWeight: 600, color: 'var(--color-text-primary)' }}>{currentUser?.name}</div>
                                            <div style={{ fontSize: '0.75rem', color: 'var(--color-text-muted)' }}>{currentUser?.email}</div>
                                        </div>
                                        <button className="dropdown-item" onClick={() => { navigate('/settings'); setShowUserMenu(false) }}>
                                            <User size={14} /> 个人设置
                                        </button>
                                        <div className="dropdown-divider" />
                                        <button className="dropdown-item" style={{ color: 'var(--color-error)' }} onClick={handleLogout}>
                                            <LogOut size={14} /> 退出登录
                                        </button>
                                    </div>
                                    <div style={{ position: 'fixed', inset: 0, zIndex: 200 }} onClick={() => setShowUserMenu(false)} />
                                </>
                            )}
                        </div>
                    </div>
                </header>

                <div style={{ flex: 1 }}>
                    <Outlet />
                </div>
            </main>
        </div>
    )
}
