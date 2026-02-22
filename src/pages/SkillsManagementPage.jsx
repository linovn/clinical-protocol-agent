// pages/SkillsManagementPage.jsx
// View, add, edit, delete Skills for each department
import { useState } from 'react'
import { Plus, Edit2, Trash2, BookOpen, ChevronDown, ChevronRight, X, Tag, Save } from 'lucide-react'
import useStore, { DEPARTMENTS } from '../store/useStore'
import { getSkillsByDepartment, SKILLS_FLAT } from '../data/skills/index'

const FIELD_TYPE_OPTIONS = [
    { value: 'textarea', label: '多行文本' },
    { value: 'text', label: '单行文本' },
    { value: 'select', label: '下拉选择' },
]

function SkillFormModal({ skill, department, onClose }) {
    const { addCustomSkill, updateCustomSkill } = useStore()
    const isEdit = !!skill?.isCustom
    const [form, setForm] = useState(skill ? { ...skill } : {
        name: '', description: '', department: department || 'medical',
        version: '1.0', tags: [], fields: [], generateSections: [], promptTemplate: '',
    })
    const [errors, setErrors] = useState({})
    const [tagInput, setTagInput] = useState('')
    const [sectionInput, setSectionInput] = useState('')

    const setField = (key, value) => setForm(f => ({ ...f, [key]: value }))

    const addField = () => {
        setField('fields', [...(form.fields || []), { id: `field_${Date.now()}`, label: '', type: 'textarea', placeholder: '', required: false }])
    }
    const updateField = (idx, key, value) => {
        const newFields = [...(form.fields || [])]
        newFields[idx] = { ...newFields[idx], [key]: value }
        setField('fields', newFields)
    }
    const removeField = (idx) => setField('fields', form.fields.filter((_, i) => i !== idx))

    const addTag = () => {
        if (tagInput.trim() && !form.tags?.includes(tagInput.trim())) {
            setField('tags', [...(form.tags || []), tagInput.trim()])
            setTagInput('')
        }
    }
    const removeTag = (tag) => setField('tags', form.tags.filter(t => t !== tag))

    const addSection = () => {
        if (sectionInput.trim() && !form.generateSections?.includes(sectionInput.trim())) {
            setField('generateSections', [...(form.generateSections || []), sectionInput.trim()])
            setSectionInput('')
        }
    }

    const handleSave = () => {
        const errs = {}
        if (!form.name.trim()) errs.name = '请填写Skill名称'
        if (!form.description.trim()) errs.description = '请填写描述'
        if (Object.keys(errs).length > 0) { setErrors(errs); return }
        if (isEdit) {
            updateCustomSkill(skill.id, form)
        } else {
            addCustomSkill(form)
        }
        onClose()
    }

    return (
        <div className="modal-overlay" onClick={e => e.target === e.currentTarget && onClose()}>
            <div className="modal modal-xl animate-slide-in" style={{ maxHeight: '90vh' }}>
                <div className="modal-header">
                    <h3>{isEdit ? '编辑Skill' : '创建自定义Skill'}</h3>
                    <button className="btn btn-ghost btn-icon" onClick={onClose}><X size={18} /></button>
                </div>
                <div className="modal-body" style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
                    {/* Basic Info */}
                    <div className="grid-2">
                        <div className="form-group">
                            <label className="form-label">Skill名称 <span className="required">*</span></label>
                            <input className="form-input" value={form.name} onChange={e => setField('name', e.target.value)} placeholder="例：肿瘤学III期研究方案" />
                            {errors.name && <div className="form-error">{errors.name}</div>}
                        </div>
                        <div className="form-group">
                            <label className="form-label">适用部门</label>
                            <select className="form-select" value={form.department} onChange={e => setField('department', e.target.value)}>
                                {Object.values(DEPARTMENTS).map(d => <option key={d.id} value={d.id}>{d.label}</option>)}
                            </select>
                        </div>
                    </div>

                    <div className="form-group">
                        <label className="form-label">描述 <span className="required">*</span></label>
                        <input className="form-input" value={form.description} onChange={e => setField('description', e.target.value)} placeholder="简要描述此Skill的适用场景" />
                        {errors.description && <div className="form-error">{errors.description}</div>}
                    </div>

                    {/* Tags */}
                    <div className="form-group">
                        <label className="form-label">标签</label>
                        <div className="tags-container" onClick={e => e.currentTarget.querySelector('input')?.focus()}>
                            {(form.tags || []).map(tag => (
                                <span key={tag} className="tag">
                                    {tag}
                                    <button className="tag-remove" onClick={() => removeTag(tag)}><X size={10} /></button>
                                </span>
                            ))}
                            <input
                                className="tag-input"
                                placeholder="输入标签后按Enter"
                                value={tagInput}
                                onChange={e => setTagInput(e.target.value)}
                                onKeyDown={e => e.key === 'Enter' && (addTag(), e.preventDefault())}
                            />
                        </div>
                    </div>

                    {/* Generate Sections */}
                    <div className="form-group">
                        <label className="form-label">生成的方案章节 (section IDs)</label>
                        <div className="tags-container">
                            {(form.generateSections || []).map(s => (
                                <span key={s} className="tag" style={{ background: 'rgba(26,115,232,0.1)' }}>
                                    {s}
                                    <button className="tag-remove" onClick={() => setField('generateSections', form.generateSections.filter(x => x !== s))}><X size={10} /></button>
                                </span>
                            ))}
                            <input
                                className="tag-input"
                                placeholder="例：background, inclusion（按Enter添加）"
                                value={sectionInput}
                                onChange={e => setSectionInput(e.target.value)}
                                onKeyDown={e => e.key === 'Enter' && (addSection(), e.preventDefault())}
                            />
                        </div>
                        <div className="form-hint">可用IDs：background, rationale, primary_objective, secondary_objective, inclusion, exclusion, sample_size, stat_methods, analysis_sets, interim, drug_info, dosing, concomitant, schedule, assessments, lab, duration, ae_def, ae_reporting, dsmb, exploratory_objective, summary, design_overview</div>
                    </div>

                    {/* Input Fields Designer */}
                    <div>
                        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 12 }}>
                            <label className="form-label" style={{ margin: 0 }}>输入字段设计</label>
                            <button className="btn btn-secondary btn-sm" onClick={addField}><Plus size={13} /> 添加字段</button>
                        </div>
                        {(form.fields || []).length === 0 && (
                            <div style={{ textAlign: 'center', padding: 20, color: 'var(--color-text-muted)', fontSize: '0.85rem', border: '1px dashed var(--color-border)', borderRadius: 'var(--radius-md)' }}>
                                暂无字段，点击"添加字段"开始设计
                            </div>
                        )}
                        {(form.fields || []).map((field, idx) => (
                            <div key={field.id} style={{ padding: '14px 16px', border: '1px solid var(--color-border)', borderRadius: 'var(--radius-md)', marginBottom: 10, background: 'var(--color-bg-input)' }}>
                                <div className="grid-2" style={{ marginBottom: 10 }}>
                                    <div className="form-group" style={{ gap: 4 }}>
                                        <label className="form-label" style={{ fontSize: '0.75rem' }}>字段标签</label>
                                        <input className="form-input" style={{ fontSize: '0.85rem' }} value={field.label} onChange={e => updateField(idx, 'label', e.target.value)} placeholder="字段显示名称" />
                                    </div>
                                    <div className="form-group" style={{ gap: 4 }}>
                                        <label className="form-label" style={{ fontSize: '0.75rem' }}>字段ID</label>
                                        <input className="form-input" style={{ fontSize: '0.85rem' }} value={field.id} onChange={e => updateField(idx, 'id', e.target.value)} placeholder="field_id" />
                                    </div>
                                </div>
                                <div className="grid-2" style={{ marginBottom: 10 }}>
                                    <div className="form-group" style={{ gap: 4 }}>
                                        <label className="form-label" style={{ fontSize: '0.75rem' }}>类型</label>
                                        <select className="form-select" style={{ fontSize: '0.85rem' }} value={field.type} onChange={e => updateField(idx, 'type', e.target.value)}>
                                            {FIELD_TYPE_OPTIONS.map(o => <option key={o.value} value={o.value}>{o.label}</option>)}
                                        </select>
                                    </div>
                                    <div className="form-group" style={{ gap: 4 }}>
                                        <label className="form-label" style={{ fontSize: '0.75rem', display: 'flex', gap: 8, alignItems: 'center' }}>
                                            必填
                                            <input type="checkbox" checked={field.required} onChange={e => updateField(idx, 'required', e.target.checked)} />
                                        </label>
                                    </div>
                                </div>
                                <div className="form-group" style={{ gap: 4 }}>
                                    <label className="form-label" style={{ fontSize: '0.75rem' }}>占位符</label>
                                    <input className="form-input" style={{ fontSize: '0.85rem' }} value={field.placeholder || ''} onChange={e => updateField(idx, 'placeholder', e.target.value)} placeholder="提示用户填写的占位文字" />
                                </div>
                                <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: 8 }}>
                                    <button className="btn btn-danger btn-sm" onClick={() => removeField(idx)}><Trash2 size={12} /> 删除字段</button>
                                </div>
                            </div>
                        ))}
                    </div>

                    {/* Prompt Template */}
                    <div className="form-group">
                        <label className="form-label">AI Prompt模板（可选）</label>
                        <textarea
                            className="form-textarea"
                            style={{ minHeight: 120, fontFamily: 'var(--font-mono)', fontSize: '0.82rem' }}
                            value={form.promptTemplate || ''}
                            onChange={e => setField('promptTemplate', e.target.value)}
                            placeholder="输入AI生成的prompt模板... 使用 {inputs} 引用用户输入，{projectInfo} 引用项目信息"
                        />
                        <div className="form-hint">支持变量：&#123;inputs&#125; = 用户填写内容，&#123;projectInfo&#125; = 项目基本信息</div>
                    </div>
                </div>
                <div className="modal-footer">
                    <button className="btn btn-ghost" onClick={onClose}>取消</button>
                    <button className="btn btn-primary" onClick={handleSave}><Save size={14} /> {isEdit ? '保存修改' : '创建Skill'}</button>
                </div>
            </div>
        </div>
    )
}

function SkillCard({ skill, canDelete, onEdit, onDelete }) {
    const [expanded, setExpanded] = useState(false)
    const dept = DEPARTMENTS[skill.department]

    return (
        <div className="card" style={{ padding: 0, overflow: 'hidden', marginBottom: 12 }}>
            <div style={{ padding: '16px 20px', display: 'flex', alignItems: 'flex-start', gap: 14, cursor: 'pointer' }} onClick={() => setExpanded(!expanded)}>
                <div style={{ width: 40, height: 40, borderRadius: 'var(--radius-md)', background: `${dept?.color}15`, border: `1px solid ${dept?.color}30`, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                    <BookOpen size={18} color={dept?.color} />
                </div>
                <div style={{ flex: 1 }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 4 }}>
                        <span style={{ fontWeight: 600, fontSize: '0.925rem' }}>{skill.name}</span>
                        {skill.isCustom && <span className="badge badge-orange" style={{ fontSize: '0.68rem' }}>自定义</span>}
                        <span className="badge badge-gray" style={{ fontSize: '0.68rem' }}>v{skill.version}</span>
                    </div>
                    <p style={{ fontSize: '0.82rem', color: 'var(--color-text-muted)', marginBottom: 8 }}>{skill.description}</p>
                    <div style={{ display: 'flex', gap: 4, flexWrap: 'wrap' }}>
                        {skill.tags?.map(tag => <span key={tag} className="badge badge-blue" style={{ fontSize: '0.68rem' }}>{tag}</span>)}
                    </div>
                </div>
                <div style={{ display: 'flex', gap: 6, flexShrink: 0 }}>
                    {skill.isCustom && (
                        <>
                            <button className="btn btn-secondary btn-sm" onClick={e => { e.stopPropagation(); onEdit(skill) }}><Edit2 size={12} /></button>
                            {canDelete && <button className="btn btn-danger btn-sm" onClick={e => { e.stopPropagation(); onDelete(skill.id) }}><Trash2 size={12} /></button>}
                        </>
                    )}
                    {expanded ? <ChevronDown size={16} color="var(--color-text-muted)" /> : <ChevronRight size={16} color="var(--color-text-muted)" />}
                </div>
            </div>
            {expanded && (
                <div style={{ padding: '0 20px 20px', borderTop: '1px solid var(--color-border)' }}>
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16, paddingTop: 16 }}>
                        <div>
                            <div style={{ fontSize: '0.75rem', color: 'var(--color-text-muted)', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: 8 }}>输入字段 ({skill.fields?.length || 0})</div>
                            {skill.fields?.map(f => (
                                <div key={f.id} style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '6px 0', borderBottom: '1px solid rgba(26,115,232,0.05)', fontSize: '0.82rem' }}>
                                    <span style={{ color: 'var(--color-text-secondary)' }}>{f.label}</span>
                                    {f.required && <span className="badge badge-red" style={{ fontSize: '0.65rem' }}>必填</span>}
                                    <span className="badge badge-gray" style={{ fontSize: '0.65rem', marginLeft: 'auto' }}>{f.type}</span>
                                </div>
                            ))}
                        </div>
                        <div>
                            <div style={{ fontSize: '0.75rem', color: 'var(--color-text-muted)', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: 8 }}>生成章节</div>
                            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 4 }}>
                                {skill.generateSections?.map(s => <span key={s} className="badge badge-cyan" style={{ fontSize: '0.72rem' }}>{s}</span>)}
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </div>
    )
}

export default function SkillsManagementPage() {
    const { currentUser, customSkills, deleteCustomSkill } = useStore()
    const [filterDept, setFilterDept] = useState('all')
    const [showCreate, setShowCreate] = useState(false)
    const [editSkill, setEditSkill] = useState(null)

    const isAdmin = currentUser?.role === 'admin'

    // Merge built-in and custom skills
    const builtinSkills = SKILLS_FLAT
    const allSkills = [...builtinSkills, ...(customSkills || [])]
    const filtered = filterDept === 'all' ? allSkills : allSkills.filter(s => s.department === filterDept)

    const byDept = {}
    filtered.forEach(s => {
        if (!byDept[s.department]) byDept[s.department] = []
        byDept[s.department].push(s)
    })

    const stats = {
        total: allSkills.length,
        builtin: builtinSkills.length,
        custom: (customSkills || []).length,
        depts: Object.keys(DEPARTMENTS).filter(d => allSkills.some(s => s.department === d)).length,
    }

    return (
        <div className="page-content">
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 24 }}>
                <div>
                    <h2 style={{ marginBottom: 4 }}>Skills 管理</h2>
                    <p style={{ color: 'var(--color-text-muted)', fontSize: '0.875rem', margin: 0 }}>管理各部门AI代理的专业技能模板，支持自定义字段和提示词</p>
                </div>
                <button className="btn btn-primary" onClick={() => setShowCreate(true)}>
                    <Plus size={16} /> 创建自定义Skill
                </button>
            </div>

            {/* Stats */}
            <div className="grid-4" style={{ marginBottom: 28 }}>
                {[
                    { label: '全部Skills', value: stats.total, color: 'var(--color-brand-primary)' },
                    { label: '内置Skills', value: stats.builtin, color: 'var(--color-text-muted)' },
                    { label: '自定义Skills', value: stats.custom, color: '#ff9800' },
                    { label: '覆盖部门', value: stats.depts, color: '#34a853' },
                ].map(s => (
                    <div key={s.label} className="stat-card">
                        <div className="stat-value" style={{ fontSize: '1.5rem', color: s.color }}>{s.value}</div>
                        <div className="stat-label">{s.label}</div>
                    </div>
                ))}
            </div>

            {/* Filter */}
            <div style={{ display: 'flex', gap: 8, marginBottom: 24, flexWrap: 'wrap' }}>
                <button className={`btn ${filterDept === 'all' ? 'btn-primary' : 'btn-secondary'} btn-sm`} onClick={() => setFilterDept('all')}>全部</button>
                {Object.values(DEPARTMENTS).map(d => (
                    <button key={d.id} className={`btn ${filterDept === d.id ? 'btn-primary' : 'btn-secondary'} btn-sm`} style={{ borderColor: filterDept === d.id ? '' : d.color, color: filterDept === d.id ? '' : d.color }} onClick={() => setFilterDept(d.id)}>
                        {d.label}
                    </button>
                ))}
            </div>

            {/* Skill Cards by Department */}
            {Object.entries(byDept).map(([dept, skills]) => {
                const deptInfo = DEPARTMENTS[dept]
                return (
                    <div key={dept} style={{ marginBottom: 32 }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 14 }}>
                            <div style={{ width: 10, height: 10, borderRadius: '50%', background: deptInfo?.color, flexShrink: 0 }} />
                            <h4 style={{ fontSize: '0.95rem', color: deptInfo?.color }}>{deptInfo?.label}</h4>
                            <span className="badge badge-gray" style={{ fontSize: '0.7rem' }}>{skills.length} 个Skill</span>
                            <div style={{ flex: 1, height: 1, background: 'var(--color-border)' }} />
                        </div>
                        {skills.map(skill => (
                            <SkillCard
                                key={skill.id}
                                skill={skill}
                                canDelete={isAdmin}
                                onEdit={setEditSkill}
                                onDelete={(id) => { if (confirm('确定删除此Skill?')) deleteCustomSkill(id) }}
                            />
                        ))}
                    </div>
                )
            })}

            {filtered.length === 0 && (
                <div className="empty-state">
                    <div className="empty-state-icon"><BookOpen size={28} color="var(--color-brand-primary)" /></div>
                    <h4>暂无Skills</h4>
                </div>
            )}

            {showCreate && <SkillFormModal department={filterDept === 'all' ? 'medical' : filterDept} onClose={() => setShowCreate(false)} />}
            {editSkill && <SkillFormModal skill={editSkill} department={editSkill.department} onClose={() => setEditSkill(null)} />}
        </div>
    )
}
