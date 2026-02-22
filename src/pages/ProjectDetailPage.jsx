// pages/ProjectDetailPage.jsx
import { useState, useEffect, useRef, useCallback } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import {
    ArrowLeft, Bot, ChevronDown, ChevronRight, Save, Sparkles,
    Users, GitBranch, FileText, Settings, Send, CheckCircle,
    User, Clock, RotateCcw, Eye, Edit3, Loader, X, Plus
} from 'lucide-react'
import useStore, { DEPARTMENTS, PROTOCOL_SECTIONS, DEPARTMENT_SKILLS, ROLES } from '../store/useStore'
import { format, parseISO } from 'date-fns'

const STATUS_CONFIG = {
    draft: { label: '草稿', badgeClass: 'badge-yellow', next: 'in_progress', nextLabel: '开始撰写' },
    in_progress: { label: '进行中', badgeClass: 'badge-blue', next: 'review', nextLabel: '提交审阅' },
    review: { label: '审阅中', badgeClass: 'badge-purple', next: 'completed', nextLabel: '标记完成' },
    completed: { label: '已完成', badgeClass: 'badge-green', next: 'archived', nextLabel: '归档项目' },
    archived: { label: '已归档', badgeClass: 'badge-red', next: null },
}

// ============================
// Simple Rich Text Editor
// ============================
function RichEditor({ value, onChange, readOnly = false, placeholder }) {
    const editorRef = useRef(null)
    const [isFocused, setIsFocused] = useState(false)

    useEffect(() => {
        if (editorRef.current && editorRef.current.innerHTML !== value) {
            editorRef.current.innerHTML = value || ''
        }
    }, [value])

    const execCmd = (cmd, val = null) => {
        document.execCommand(cmd, false, val)
        editorRef.current?.focus()
        onChange(editorRef.current?.innerHTML || '')
    }

    if (readOnly) {
        return (
            <div style={{ padding: '12px 16px', minHeight: 80, fontSize: '0.9rem', lineHeight: 1.8, color: 'var(--color-text-primary)' }}
                dangerouslySetInnerHTML={{ __html: value || `<span style="color:var(--color-text-disabled)">${placeholder || '暂无内容'}</span>` }}
            />
        )
    }

    return (
        <div className="editor-container" style={{ borderColor: isFocused ? 'var(--color-brand-primary)' : '' }}>
            <div className="editor-toolbar">
                {[
                    { label: 'B', cmd: 'bold', title: '粗体' },
                    { label: 'I', cmd: 'italic', title: '斜体' },
                    { label: 'U', cmd: 'underline', title: '下划线' },
                ].map(t => (
                    <button key={t.cmd} type="button" className="editor-toolbar-btn" onClick={() => execCmd(t.cmd)} title={t.title}>
                        <span style={{ fontWeight: t.cmd === 'bold' ? 700 : 400, fontStyle: t.cmd === 'italic' ? 'italic' : 'normal', textDecoration: t.cmd === 'underline' ? 'underline' : 'none' }}>{t.label}</span>
                    </button>
                ))}
                <div style={{ width: 1, height: 18, background: 'var(--color-border)', margin: '0 4px' }} />
                <button type="button" className="editor-toolbar-btn" onClick={() => execCmd('insertUnorderedList')} title="无序列表">≡</button>
                <button type="button" className="editor-toolbar-btn" onClick={() => execCmd('insertOrderedList')} title="有序列表">1.</button>
                <div style={{ width: 1, height: 18, background: 'var(--color-border)', margin: '0 4px' }} />
                <button type="button" className="editor-toolbar-btn" onClick={() => execCmd('removeFormat')} title="清除格式" style={{ fontSize: '0.7rem' }}>清除格式</button>
            </div>
            <div
                ref={editorRef}
                className="editor-content"
                contentEditable
                onFocus={() => setIsFocused(true)}
                onBlur={() => { setIsFocused(false); onChange(editorRef.current?.innerHTML || '') }}
                onInput={() => onChange(editorRef.current?.innerHTML || '')}
                suppressContentEditableWarning
                data-placeholder={placeholder || '请输入内容...'}
                style={{ minHeight: 150 }}
            />
        </div>
    )
}

// ============================
// AI Agent Panel
// ============================
function AgentPanel({ project, section, subsectionId, currentContent, onApply }) {
    const { currentUser, updateSectionContent, addNotification } = useStore()
    const dept = DEPARTMENTS[currentUser.department]
    const [messages, setMessages] = useState([])
    const [input, setInput] = useState('')
    const [generating, setGenerating] = useState(false)
    const messagesEndRef = useRef(null)

    useEffect(() => {
        messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
    }, [messages])

    // Generate context-aware content using real data
    const generateAIContent = async (userMessage) => {
        const skill = DEPARTMENT_SKILLS[currentUser.department] || DEPARTMENT_SKILLS.writing

        // Build context from project info
        const context = `
项目: ${project.title}
药物: ${project.drugName}
适应症: ${project.indication}
试验分期: ${project.trialPhase}
主要终点: ${project.primaryEndpoint}
研究目的: ${project.studyObjective}
当前章节: ${subsectionId}
用户部门: ${dept?.label}
`
        // Simulate AI responses based on section and department
        const responses = getSimulatedResponse(subsectionId, project, currentUser.department, userMessage, currentContent)
        return responses
    }

    const getSimulatedResponse = (sectionId, proj, deptId, userMsg, existingContent) => {
        const isExpand = userMsg.includes('扩充') || userMsg.includes('补充') || userMsg.includes('完善')
        const isCheck = userMsg.includes('检查') || userMsg.includes('审阅') || userMsg.includes('审查')

        const templates = {
            background: `根据您的研究背景，我为您生成以下内容：

<p><strong>疾病背景：</strong>${proj.indication || '目标疾病'}是一种严重影响患者生活质量的疾病，全球范围内发病率持续上升。在中国，该疾病的发病率和死亡率均居各类疾病前列。</p>

<p><strong>现有治疗局限：</strong>尽管目前已有多种标准治疗方案，但仍有相当比例的患者出现疾病进展或治疗耐药。这一医疗未满足需求迫切需要新型有效的治疗选择。</p>

<p><strong>研究药物概述：</strong>${proj.drugName || '研究药物'}是一种具有创新作用机制的新型治疗药物，前期研究数据显示出良好的有效性和安全性信号，具有成为新一代治疗选择的潜力。</p>

<p><strong>本研究依据：</strong>基于以上背景，开展本项${proj.trialPhase || '临床'}研究具有重要的科学价值和临床意义。</p>`,

            inclusion: `根据${proj.indication || '目标适应症'}的特点，建议以下入选标准：

<p><strong>主要入选标准：</strong></p>
<ul>
  <li>年龄 ≥ 18周岁，性别不限</li>
  <li>经组织学或细胞学确认的${proj.indication || '目标疾病'}诊断</li>
  <li>ECOG体能状态评分 0-2分</li>
  <li>至少一个可测量病灶（依据RECIST 1.1标准）</li>
  <li>预期生存期 ≥ 3个月</li>
  <li>器官功能基本正常（血液学、肝功能、肾功能）</li>
  <li>签署知情同意书</li>
</ul>`,

            stat_methods: `针对${proj.trialPhase || '本'}研究，建议以下统计分析方法：

<p><strong>主要分析：</strong>采用分层log-rank检验评估主要终点（${proj.primaryEndpoint || 'OS'}）的组间差异，采用Cox比例风险模型估算风险比（HR）及其95%置信区间。</p>

<p><strong>次要分析：</strong>
<ul>
  <li>客观缓解率（ORR）采用χ²检验比较</li>
  <li>缓解持续时间（DOR）采用Kaplan-Meier法分析</li>
  <li>生活质量评分采用混合效应重复测量模型（MMRM）分析</li>
</ul></p>

<p><strong>安全性分析：</strong>所有接受至少一次研究药物治疗的受试者纳入安全性分析集，不良事件发生率采用描述性统计。</p>`,

            ae_reporting: `不良事件报告规范：

<p><strong>不良事件（AE）定义：</strong>受试者接受研究药物治疗后出现的任何不期望的医学事件，与研究药物具有或不具有因果关系。</p>

<p><strong>严重不良事件（SAE）报告时限：</strong></p>
<ul>
  <li>致死性或非预期危及生命的SAE：研究者获知后<strong>24小时内</strong>报告给申办者</li>
  <li>其他SAE：获知后<strong>7个工作日内</strong>报告</li>
  <li>SAE跟踪随访报告：初始报告后15日内</li>
</ul>

<p><strong>不良事件编码：</strong>采用MedDRA最新版本编码，按器官系统分类（SOC）和首选词（PT）汇总。不良事件严重程度采用NCI CTCAE v5.0分级。</p>`,

            sample_size: `样本量计算（针对${proj.trialPhase}研究）：

<p><strong>统计假设：</strong></p>
<ul>
  <li>主要终点：${proj.primaryEndpoint || '主要终点'}</li>
  <li>检验水准：双侧α = 0.05</li>
  <li>检验效能：1-β = 80%</li>
  <li>预期效应量：基于前期研究数据</li>
</ul>

<p><strong>计算结果：</strong>根据以上参数，采用[统计软件/方法]计算，每组至少需要[N]例受试者。考虑到约15%的脱落率，计划入组[总N]例受试者。</p>

<p><i>注：最终样本量将在方案定稿时根据最新数据更新。</i></p>`,

            default: `感谢您的输入。作为${dept?.label || ''}的专业人员，以下是针对「${sectionId}」章节的内容建议：

<p>根据您提供的研究信息（${proj.drugName || '研究药物'}用于${proj.indication || '目标适应症'}），本章节应重点阐述以下内容：</p>

<ul>
  <li>明确的研究目标和科学依据</li>
  <li>符合监管要求的规范描述</li>
  <li>与其他章节保持逻辑一致性</li>
  <li>基于循证医学证据的支撑</li>
</ul>

<p>建议您结合具体研究数据，进一步完善本章节内容。如需针对特定方面的专业建议，请告知。</p>`
        }

        if (isCheck) {
            return `已完成对当前内容的专业审阅，发现以下几点需注意：

✅ 内容结构完整
⚠️ 建议进一步补充循证医学文献支撑
⚠️ 部分术语建议参照ICH指南统一规范
✅ 逻辑连贯性良好

如需我协助修改，请告知具体修改方向。`
        }

        return templates[sectionId] || templates.default
    }

    const sendMessage = async () => {
        if (!input.trim() || generating) return
        const userMsg = input.trim()
        setInput('')
        setMessages(prev => [...prev, { role: 'user', content: userMsg, timestamp: new Date().toISOString() }])
        setGenerating(true)

        await new Promise(r => setTimeout(r, 1500 + Math.random() * 1000))

        const aiResponse = await generateAIContent(userMsg)
        setMessages(prev => [...prev, { role: 'ai', content: aiResponse, timestamp: new Date().toISOString(), hasContent: true }])
        setGenerating(false)
    }

    const applyContent = (content) => {
        onApply(content)
    }

    const autoExpand = async () => {
        setGenerating(true)
        setMessages(prev => [...prev, { role: 'user', content: '请根据项目信息智能扩充此章节内容', timestamp: new Date().toISOString() }])
        await new Promise(r => setTimeout(r, 2000))
        const response = getSimulatedResponse(subsectionId, project, currentUser.department, '扩充', currentContent)
        setMessages(prev => [...prev, { role: 'ai', content: response, timestamp: new Date().toISOString(), hasContent: true }])
        setGenerating(false)
    }

    return (
        <div className="agent-panel">
            <div className="agent-panel-header">
                <div style={{ width: 32, height: 32, borderRadius: 'var(--radius-md)', background: 'var(--gradient-brand)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                    <Bot size={16} color="white" />
                </div>
                <div style={{ flex: 1 }}>
                    <div style={{ fontWeight: 600, fontSize: '0.875rem' }}>AI 智能助手</div>
                    <div style={{ fontSize: '0.72rem', color: 'var(--color-text-muted)' }}>{dept?.label}专属技能 · 实时辅助</div>
                </div>
                <div className="status-dot status-dot-active animate-pulse" />
            </div>

            {messages.length === 0 && (
                <div style={{ padding: '16px', display: 'flex', flexDirection: 'column', gap: 8 }}>
                    <p style={{ fontSize: '0.8rem', color: 'var(--color-text-muted)', marginBottom: 8 }}>快速操作：</p>
                    {[
                        { label: '🤖 智能扩充内容', action: autoExpand },
                        { label: '📋 检查内容合规性', action: () => setInput('请检查此章节内容是否符合ICH指南要求') },
                        { label: '✏️ 优化写作风格', action: () => setInput('请优化此章节的写作风格，使其更加专业规范') },
                        { label: '🔗 关联章节建议', action: () => setInput('此章节内容与哪些章节相关联，需要保持一致？') },
                    ].map((action, i) => (
                        <button key={i} className="btn btn-secondary btn-sm" style={{ justifyContent: 'flex-start', fontSize: '0.8rem' }} onClick={action.action}>
                            {action.label}
                        </button>
                    ))}
                </div>
            )}

            {messages.length > 0 && (
                <div className="agent-messages">
                    {messages.map((msg, i) => (
                        <div key={i} className={`agent-message ${msg.role}`}>
                            <div style={{ fontSize: '0.78rem', color: 'var(--color-text-muted)', marginBottom: 6, display: 'flex', alignItems: 'center', gap: 6 }}>
                                {msg.role === 'ai' ? <><Bot size={11} /> AI助手</> : <><User size={11} /> 您</>}
                                <span style={{ marginLeft: 'auto' }}>{format(parseISO(msg.timestamp), 'HH:mm')}</span>
                            </div>
                            <div style={{ fontSize: '0.85rem', lineHeight: 1.7 }} dangerouslySetInnerHTML={{ __html: msg.content.replace(/\n/g, '<br/>') }} />
                            {msg.role === 'ai' && msg.hasContent && (
                                <button className="btn btn-success btn-sm" style={{ marginTop: 10, fontSize: '0.78rem' }} onClick={() => applyContent(msg.content.replace(/\n/g, '<br/>'))}>
                                    <CheckCircle size={12} /> 应用到编辑器
                                </button>
                            )}
                        </div>
                    ))}
                    {generating && (
                        <div className="agent-message ai">
                            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                                <div className="loading-spinner" style={{ width: 14, height: 14 }} />
                                <span style={{ fontSize: '0.82rem', color: 'var(--color-text-muted)' }}>AI正在生成内容...</span>
                            </div>
                        </div>
                    )}
                    <div ref={messagesEndRef} />
                </div>
            )}

            <div className="agent-input-area">
                <input
                    className="form-input"
                    placeholder="向AI助手提问或请求帮助..."
                    value={input}
                    onChange={e => setInput(e.target.value)}
                    onKeyDown={e => e.key === 'Enter' && !e.shiftKey && sendMessage()}
                    style={{ flex: 1 }}
                />
                <button className="btn btn-primary btn-icon" onClick={sendMessage} disabled={generating || !input.trim()} title="发送">
                    {generating ? <div className="loading-spinner" style={{ width: 14, height: 14, borderColor: 'rgba(255,255,255,0.3)', borderTopColor: 'white' }} /> : <Send size={15} />}
                </button>
            </div>
        </div>
    )
}

// ============================
// Section Editor
// ============================
function SectionEditor({ project, section, subsection }) {
    const { currentUser, updateSectionContent, canUserEdit, addNotification, getProjectChangelogs } = useStore()
    const content = project.sectionContents?.[subsection.id] || ''
    const [editContent, setEditContent] = useState(content)
    const [editMode, setEditMode] = useState(false)
    const [showAgent, setShowAgent] = useState(false)
    const [saving, setSaving] = useState(false)
    const canEdit = canUserEdit(project.id)
    const dept = DEPARTMENTS[subsection.department]

    useEffect(() => {
        setEditContent(project.sectionContents?.[subsection.id] || '')
    }, [project.sectionContents, subsection.id])

    const handleSave = async () => {
        setSaving(true)
        await new Promise(r => setTimeout(r, 400))
        updateSectionContent(project.id, subsection.id, editContent)
        addNotification({
            userId: project.createdBy,
            type: 'collaboration',
            title: `${currentUser.name} 更新了章节内容`,
            message: `「${subsection.title}」章节已更新`,
            projectId: project.id,
        })
        setSaving(false)
        setEditMode(false)
    }

    const handleApplyAgent = (agentContent) => {
        setEditContent(agentContent)
        updateSectionContent(project.id, subsection.id, agentContent, true)
        addNotification({
            userId: project.createdBy,
            type: 'agent',
            title: 'AI代理完成内容扩充',
            message: `「${subsection.title}」章节的AI内容已生成，请审阅`,
            projectId: project.id,
        })
        setEditMode(true)
    }

    const changelogs = getProjectChangelogs(project.id).filter(c => c.sectionId === subsection.id)
    const wordCount = editContent.replace(/<[^>]*>/g, '').length

    return (
        <div style={{ animation: 'fadeIn 300ms ease' }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 16 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                    <div style={{ width: 28, height: 28, borderRadius: 'var(--radius-md)', background: `${dept?.color}20`, border: `1px solid ${dept?.color}40`, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                        <FileText size={13} color={dept?.color} />
                    </div>
                    <div>
                        <h4 style={{ fontSize: '0.95rem', marginBottom: 2 }}>{subsection.title}</h4>
                        <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
                            <span className="badge" style={{ fontSize: '0.7rem', borderColor: dept?.color, color: dept?.color, background: `${dept?.color}15` }}>
                                {dept?.label}负责
                            </span>
                            {changelogs.length > 0 && (
                                <span style={{ fontSize: '0.72rem', color: 'var(--color-text-muted)' }}>
                                    <RotateCcw size={10} style={{ display: 'inline', marginRight: 3 }} />
                                    {changelogs.length}次修改
                                </span>
                            )}
                            {wordCount > 0 && (
                                <span style={{ fontSize: '0.72rem', color: 'var(--color-text-muted)' }}>约{wordCount}字</span>
                            )}
                        </div>
                    </div>
                </div>
                <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
                    {canEdit && (
                        <button className="btn btn-secondary btn-sm" onClick={() => setShowAgent(!showAgent)} style={{ gap: 6 }}>
                            <Bot size={13} /> {showAgent ? '关闭AI' : 'AI助手'}
                        </button>
                    )}
                    {canEdit && !editMode && (
                        <button className="btn btn-primary btn-sm" onClick={() => setEditMode(true)}>
                            <Edit3 size={13} /> 编辑
                        </button>
                    )}
                    {editMode && (
                        <>
                            <button className="btn btn-ghost btn-sm" onClick={() => { setEditMode(false); setEditContent(content) }}>取消</button>
                            <button className="btn btn-primary btn-sm" onClick={handleSave} disabled={saving}>
                                {saving ? <><div className="loading-spinner" style={{ width: 12, height: 12 }} /> 保存中</> : <><Save size={13} /> 保存</>}
                            </button>
                        </>
                    )}
                </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: showAgent ? '1fr 320px' : '1fr', gap: 16, transition: 'all 300ms ease' }}>
                <div>
                    <RichEditor
                        value={editContent}
                        onChange={setEditContent}
                        readOnly={!editMode}
                        placeholder={`请填写${subsection.title}的内容...（${dept?.label}负责）`}
                    />
                </div>
                {showAgent && (
                    <div style={{ animation: 'slideIn 200ms ease' }}>
                        <AgentPanel
                            project={project}
                            section={section}
                            subsectionId={subsection.id}
                            currentContent={editContent}
                            onApply={handleApplyAgent}
                        />
                    </div>
                )}
            </div>
        </div>
    )
}

// ============================
// Section Panel
// ============================
function SectionPanel({ project, section, defaultOpen = false }) {
    const [expanded, setExpanded] = useState(defaultOpen)
    const [activeSubsection, setActiveSubsection] = useState(section.subsections[0]?.id)
    const dept = DEPARTMENTS[section.department]

    const getSubsectionStatus = (subId) => {
        const content = project.sectionContents?.[subId]
        return content && content.trim().length > 0 ? 'filled' : 'empty'
    }

    const filledCount = section.subsections.filter(s => getSubsectionStatus(s.id) === 'filled').length

    return (
        <div className={`section-panel ${expanded ? 'expanded' : ''}`} style={{ marginBottom: 12 }}>
            <div className="section-panel-header" onClick={() => setExpanded(!expanded)}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                    <div style={{ width: 32, height: 32, borderRadius: 'var(--radius-md)', background: `${dept?.color}15`, border: `1px solid ${dept?.color}30`, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                        <FileText size={15} color={dept?.color} />
                    </div>
                    <div>
                        <div style={{ fontWeight: 600, fontSize: '0.9rem', color: 'var(--color-text-primary)' }}>{section.title}</div>
                        <div style={{ display: 'flex', gap: 6, alignItems: 'center', marginTop: 3 }}>
                            <span style={{ fontSize: '0.72rem', color: dept?.color }}>{dept?.label}</span>
                            <span style={{ fontSize: '0.72rem', color: 'var(--color-text-muted)' }}>·</span>
                            <span style={{ fontSize: '0.72rem', color: 'var(--color-text-muted)' }}>
                                {filledCount}/{section.subsections.length} 章节已填写
                            </span>
                        </div>
                    </div>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                    <div style={{ display: 'flex', gap: 4 }}>
                        {section.subsections.map(sub => (
                            <div key={sub.id} style={{ width: 8, height: 8, borderRadius: 2, background: getSubsectionStatus(sub.id) === 'filled' ? dept?.color : 'var(--color-border)', transition: 'background 300ms' }} />
                        ))}
                    </div>
                    {expanded ? <ChevronDown size={16} color="var(--color-text-muted)" /> : <ChevronRight size={16} color="var(--color-text-muted)" />}
                </div>
            </div>

            {expanded && section.subsections.length > 0 && (
                <div className="section-panel-body">
                    {/* Subsection Tabs */}
                    {section.subsections.length > 1 && (
                        <div className="tabs" style={{ marginBottom: 20 }}>
                            {section.subsections.map(sub => {
                                const subDept = DEPARTMENTS[sub.department]
                                const status = getSubsectionStatus(sub.id)
                                return (
                                    <div
                                        key={sub.id}
                                        className={`tab-item ${activeSubsection === sub.id ? 'active' : ''}`}
                                        onClick={() => setActiveSubsection(sub.id)}
                                    >
                                        <div style={{ width: 6, height: 6, borderRadius: '50%', background: status === 'filled' ? (subDept?.color || '#34a853') : 'var(--color-border)', flexShrink: 0 }} />
                                        {sub.title}
                                    </div>
                                )
                            })}
                        </div>
                    )}

                    {/* Active Subsection */}
                    {section.subsections.map(sub => (
                        <div key={sub.id} style={{ display: activeSubsection === sub.id ? 'block' : 'none' }}>
                            <SectionEditor project={project} section={section} subsection={sub} />
                        </div>
                    ))}
                </div>
            )}

            {expanded && section.subsections.length === 0 && (
                <div className="section-panel-body" style={{ color: 'var(--color-text-muted)', fontSize: '0.875rem', textAlign: 'center' }}>
                    此章节无子节点
                </div>
            )}
        </div>
    )
}

// ============================
// Main Project Detail Page
// ============================
export default function ProjectDetailPage() {
    const { projectId } = useParams()
    const navigate = useNavigate()
    const { getProjectById, users, currentUser, setProjectStatus, canUserEdit, addCollaborator, removeCollaborator, showToast } = useStore()
    const project = getProjectById(projectId)
    const [activeTab, setActiveTab] = useState('input')
    const [showStatusMenu, setShowStatusMenu] = useState(false)
    const [showAddCollab, setShowAddCollab] = useState(false)
    const [infoOpen, setInfoOpen] = useState(true)

    if (!project) {
        return (
            <div className="page-content empty-state">
                <div className="empty-state-icon"><FileText size={28} color="var(--color-brand-primary)" /></div>
                <h4>项目不存在</h4>
                <button className="btn btn-primary" onClick={() => navigate('/projects')}>返回项目列表</button>
            </div>
        )
    }

    const statusConf = STATUS_CONFIG[project.status] || STATUS_CONFIG.draft
    const canEdit = canUserEdit(project.id)
    const creator = users.find(u => u.id === project.createdBy)

    const tabs = [
        { id: 'input', label: '部门输入', icon: <Bot size={15} /> },
        { id: 'protocol', label: '方案内容', icon: <FileText size={15} /> },
        { id: 'team', label: '协作团队', icon: <Users size={15} /> },
        { id: 'preview', label: '预览下载', icon: <Eye size={15} /> },
        ...(canEdit && statusConf.next ? [{ id: 'submit', label: statusConf.nextLabel, icon: <GitBranch size={15} />, isAction: true }] : []),
    ]

    const handleNextStatus = () => {
        if (statusConf.next) {
            setProjectStatus(project.id, statusConf.next)
        }
    }

    return (
        <div>
            {/* Project Header */}
            <div style={{ padding: '24px 32px', borderBottom: '1px solid var(--color-border)', background: 'var(--color-bg-card)', boxShadow: 'var(--shadow-sm)' }}>
                <div style={{ display: 'flex', alignItems: 'flex-start', gap: 16, marginBottom: 20 }}>
                    <button className="btn btn-ghost btn-icon" onClick={() => navigate('/projects')} title="返回">
                        <ArrowLeft size={18} />
                    </button>
                    <div style={{ flex: 1 }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 8 }}>
                            <span className={`badge ${statusConf.badgeClass}`}>{statusConf.label}</span>
                            <span className="badge badge-blue">{project.trialPhase}</span>
                            {project.therapeuticArea && <span className="badge badge-cyan">{project.therapeuticArea}</span>}
                        </div>
                        <h2 style={{ fontSize: '1.25rem', marginBottom: 8, lineHeight: 1.4 }}>{project.title}</h2>
                        <div style={{ display: 'flex', gap: 16, flexWrap: 'wrap', fontSize: '0.8rem', color: 'var(--color-text-muted)' }}>
                            {project.drugName && <span>💊 {project.drugName}</span>}
                            {project.indication && <span>🎯 {project.indication}</span>}
                            {creator && <span>👤 {creator.name} 创建</span>}
                        </div>
                    </div>
                    <div style={{ display: 'flex', gap: 10, alignItems: 'center' }}>
                        {/* Progress */}
                        <div style={{ textAlign: 'center', minWidth: 76, padding: '6px 12px', background: 'rgba(26,115,232,0.08)', borderRadius: 'var(--radius-md)', border: '1px solid var(--color-border)' }}>
                            <div style={{ fontSize: '1.4rem', fontWeight: 700, color: 'var(--color-brand-primary)', lineHeight: 1 }}>{project.progress}%</div>
                            <div style={{ fontSize: '0.68rem', color: 'var(--color-text-muted)', marginTop: 2 }}>完成度</div>
                        </div>
                        {/* Changelog */}
                        <button className="btn btn-ghost btn-sm" onClick={() => navigate(`/projects/${project.id}/changelog`)}>
                            <GitBranch size={14} /> 修改记录
                        </button>
                    </div>
                </div>

                {/* Progress Bar */}
                <div style={{ marginLeft: 52 }}>
                    <div className="progress-bar" style={{ height: 4 }}>
                        <div className="progress-fill" style={{ width: `${project.progress}%` }} />
                    </div>
                </div>

                {/* Tabs */}
                <div style={{ marginLeft: 52, marginTop: 20 }}>
                    <div className="tabs" style={{ marginBottom: 0, borderBottom: 'none', gap: 0 }}>
                        {tabs.map(tab => (
                            <div key={tab.id}
                                className={`tab-item ${activeTab === tab.id ? 'active' : ''}`}
                                style={tab.isAction ? {
                                    color: activeTab === tab.id ? 'var(--color-brand-primary)' : 'var(--color-warning)',
                                    borderBottomColor: activeTab === tab.id ? 'var(--color-warning)' : 'transparent',
                                    borderBottom: `2px solid ${activeTab === tab.id ? 'var(--color-warning)' : 'transparent'}`,
                                } : {}}
                                onClick={() => setActiveTab(tab.id)}>
                                {tab.icon} {tab.label}
                            </div>
                        ))}
                    </div>
                </div>
            </div>

            {/* Content Area: main + right sidebar */}
            <div style={{ display: 'flex', alignItems: 'flex-start', gap: 0 }}>

                {/* ── Main content ── */}
                <div style={{ flex: 1, minWidth: 0, padding: '24px 28px', overflow: 'hidden' }}>

                    {/* ── 部门输入 Tab ── */}
                    {activeTab === 'input' && (
                        <div style={{ maxWidth: 900 }}>
                            <div style={{ padding: '14px 18px', background: 'rgba(26,115,232,0.05)', border: '1px solid var(--color-border)', borderRadius: 'var(--radius-md)', marginBottom: 22, display: 'flex', alignItems: 'center', gap: 12 }}>
                                <Bot size={16} color="var(--color-brand-primary)" />
                                <span style={{ fontSize: '0.875rem', color: 'var(--color-text-secondary)' }}>各部门独立填写专业输入 → 选择Skill → AI代理生成对应章节内容。完成后由整理代理统合。</span>
                                <button className="btn btn-primary btn-sm" style={{ marginLeft: 'auto', whiteSpace: 'nowrap' }}
                                    onClick={() => navigate(`/projects/${project.id}/input`)}>
                                    <Sparkles size={13} /> 进入部门输入工作台
                                </button>
                            </div>
                            {/* Dept status grid */}
                            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))', gap: 12 }}>
                                {['medical', 'statistics', 'operations', 'pharmacology', 'pharmacovigilance', 'translational', 'writing'].map(d => {
                                    const dept = DEPARTMENTS[d]
                                    const st = d === 'writing'
                                        ? (project.organizerRanAt ? 'done' : 'pending')
                                        : (project.deptInputs?.[d]?.status === 'generated' ? 'done'
                                            : project.deptInputs?.[d]?.status === 'submitted' ? 'ready' : 'pending')
                                    return (
                                        <div key={d} style={{ padding: '14px 16px', background: 'var(--color-bg-card)', border: `1px solid ${st === 'done' ? dept?.color + '60' : 'var(--color-border)'}`, borderRadius: 'var(--radius-md)', display: 'flex', alignItems: 'center', gap: 10 }}>
                                            <div style={{ width: 32, height: 32, borderRadius: '50%', background: `${dept?.color}15`, border: `2px solid ${st === 'done' ? dept?.color : 'var(--color-border)'}`, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                                                {st === 'done' ? <CheckCircle size={15} color={dept?.color} /> : <Bot size={14} color={dept?.color} style={{ opacity: 0.5 }} />}
                                            </div>
                                            <div style={{ flex: 1, minWidth: 0 }}>
                                                <div style={{ fontWeight: 600, fontSize: '0.82rem', color: dept?.color, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{dept?.label}</div>
                                                <div style={{ fontSize: '0.72rem', color: 'var(--color-text-muted)', marginTop: 2 }}>
                                                    {st === 'done' ? '✅ 已完成' : st === 'ready' ? '⏳ 待生成' : '○ 未开始'}
                                                </div>
                                            </div>
                                        </div>
                                    )
                                })}
                            </div>
                        </div>
                    )}

                    {/* ── 方案内容 Tab ── */}
                    {activeTab === 'protocol' && (
                        <div style={{ maxWidth: 1100 }}>
                            {!canEdit && (
                                <div style={{ padding: '12px 16px', background: 'rgba(251,188,4,0.08)', border: '1px solid rgba(251,188,4,0.2)', borderRadius: 'var(--radius-md)', marginBottom: 20, display: 'flex', alignItems: 'center', gap: 10, fontSize: '0.85rem', color: 'var(--color-warning)' }}>
                                    <Eye size={15} /> 您当前以只读模式查看此项目
                                </div>
                            )}
                            {PROTOCOL_SECTIONS.map((section, i) => (
                                <SectionPanel key={section.id} project={project} section={section} defaultOpen={i === 0} />
                            ))}
                        </div>
                    )}

                    {/* ── 协作团队 Tab ── */}
                    {activeTab === 'team' && (
                        <div style={{ maxWidth: 800 }}>
                            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 20 }}>
                                <h3 style={{ fontSize: '1rem' }}>协作团队</h3>
                                {canEdit && (
                                    <button className="btn btn-primary btn-sm" onClick={() => setShowAddCollab(true)}>
                                        <Plus size={14} /> 添加协作者
                                    </button>
                                )}
                            </div>
                            <div className="card" style={{ marginBottom: 12 }}>
                                <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
                                    {creator && (
                                        <>
                                            <div style={{ width: 44, height: 44, borderRadius: '50%', background: `${DEPARTMENTS[creator.department]?.color}20`, border: `2px solid ${DEPARTMENTS[creator.department]?.color}44`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1rem', fontWeight: 700, color: DEPARTMENTS[creator.department]?.color }}>
                                                {creator.name.charAt(0)}
                                            </div>
                                            <div style={{ flex: 1 }}>
                                                <div style={{ fontWeight: 600, color: 'var(--color-text-primary)' }}>{creator.name}</div>
                                                <div style={{ fontSize: '0.8rem', color: 'var(--color-text-muted)' }}>{creator.email}</div>
                                            </div>
                                            <div style={{ display: 'flex', gap: 8 }}>
                                                <span className="badge badge-blue">创建者</span>
                                                <span className="badge" style={{ borderColor: DEPARTMENTS[creator.department]?.color, color: DEPARTMENTS[creator.department]?.color, background: `${DEPARTMENTS[creator.department]?.color}15` }}>{DEPARTMENTS[creator.department]?.label}</span>
                                            </div>
                                        </>
                                    )}
                                </div>
                            </div>
                            {(project.collaborators || []).map(collab => {
                                const user = users.find(u => u.id === collab.userId)
                                if (!user) return null
                                const dept = DEPARTMENTS[collab.department]
                                return (
                                    <div key={collab.userId} className="card" style={{ marginBottom: 12 }}>
                                        <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
                                            <div style={{ width: 44, height: 44, borderRadius: '50%', background: `${dept?.color}20`, border: `2px solid ${dept?.color}44`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1rem', fontWeight: 700, color: dept?.color }}>
                                                {user.name.charAt(0)}
                                            </div>
                                            <div style={{ flex: 1 }}>
                                                <div style={{ fontWeight: 600, color: 'var(--color-text-primary)' }}>{user.name}</div>
                                                <div style={{ fontSize: '0.8rem', color: 'var(--color-text-muted)' }}>{user.email}</div>
                                            </div>
                                            <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
                                                <span className="badge" style={{ borderColor: dept?.color, color: dept?.color, background: `${dept?.color}15` }}>{dept?.label}</span>
                                                <span className="badge badge-blue">{ROLES[collab.role]?.label || '协作者'}</span>
                                                {canEdit && project.createdBy === currentUser.id && (
                                                    <button className="btn btn-danger btn-sm" style={{ padding: '2px 8px', fontSize: '0.75rem' }} onClick={() => removeCollaborator(project.id, collab.userId)}>移除</button>
                                                )}
                                            </div>
                                        </div>
                                        <div style={{ marginTop: 10, paddingTop: 10, borderTop: '1px solid rgba(26,115,232,0.07)', display: 'flex', gap: 5, flexWrap: 'wrap' }}>
                                            {(collab.permissions || []).map(p => <span key={p} className="badge badge-blue" style={{ fontSize: '0.7rem' }}>{p}</span>)}
                                        </div>
                                    </div>
                                )
                            })}
                            {(project.collaborators || []).length === 0 && (
                                <div className="empty-state" style={{ padding: '40px' }}>
                                    <div className="empty-state-icon"><Users size={24} color="var(--color-brand-primary)" /></div>
                                    <h4 style={{ fontSize: '0.95rem' }}>暂无协作者</h4>
                                    <p style={{ fontSize: '0.85rem' }}>添加团队成员共同撰写方案</p>
                                </div>
                            )}
                        </div>
                    )}

                    {/* ── 预览下载 Tab ── */}
                    {activeTab === 'preview' && (
                        <div style={{ maxWidth: 700 }}>
                            <div style={{ padding: '24px', background: 'var(--color-bg-card)', border: '1px solid var(--color-border)', borderRadius: 'var(--radius-lg)', display: 'flex', flexDirection: 'column', gap: 20 }}>
                                <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
                                    <div style={{ width: 48, height: 48, borderRadius: 'var(--radius-lg)', background: 'rgba(26,115,232,0.1)', border: '1px solid var(--color-border)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                                        <FileText size={22} color="var(--color-brand-primary)" />
                                    </div>
                                    <div>
                                        <div style={{ fontWeight: 600, fontSize: '1rem', color: 'var(--color-text-primary)', marginBottom: 4 }}>Word方案预览与下载</div>
                                        <div style={{ fontSize: '0.85rem', color: 'var(--color-text-muted)' }}>在预览页面中查看完整方案并导出 .docx 文件</div>
                                    </div>
                                </div>
                                <div style={{ display: 'flex', gap: 12 }}>
                                    <button className="btn btn-primary" onClick={() => navigate(`/projects/${project.id}/preview`)}>
                                        <Eye size={15} /> 打开预览页面
                                    </button>
                                    <button className="btn btn-secondary" onClick={() => navigate(`/projects/${project.id}/input`)}>
                                        <Bot size={15} /> 部门输入工作台
                                    </button>
                                </div>
                                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 12 }}>
                                    {[
                                        { label: '方案进度', value: `${project.progress}%` },
                                        { label: '已填章节', value: Object.values(project.sectionContents || {}).filter(v => v?.trim()).length },
                                        { label: '总章节', value: 25 },
                                    ].map(s => (
                                        <div key={s.label} style={{ padding: '12px 16px', background: 'rgba(26,115,232,0.05)', borderRadius: 'var(--radius-md)', border: '1px solid var(--color-border)', textAlign: 'center' }}>
                                            <div style={{ fontSize: '1.3rem', fontWeight: 700, color: 'var(--color-brand-primary)' }}>{s.value}</div>
                                            <div style={{ fontSize: '0.72rem', color: 'var(--color-text-muted)', marginTop: 2 }}>{s.label}</div>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        </div>
                    )}

                    {/* ── 提交审阅 Tab ── */}
                    {activeTab === 'submit' && canEdit && statusConf.next && (
                        <div style={{ maxWidth: 600 }}>
                            <div style={{ padding: '28px', background: 'var(--color-bg-card)', border: '1px solid var(--color-border)', borderRadius: 'var(--radius-lg)', textAlign: 'center' }}>
                                <div style={{ width: 56, height: 56, borderRadius: '50%', background: 'rgba(26,115,232,0.1)', border: '2px solid var(--color-brand-primary)', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 16px' }}>
                                    <GitBranch size={24} color="var(--color-brand-primary)" />
                                </div>
                                <h3 style={{ fontSize: '1.1rem', marginBottom: 8 }}>流程推进</h3>
                                <p style={{ fontSize: '0.875rem', color: 'var(--color-text-muted)', marginBottom: 24, lineHeight: 1.7 }}>
                                    当前状态：<span className={`badge ${statusConf.badgeClass}`}>{statusConf.label}</span>&nbsp;
                                    → 点击下方按钮推进到下一阶段
                                </p>
                                <button className="btn btn-primary btn-lg" onClick={() => { handleNextStatus(); setActiveTab('protocol') }}>
                                    {statusConf.nextLabel}
                                </button>
                                <div style={{ marginTop: 20, fontSize: '0.8rem', color: 'var(--color-text-muted)' }}>
                                    操作后将通知项目相关成员
                                </div>
                            </div>
                        </div>
                    )}

                </div>{/* end main */}

                {/* ── Right: Project Info Panel ── */}
                <div style={{
                    width: infoOpen ? 260 : 36,
                    flexShrink: 0,
                    borderLeft: '1px solid var(--color-border)',
                    background: 'var(--color-bg-card)',
                    minHeight: 'calc(100vh - 180px)',
                    transition: 'width 250ms ease',
                    overflow: 'hidden',
                    position: 'sticky',
                    top: 0,
                }}>
                    {/* Toggle button */}
                    <button
                        onClick={() => setInfoOpen(v => !v)}
                        title={infoOpen ? '收起项目信息' : '展开项目信息'}
                        style={{
                            width: '100%', padding: '10px 0', border: 'none',
                            background: 'transparent', cursor: 'pointer',
                            display: 'flex', alignItems: 'center', justifyContent: infoOpen ? 'space-between' : 'center',
                            padding: infoOpen ? '10px 14px' : '10px 0',
                            borderBottom: '1px solid var(--color-border)',
                            color: 'var(--color-text-muted)', transition: 'background var(--transition-fast)',
                        }}
                        onMouseEnter={e => e.currentTarget.style.background = 'var(--table-hover-bg)'}
                        onMouseLeave={e => e.currentTarget.style.background = 'transparent'}
                    >
                        {infoOpen && <span style={{ fontSize: '0.75rem', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.06em', color: 'var(--color-text-muted)', whiteSpace: 'nowrap' }}>项目信息</span>}
                        <Settings size={14} style={{ transform: infoOpen ? 'none' : 'none', flexShrink: 0 }} />
                    </button>

                    {/* Panel content */}
                    {infoOpen && (
                        <div style={{ padding: '14px', display: 'flex', flexDirection: 'column', gap: 0 }}>
                            {/* Progress circle */}
                            <div style={{ textAlign: 'center', padding: '12px 0 16px', borderBottom: '1px solid var(--color-border)', marginBottom: 14 }}>
                                <div style={{ fontSize: '2rem', fontWeight: 800, color: 'var(--color-brand-primary)', lineHeight: 1 }}>{project.progress}%</div>
                                <div style={{ fontSize: '0.7rem', color: 'var(--color-text-muted)', marginTop: 4 }}>方案完成度</div>
                                <div style={{ height: 4, background: 'var(--color-bg-input)', borderRadius: 4, margin: '8px 0 0', overflow: 'hidden' }}>
                                    <div style={{ height: '100%', background: 'var(--gradient-brand)', width: `${project.progress}%`, borderRadius: 4, transition: 'width 600ms ease' }} />
                                </div>
                            </div>

                            {/* Status */}
                            <div style={{ marginBottom: 14 }}>
                                <div style={{ fontSize: '0.7rem', fontWeight: 700, color: 'var(--color-text-muted)', textTransform: 'uppercase', letterSpacing: '.08em', marginBottom: 7 }}>当前状态</div>
                                <span className={`badge ${statusConf.badgeClass}`}>{statusConf.label}</span>
                            </div>

                            {/* Info rows */}
                            {[
                                { label: '试验分期', value: project.trialPhase },
                                { label: '治疗领域', value: project.therapeuticArea },
                                { label: '申办者', value: project.sponsor },
                                { label: '试验药物', value: project.drugName },
                                { label: '适应症', value: project.indication },
                                { label: '主要终点', value: project.primaryEndpoint },
                                { label: '次要终点', value: project.secondaryEndpoint },
                                { label: '创建者', value: creator?.name },
                                { label: '更新时间', value: format(parseISO(project.updatedAt), 'MM-dd HH:mm') },
                            ].filter(r => r.value).map(row => (
                                <div key={row.label} style={{ marginBottom: 14, paddingBottom: 14, borderBottom: '1px solid var(--color-border)' }}>
                                    <div style={{ fontSize: '0.7rem', fontWeight: 700, color: 'var(--color-text-muted)', textTransform: 'uppercase', letterSpacing: '.08em', marginBottom: 5 }}>{row.label}</div>
                                    <div style={{ fontSize: '0.92rem', fontWeight: 500, color: 'var(--color-text-primary)', lineHeight: 1.5 }}>{row.value}</div>
                                </div>
                            ))}

                            {/* Tags */}
                            {project.tags?.length > 0 && (
                                <div style={{ marginTop: 4, marginBottom: 14, paddingBottom: 14, borderBottom: '1px solid var(--color-border)' }}>
                                    <div style={{ fontSize: '0.7rem', fontWeight: 700, color: 'var(--color-text-muted)', textTransform: 'uppercase', letterSpacing: '.08em', marginBottom: 8 }}>标签</div>
                                    <div style={{ display: 'flex', gap: 5, flexWrap: 'wrap' }}>
                                        {project.tags.map(t => <span key={t} className="badge badge-blue" style={{ fontSize: '0.75rem' }}>{t}</span>)}
                                    </div>
                                </div>
                            )}

                            {/* Study objective */}
                            {project.studyObjective && (
                                <div style={{ marginTop: 4 }}>
                                    <div style={{ fontSize: '0.7rem', fontWeight: 700, color: 'var(--color-text-muted)', textTransform: 'uppercase', letterSpacing: '.08em', marginBottom: 8 }}>研究目的</div>
                                    <div style={{ fontSize: '0.88rem', color: 'var(--color-text-secondary)', lineHeight: 1.7 }}>{project.studyObjective}</div>
                                </div>
                            )}
                        </div>
                    )}
                </div>{/* end right panel */}

            </div>{/* end outer flex */}

            {/* Add Collaborator Modal */}
            {showAddCollab && (
                <AddCollaboratorModal project={project} onClose={() => setShowAddCollab(false)} />
            )}
        </div>
    )
}

function AddCollaboratorModal({ project, onClose }) {
    const { users, currentUser, addCollaborator, showToast } = useStore()
    const [selected, setSelected] = useState(null)
    const [permissions, setPermissions] = useState(['section.read', 'section.update'])
    const [search, setSearch] = useState('')

    const existingIds = new Set([project.createdBy, ...(project.collaborators || []).map(c => c.userId)])
    const available = users.filter(u => !existingIds.has(u.id) && u.status === 'active' && (u.name.includes(search) || u.email.includes(search)))

    const handleAdd = () => {
        if (!selected) return
        addCollaborator(project.id, {
            userId: selected.id,
            department: selected.department,
            role: selected.role,
            permissions,
        })
        showToast(`已添加 ${selected.name} 为协作者`, 'success')
        onClose()
    }

    const togglePerm = (p) => setPermissions(prev => prev.includes(p) ? prev.filter(x => x !== p) : [...prev, p])

    return (
        <div className="modal-overlay" onClick={e => e.target === e.currentTarget && onClose()}>
            <div className="modal modal-sm animate-slide-in">
                <div className="modal-header">
                    <h3>添加协作者</h3>
                    <button className="btn btn-ghost btn-icon" onClick={onClose}><X size={18} /></button>
                </div>
                <div className="modal-body">
                    <input className="form-input" placeholder="搜索用户..." value={search} onChange={e => setSearch(e.target.value)} style={{ marginBottom: 12 }} />
                    <div style={{ maxHeight: 250, overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: 8 }}>
                        {available.map(u => {
                            const dept = DEPARTMENTS[u.department]
                            return (
                                <div key={u.id} className="card" style={{ padding: '10px 14px', cursor: 'pointer', borderColor: selected?.id === u.id ? 'var(--color-brand-primary)' : '', background: selected?.id === u.id ? 'rgba(26,115,232,0.08)' : '' }} onClick={() => setSelected(u)}>
                                    <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                                        <div style={{ width: 32, height: 32, borderRadius: '50%', background: `${dept?.color}20`, border: `1.5px solid ${dept?.color}44`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '0.82rem', fontWeight: 700, color: dept?.color }}>
                                            {u.name.charAt(0)}
                                        </div>
                                        <div>
                                            <div style={{ fontWeight: 500, fontSize: '0.875rem' }}>{u.name}</div>
                                            <div style={{ fontSize: '0.75rem', color: 'var(--color-text-muted)' }}>{dept?.label}</div>
                                        </div>
                                    </div>
                                </div>
                            )
                        })}
                    </div>
                    {selected && (
                        <div style={{ marginTop: 16 }}>
                            <p style={{ fontSize: '0.8rem', color: 'var(--color-text-muted)', marginBottom: 10 }}>权限配置：</p>
                            {['section.read', 'section.update', 'section.delete', 'changelog.read'].map(p => (
                                <label key={p} style={{ display: 'flex', alignItems: 'center', gap: 8, cursor: 'pointer', marginBottom: 8, fontSize: '0.85rem' }}>
                                    <input type="checkbox" checked={permissions.includes(p)} onChange={() => togglePerm(p)} />
                                    {p}
                                </label>
                            ))}
                        </div>
                    )}
                </div>
                <div className="modal-footer">
                    <button className="btn btn-ghost" onClick={onClose}>取消</button>
                    <button className="btn btn-primary" onClick={handleAdd} disabled={!selected}>确认添加</button>
                </div>
            </div>
        </div>
    )
}
