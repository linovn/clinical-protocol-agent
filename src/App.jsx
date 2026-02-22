// App.jsx — Root component with routing
import { Routes, Route, Navigate } from 'react-router-dom'
import useStore from './store/useStore'
import LoginPage from './pages/LoginPage'
import RegisterPage from './pages/RegisterPage'
import DashboardPage from './pages/DashboardPage'
import ProjectsPage from './pages/ProjectsPage'
import ProjectDetailPage from './pages/ProjectDetailPage'
import DeptInputPage from './pages/DeptInputPage'
import SkillsManagementPage from './pages/SkillsManagementPage'
import ProtocolPreviewPage from './pages/ProtocolPreviewPage'
import UserManagementPage from './pages/UserManagementPage'
import SettingsPage from './pages/SettingsPage'
import ChangelogPage from './pages/ChangelogPage'
import AppLayout from './components/layout/AppLayout'
import ToastContainer from './components/ui/ToastContainer'

function ProtectedRoute({ children }) {
    const isAuthenticated = useStore(s => s.isAuthenticated)
    return isAuthenticated ? children : <Navigate to="/login" replace />
}

function PublicRoute({ children }) {
    const isAuthenticated = useStore(s => s.isAuthenticated)
    return isAuthenticated ? <Navigate to="/dashboard" replace /> : children
}

function AdminRoute({ children }) {
    const currentUser = useStore(s => s.currentUser)
    if (!currentUser) return <Navigate to="/login" replace />
    if (currentUser.role !== 'admin') return <Navigate to="/dashboard" replace />
    return children
}

export default function App() {
    return (
        <>
            <Routes>
                <Route path="/login" element={<PublicRoute><LoginPage /></PublicRoute>} />
                <Route path="/register" element={<PublicRoute><RegisterPage /></PublicRoute>} />

                <Route path="/" element={<ProtectedRoute><AppLayout /></ProtectedRoute>}>
                    <Route index element={<Navigate to="/dashboard" replace />} />
                    <Route path="dashboard" element={<DashboardPage />} />
                    <Route path="projects" element={<ProjectsPage />} />
                    <Route path="projects/:projectId" element={<ProjectDetailPage />} />
                    <Route path="projects/:projectId/input" element={<DeptInputPage />} />
                    <Route path="projects/:projectId/preview" element={<ProtocolPreviewPage />} />
                    <Route path="projects/:projectId/changelog" element={<ChangelogPage />} />
                    <Route path="skills" element={<SkillsManagementPage />} />
                    <Route path="users" element={<AdminRoute><UserManagementPage /></AdminRoute>} />
                    <Route path="settings" element={<SettingsPage />} />
                </Route>

                <Route path="*" element={<Navigate to="/dashboard" replace />} />
            </Routes>
            <ToastContainer />
        </>
    )
}
