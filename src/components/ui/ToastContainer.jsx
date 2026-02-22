// components/ui/ToastContainer.jsx
import { CheckCircle, XCircle, AlertTriangle, Info, X } from 'lucide-react'
import useStore from '../../store/useStore'

export default function ToastContainer() {
    const { toast, showToast } = useStore()

    if (!toast) return null

    const icons = {
        success: <CheckCircle size={18} color="var(--color-success)" />,
        error: <XCircle size={18} color="var(--color-error)" />,
        warning: <AlertTriangle size={18} color="var(--color-warning)" />,
        info: <Info size={18} color="var(--color-info)" />,
    }

    return (
        <div className="toast-container">
            <div className={`toast toast-${toast.type}`}>
                {icons[toast.type]}
                <span style={{ flex: 1, fontSize: '0.875rem', color: 'var(--color-text-primary)' }}>{toast.message}</span>
                <button
                    onClick={() => showToast(null)}
                    style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--color-text-muted)', padding: 2, display: 'flex' }}
                >
                    <X size={14} />
                </button>
            </div>
        </div>
    )
}
