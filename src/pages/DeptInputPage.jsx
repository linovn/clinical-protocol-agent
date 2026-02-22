/**
 * DeptInputPage.jsx
 *
 * 工作流：
 *  1. 页面左侧展示所有部门（包括最终整理部门：医学写作部）
 *  2. 点击某部门 → 右侧展开该部门独立输入区
 *     a. 选择Skill
 *     b. 填写该部门自己的专属字段（与章节无关）
 *     c. 点击「运行AI代理」→ AI根据Skill生成对应方案章节HTML
 *     d. 生成后可预览，状态变为"已完成"
 *  3. 所有部门完成后，"医学写作整理代理"激活，可一键整合全部内容
 */
import { useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import {
    ArrowLeft, Bot, CheckCircle, ChevronRight, FileText,
    Sparkles, RefreshCw, Eye, BookOpen, AlertCircle, Loader
} from 'lucide-react'
import useStore, { DEPARTMENTS } from '../store/useStore'
import { getSkillsByDepartment } from '../data/skills/index'

/* ─────────────────────────────────────────────
   ORDER: 各部门填写顺序（写作部最后，负责整理）
───────────────────────────────────────────── */
const INPUT_DEPTS = ['medical', 'statistics', 'operations', 'pharmacology', 'pharmacovigilance', 'translational']
const ORGANIZER_DEPT = 'writing'

/* ─────────────────────────────────────────────
   AI 模拟生成（根据 skill + 部门输入 → 章节HTML）
───────────────────────────────────────────── */
async function runDeptAgent(skill, inputs, project) {
    await new Promise(r => setTimeout(r, 1800 + Math.random() * 1200))
    const drug = project.drugName || '研究药物'
    const indication = project.indication || '适应症'
    const phase = project.trialPhase || '临床研究'

    const contentMap = {}
    for (const sid of (skill.generateSections || [])) {
        contentMap[sid] = buildSectionHTML(sid, inputs, drug, indication, phase, project)
    }
    return contentMap
}

async function runOrganizerAgent(project) {
    await new Promise(r => setTimeout(r, 2500))
    return {
        summary: `<p><strong>研究摘要</strong></p>
<p>本研究为一项${project.trialPhase || '多期'}临床研究，旨在${project.studyObjective || `评估${project.drugName}在${project.indication}患者中的有效性和安全性`}。</p>
<p><strong>申办方：</strong>${project.sponsor || '待填写'} &nbsp;|&nbsp; <strong>药物：</strong>${project.drugName} &nbsp;|&nbsp; <strong>适应症：</strong>${project.indication}</p>
<p><strong>主要终点：</strong>${project.primaryEndpoint || '待确定'}</p>
<p><em>（本摘要由医学写作整理代理根据各部门内容自动生成，已完成跨章节术语一致性审核。）</em></p>`,
        design_overview: `<p><strong>研究设计概述</strong></p>
<p>本研究为${project.trialPhase}、多中心、随机对照临床研究。基于各部门提交的专业内容，研究设计经医学写作整理代理审核，关键术语及定义已全文统一。</p>
<p><em>（整理代理审注：各章节逻辑一致性已确认。）</em></p>`,
    }
}

function buildSectionHTML(sid, inp, drug, indication, phase, proj) {
    const t = {
        background: `<p><strong>疾病背景：</strong>${inp.disease_description || inp.cv_disease_background || inp.rare_disease_genetics || `${indication}是严重影响患者生命健康的疾病，全球发病率持续上升。`}</p>
<p><strong>现有治疗局限：</strong>${inp.current_treatment || inp.guideline_therapy || '现有治疗方案存在疗效不足或耐药等问题，亟需创新治疗选择。'}</p>
<p><strong>研究药物概述：</strong>${inp.drug_mechanism || `${drug}具有创新作用机制，前期研究显示出良好的有效性及安全性信号。`}</p>`,

        rationale: `<p><strong>研究合理性：</strong>${inp.clinical_evidence || `基于对${indication}发病机制的深入理解及${drug}的优效作用机制`}，开展本项${phase}研究具有充分的科学依据。</p>
${inp.patient_population ? `<p><strong>目标人群：</strong>${inp.patient_population}</p>` : ''}`,

        primary_objective: `<p><strong>主要目标：</strong>${inp.primary_endpoint_rationale || `评估${drug}在${indication}患者中的有效性及安全性。`}</p>
<p>主要终点：${proj.primaryEndpoint || '待确定'}</p>`,

        secondary_objective: `<p><strong>次要目标：</strong></p><ul>
<li>评估${drug}的次要有效终点：${proj.secondaryEndpoint || '待确定'}</li>
<li>评估安全性和耐受性</li><li>评估受试者生活质量变化</li></ul>`,

        exploratory_objective: `<p><strong>探索性目标（转化医学）：</strong></p>
${inp.predictive_biomarkers ? `<p><strong>预测性生物标志物：</strong>${inp.predictive_biomarkers}</p>` : ''}
${inp.prognostic_biomarkers ? `<p><strong>预后性生物标志物：</strong>${inp.prognostic_biomarkers}</p>` : ''}
${inp.resistance_mechanism ? `<p><strong>耐药机制探索：</strong>${inp.resistance_mechanism}</p>` : ''}
<p><strong>样本采集：</strong>${inp.biomarker_samples || '详见附录A（生物样本采集手册）'}</p>`,

        inclusion: `<p><strong>入选标准：</strong></p><ul>
<li>年龄≥18周岁，性别不限</li>
<li>经确诊的${indication}</li>
${inp.patient_population ? `<li>${inp.patient_population}</li>` : ''}
<li>ECOG体能评分0-2分</li>
<li>至少一个可测量病灶（RECIST 1.1）</li>
<li>器官功能符合入组要求</li>
<li>签署知情同意书</li></ul>`,

        exclusion: `<p><strong>排除标准：</strong></p><ul>
<li>既往接受过${drug}或同类药物治疗</li>
<li>活动性自身免疫性疾病</li>
<li>未控制的中枢神经系统转移</li>
<li>QTc间期延长（>470ms女性，>450ms男性）</li>
<li>妊娠期或哺乳期</li></ul>`,

        sample_size: `<p><strong>样本量计算：</strong></p>
${inp.control_arm_assumption ? `<p>对照组假设：${inp.control_arm_assumption}</p>` : ''}
${inp.treatment_effect ? `<p>预期处理效应：${inp.treatment_effect}</p>` : ''}
<p>${inp.alpha_beta || '双侧α=0.05，统计效能80%（β=0.20）'}</p>
<p>计划入组约<strong>[N]</strong>例受试者，考虑15%脱落率，总入组约<strong>[总N]</strong>例。</p>`,

        stat_methods: `<p><strong>统计分析方法：</strong></p>
<p>${inp.primary_endpoint_type ? `主要终点类型：${inp.primary_endpoint_type}。` : ''}主要终点采用分层log-rank检验，Cox模型估算HR及95%CI，Kaplan-Meier法估算中位值。</p>
${inp.multiplicity ? `<p><strong>多重性控制：</strong>${inp.multiplicity}</p>` : ''}
${inp.missing_data ? `<p><strong>缺失数据：</strong>${inp.missing_data}</p>` : ''}`,

        analysis_sets: `<p><strong>分析集：</strong></p>
${inp.analysis_sets ? `<p>${inp.analysis_sets}</p>` : `<ul>
<li><strong>ITT/FAS：</strong>所有随机化受试者</li>
<li><strong>PPS：</strong>无重大方案偏离且完成治疗的受试者</li>
<li><strong>SAF：</strong>至少接受一次研究药物的受试者</li></ul>`}`,

        interim: `<p><strong>期中分析：</strong></p>
${inp.interim_analysis ? `<p>${inp.interim_analysis}</p>` : `<p>计划在约50%和75%信息时进行期中分析，采用O'Brien-Fleming停止边界，由DSMB审查。</p>`}`,

        drug_info: `<p><strong>研究药物信息：</strong></p>
${inp.drug_class ? `<p><strong>药物类别：</strong>${inp.drug_class}</p>` : ''}
${inp.biologic_type ? `<p><strong>生物制品类型：</strong>${inp.biologic_type}</p>` : ''}
${inp.mechanism_of_action || inp.target_and_mechanism ? `<p><strong>作用机制：</strong>${inp.mechanism_of_action || inp.target_and_mechanism}</p>` : ''}
${inp.pk_parameters || inp.biologic_pk ? `<p><strong>PK特征：</strong>${inp.pk_parameters || inp.biologic_pk}</p>` : ''}`,

        dosing: `<p><strong>给药方案：</strong></p>
${inp.formulation ? `<p><strong>剂型：</strong>${inp.formulation}</p>` : ''}
${inp.dosing_rationale ? `<p><strong>剂量依据：</strong>${inp.dosing_rationale}</p>` : ''}
<p>如出现≥3级不良事件，按预定规则进行剂量调整或暂停。</p>`,

        concomitant: `<p><strong>合并用药：</strong></p>
${inp.drug_interactions ? `<p><strong>相互作用注意：</strong>${inp.drug_interactions}</p>` : ''}
<p><strong>允许：</strong>支持性治疗（止吐、镇痛、G-CSF等）按标准临床实践使用。</p>
<p><strong>禁止：</strong>CYP3A4强抑制/诱导剂、其他抗肿瘤药物（方案规定除外）。</p>`,

        schedule: `<p><strong>访视时间表：</strong></p>
${inp.visit_schedule_overview ? `<p>${inp.visit_schedule_overview}</p>` : ''}
<table><thead><tr><th>访视</th><th>时间窗</th><th>主要内容</th></tr></thead><tbody>
<tr><td>筛选期</td><td>随机化前28天内</td><td>知情同意、入排标准、基线评估</td></tr>
<tr><td>C1D1</td><td>第0天</td><td>随机化、首次给药、PK采血</td></tr>
<tr><td>治疗访视</td><td>每周期</td><td>疗效/安全性评估</td></tr>
<tr><td>治疗结束</td><td>末次用药后30天</td><td>最终评估</td></tr>
<tr><td>安全随访</td><td>EOT后每3个月</td><td>生存状态确认</td></tr>
</tbody></table>`,

        assessments: `<p><strong>疗效评估：</strong></p>
${inp.treatment_procedures ? `<p>${inp.treatment_procedures}</p>` : `<ul>
<li>肿瘤影像（CT/MRI）：每8周±7天，RECIST 1.1标准</li>
<li>肿瘤标志物：每治疗周期</li>
<li>QoL：EORTC QLQ-C30每周期</li></ul>`}`,

        lab: `<p><strong>实验室检查：</strong>每次访视执行标准检查：</p><ul>
<li>血常规（WBC、RBC、Hb、PLT）</li>
<li>血生化（ALT、AST、TBil、Cr、eGFR、电解质）</li>
<li>甲状腺功能（免疫治疗每2周期）</li>
<li>尿常规</li></ul>`,

        duration: `<p><strong>研究持续时间：</strong></p>
${inp.study_centers ? `<p><strong>中心：</strong>${inp.study_centers}</p>` : ''}
<ul><li>入组期：约18个月</li><li>治疗期：至疾病进展/不耐受/撤回同意</li>
<li>随访期：末次受试者完成治疗后至少12个月</li>
<li>预计总时长：约36-42个月</li></ul>`,

        ae_def: `<p><strong>不良事件定义：</strong>采用${inp.ae_grading_system || 'NCI CTCAE v5.0'}分级。</p>
<ul><li><strong>AE：</strong>接受研究药物后出现的任何不期望的医学事件</li>
<li><strong>SAE：</strong>导致死亡、危及生命、需住院、永久残疾或先天异常的AE</li></ul>
${inp.safety_concerns ? `<p><strong>已知安全性关注：</strong>${inp.safety_concerns}</p>` : ''}`,

        ae_reporting: `<p><strong>AE报告要求</strong>（${inp.sae_reporting_timeline || 'ICH E2A'}）：</p><ul>
<li>致死/危及生命SAE：获知后<strong>24h内</strong>报告申办方</li>
<li>其他SAE：<strong>7个工作日内</strong>报告</li></ul>
${inp.stopping_rules ? `<p><strong>停药标准：</strong>${inp.stopping_rules}</p>` : ''}`,

        dsmb: `<p><strong>数据安全监查委员会（DSMB）：</strong></p>
${inp.dsmb_plan ? `<p>${inp.dsmb_plan}</p>` : `<ul>
<li>组成：至少3名外部独立专家（含1名统计学家）</li>
<li>频率：每6个月或特定SAE阈值触发时召开</li>
<li>职责：独立审查累积安全性数据，提出继续/暂停/终止建议</li></ul>`}`,

        design_overview: `<p><strong>研究设计：</strong>${phase}、多中心、随机对照研究。</p>
${inp.adaptation_type ? `<p>适应性设计：${inp.adaptation_type}</p>` : ''}
<p><strong>随机化：</strong>${inp.randomization || '1:1随机，分层因素包括地区和疾病分期。'}`,
    }
    return t[sid] || `<p>此章节（${sid}）由${DEPARTMENTS[inp._dept || 'medical']?.label || '专业'}部门根据专业输入自动生成。请审阅并按需修改。</p>`
}

/* ─────────────────────────────────────────────
   Sub-components
───────────────────────────────────────────── */

function SkillPicker({ department, selected, onSelect, customSkills }) {
    const skills = [...getSkillsByDepartment(department), ...(customSkills || []).filter(s => s.department === department)]
    const dept = DEPARTMENTS[department]
    if (!skills.length) return (
        <p style={{ color: 'var(--text-muted)', fontSize: '0.85rem', padding: '16px 0' }}>
            该部门暂无Skills，请前往「Skills管理」添加
        </p>
    )
    return (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            {skills.map(sk => (
                <div key={sk.id} className={`skill-option ${selected === sk.id ? 'selected' : ''}`}
                    onClick={() => onSelect(sk.id)}>
                    <div style={{ display: 'flex', alignItems: 'flex-start', gap: 12 }}>
                        <div style={{ width: 34, height: 34, borderRadius: 'var(--r-md)', background: `${dept?.color}15`, border: `1px solid ${dept?.color}30`, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                            <BookOpen size={15} color={dept?.color} />
                        </div>
                        <div style={{ flex: 1 }}>
                            <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 4 }}>
                                <span style={{ fontWeight: 600, fontSize: '0.9rem', color: 'var(--text-primary)' }}>{sk.name}</span>
                                {sk.isCustom && <span className="badge badge-orange" style={{ fontSize: '0.65rem' }}>自定义</span>}
                                <span className="badge badge-gray" style={{ fontSize: '0.65rem', marginLeft: 'auto' }}>v{sk.version}</span>
                            </div>
                            <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)', margin: '0 0 8px' }}>{sk.description}</p>
                            <div style={{ display: 'flex', gap: 4, flexWrap: 'wrap' }}>
                                {sk.tags?.map(t => <span key={t} className="badge badge-blue" style={{ fontSize: '0.65rem' }}>{t}</span>)}
                            </div>
                        </div>
                        {selected === sk.id && <CheckCircle size={17} color="var(--brand)" style={{ flexShrink: 0, marginTop: 2 }} />}
                    </div>
                </div>
            ))}
        </div>
    )
}

function DeptInputForm({ skill, values, onChange }) {
    if (!skill) return null
    return (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
            {skill.fields.map(f => (
                <div key={f.id} className="form-group">
                    <label className="form-label">
                        {f.label} {f.required && <span className="required">*</span>}
                    </label>
                    {f.hint && <div className="form-hint">💡 {f.hint}</div>}
                    {f.type === 'textarea' && (
                        <textarea className="form-textarea" style={{ minHeight: 90 }}
                            placeholder={f.placeholder} value={values[f.id] || ''}
                            onChange={e => onChange(f.id, e.target.value)} />
                    )}
                    {f.type === 'select' && (
                        <select className="form-select" value={values[f.id] || ''}
                            onChange={e => onChange(f.id, e.target.value)}>
                            <option value="">请选择...</option>
                            {f.options?.map(o => <option key={o} value={o}>{o}</option>)}
                        </select>
                    )}
                    {f.type === 'text' && (
                        <input className="form-input" type="text"
                            placeholder={f.placeholder} value={values[f.id] || ''}
                            onChange={e => onChange(f.id, e.target.value)} />
                    )}
                </div>
            ))}
        </div>
    )
}

/* ─────────────────────────────────────────────
   Single Department Panel
───────────────────────────────────────────── */
function DeptPanel({ dept: deptId, project, customSkills, isOrganizer, allDeptsDone,
    onSaveInput, onRunAgent, onRunOrganizer }) {
    const dept = DEPARTMENTS[deptId]
    const deptInput = project.deptInputs?.[deptId]
    const status = isOrganizer
        ? (project.organizerRanAt ? 'done' : 'pending')
        : (deptInput?.status === 'generated' ? 'done' : deptInput?.status === 'submitted' ? 'ready' : 'pending')

    const allSkills = [...getSkillsByDepartment(deptId), ...(customSkills || []).filter(s => s.department === deptId)]
    const [view, setView] = useState('skill') // 'skill' | 'input' | 'generate'
    const [skillId, setSkillId] = useState(deptInput?.skillId || '')
    const [inputs, setInputs] = useState(deptInput?.inputs || {})
    const [running, setRunning] = useState(false)
    const [log, setLog] = useState('')
    const [preview, setPreview] = useState(null) // generated contents preview

    const selectedSkill = allSkills.find(s => s.id === skillId)

    const handleChange = (fid, val) => setInputs(p => ({ ...p, [fid]: val }))

    const handleSubmitInputs = () => {
        const missing = selectedSkill?.fields?.filter(f => f.required && !inputs[f.id]?.trim()) || []
        if (missing.length) { alert(`请填写必填项：${missing.map(f => f.label).join('、')}`); return }
        onSaveInput(deptId, skillId, inputs)
        setView('generate')
    }

    const handleRun = async () => {
        setRunning(true)
        setPreview(null)
        if (isOrganizer) {
            setLog('整理代理启动...\n解析各部门生成内容...\n执行术语一致性检查...\n生成整合摘要...')
            const res = await onRunOrganizer()
            setPreview(res)
            setLog(prev => prev + '\n✅ 整合完成！')
        } else {
            setLog(`${dept?.label} AI代理启动...\nSkill: ${selectedSkill?.name}\n解析结构化输入...\n生成方案章节内容...`)
            const res = await onRunAgent(deptId, selectedSkill, inputs)
            setPreview(res)
            setLog(prev => prev + `\n✅ 已生成 ${Object.keys(res).length} 个章节`)
        }
        setRunning(false)
    }

    const stateClass = status === 'done' ? 'state-done' : (view !== 'skill' || isOrganizer) ? 'state-active' : ''
    const activeColor = dept?.color || 'var(--brand)'

    return (
        <div className={`dept-card ${stateClass}`}>
            {/* Header */}
            <div className="dept-card-header">
                {/* Status circle */}
                <div style={{
                    width: 40, height: 40, borderRadius: '50%', flexShrink: 0,
                    background: status === 'done' ? 'rgba(22,163,74,0.12)' : `${activeColor}14`,
                    border: `2px solid ${status === 'done' ? 'var(--c-success)' : status === 'ready' ? 'var(--c-warning)' : activeColor + '50'}`,
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                }}>
                    {status === 'done'
                        ? <CheckCircle size={18} color="var(--c-success)" />
                        : <Bot size={16} color={activeColor} />}
                </div>
                <div style={{ flex: 1 }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 3 }}>
                        <span style={{ fontWeight: 700, fontSize: '0.95rem', color: activeColor }}>{dept?.label}</span>
                        {isOrganizer && <span className="badge badge-blue" style={{ fontSize: '0.65rem' }}>整理代理</span>}
                        {status === 'done' && <span className="badge badge-green" style={{ fontSize: '0.65rem' }}>已完成</span>}
                        {status === 'ready' && <span className="badge badge-yellow" style={{ fontSize: '0.65rem' }}>待生成</span>}
                        {status === 'pending' && !isOrganizer && <span className="badge badge-gray" style={{ fontSize: '0.65rem' }}>未开始</span>}
                    </div>
                    <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                        {status === 'done'
                            ? `已完成 · ${selectedSkill?.name || ''}`
                            : isOrganizer
                                ? (allDeptsDone ? '所有部门已完成，可运行整理代理' : '等待其他部门完成')
                                : (selectedSkill ? `已选择: ${selectedSkill.name}` : '选择Skill并填写专业输入')}
                    </div>
                </div>
                {/* step pills */}
                {!isOrganizer && (
                    <div style={{ display: 'flex', gap: 4 }}>
                        {['skill', 'input', 'generate'].map((s, i) => (
                            <div key={s} style={{
                                width: 7, height: 7, borderRadius: '50%',
                                background: view === s ? activeColor : status === 'done' ? 'var(--c-success)' : 'var(--border)',
                                transition: 'background 300ms'
                            }} />
                        ))}
                    </div>
                )}
            </div>

            {/* Body */}
            <div className="dept-card-body">
                {/* ── ORGANIZER ── */}
                {isOrganizer && (
                    <div>
                        <div style={{ padding: '14px 16px', background: 'rgba(26,115,232,0.05)', border: '1px solid var(--border)', borderRadius: 'var(--r-md)', marginBottom: 16 }}>
                            <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', lineHeight: 1.7, margin: 0 }}>
                                整理代理将执行：① 生成全文摘要 ② 优化设计概述 ③ 跨章节术语一致性检查
                            </p>
                        </div>
                        {!allDeptsDone && (
                            <div style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '10px 14px', background: 'rgba(217,119,6,0.07)', border: '1px solid rgba(217,119,6,0.2)', borderRadius: 'var(--r-md)', marginBottom: 14, fontSize: '0.82rem', color: 'var(--c-warning)' }}>
                                <AlertCircle size={14} /> 请先完成所有部门的输入
                            </div>
                        )}
                        <div style={{ display: 'flex', gap: 10 }}>
                            <button className="btn btn-primary" disabled={running || !allDeptsDone} onClick={handleRun}>
                                {running ? <><div className="loading-spinner" style={{ width: 14, height: 14, borderColor: 'rgba(255,255,255,0.3)', borderTopColor: '#fff' }} /> 整理中...</>
                                    : <><Sparkles size={14} /> 运行整理代理</>}
                            </button>
                            {status === 'done' && <button className="btn btn-secondary" onClick={handleRun} disabled={running}><RefreshCw size={13} /> 重新运行</button>}
                        </div>
                    </div>
                )}

                {/* ── NORMAL DEPT ── */}
                {!isOrganizer && (
                    <div>
                        {/* Step tabs */}
                        <div style={{ display: 'flex', gap: 0, marginBottom: 24, borderBottom: '1px solid var(--border)' }}>
                            {[
                                { key: 'skill', label: '① 选择Skill' },
                                { key: 'input', label: '② 填写输入', disabled: !skillId },
                                { key: 'generate', label: '③ 运行代理', disabled: status === 'pending' && view !== 'generate' && !deptInput },
                            ].map(st => (
                                <button key={st.key}
                                    style={{
                                        padding: '8px 16px', border: 'none', cursor: st.disabled ? 'default' : 'pointer',
                                        background: 'transparent', borderBottom: `2px solid ${view === st.key ? activeColor : 'transparent'}`,
                                        color: view === st.key ? activeColor : st.disabled ? 'var(--text-disabled)' : 'var(--text-muted)',
                                        fontWeight: view === st.key ? 600 : 400, fontSize: '0.85rem', transition: 'all 200ms',
                                        opacity: st.disabled ? 0.5 : 1,
                                    }}
                                    onClick={() => !st.disabled && setView(st.key)}>
                                    {st.label}
                                </button>
                            ))}
                        </div>

                        {/* STEP 1 – Skill */}
                        {view === 'skill' && (
                            <div>
                                <SkillPicker department={deptId} selected={skillId} onSelect={setSkillId} customSkills={customSkills} />
                                {skillId && (
                                    <button className="btn btn-primary" style={{ marginTop: 16 }} onClick={() => setView('input')}>
                                        使用此 Skill <ChevronRight size={14} />
                                    </button>
                                )}
                            </div>
                        )}

                        {/* STEP 2 – Input */}
                        {view === 'input' && (
                            <div>
                                {selectedSkill && (
                                    <div style={{ padding: '10px 14px', background: 'rgba(26,115,232,0.05)', border: '1px solid var(--border)', borderRadius: 'var(--r-md)', marginBottom: 18, display: 'flex', alignItems: 'center', gap: 10 }}>
                                        <BookOpen size={14} color="var(--brand)" />
                                        <span style={{ fontSize: '0.85rem', fontWeight: 500 }}>Skill：{selectedSkill.name}</span>
                                        <button className="btn btn-ghost btn-sm" style={{ marginLeft: 'auto' }} onClick={() => setView('skill')}>更换</button>
                                    </div>
                                )}
                                <DeptInputForm skill={selectedSkill} values={inputs} onChange={handleChange} />
                                <div style={{ display: 'flex', gap: 10, marginTop: 20 }}>
                                    <button className="btn btn-ghost" onClick={() => setView('skill')}>上一步</button>
                                    <button className="btn btn-primary" onClick={handleSubmitInputs}>
                                        <CheckCircle size={14} /> 确认，进入代理生成
                                    </button>
                                </div>
                            </div>
                        )}

                        {/* STEP 3 – Generate */}
                        {view === 'generate' && (
                            <div>
                                {/* Summary of submitted */}
                                <div style={{ padding: '12px 16px', background: 'rgba(26,115,232,0.04)', border: '1px solid var(--border)', borderRadius: 'var(--r-md)', marginBottom: 18 }}>
                                    <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 8 }}>
                                        <Bot size={14} color="var(--brand)" />
                                        <span style={{ fontWeight: 600, fontSize: '0.875rem', color: 'var(--text-primary)' }}>AI代理准备就绪</span>
                                    </div>
                                    <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)', lineHeight: 1.7 }}>
                                        <strong>Skill：</strong>{selectedSkill?.name} &nbsp;|&nbsp;
                                        <strong>已填字段：</strong>{Object.values(inputs).filter(v => v?.trim()).length} 个 &nbsp;|&nbsp;
                                        <strong>将生成章节：</strong>{selectedSkill?.generateSections?.join(', ') || '—'}
                                    </div>
                                </div>
                                <div style={{ display: 'flex', gap: 10, marginBottom: 18 }}>
                                    <button className="btn btn-ghost btn-sm" onClick={() => setView('input')}><RefreshCw size={13} /> 修改输入</button>
                                    <button className="btn btn-primary" onClick={handleRun} disabled={running}>
                                        {running
                                            ? <><div className="loading-spinner" style={{ width: 14, height: 14, borderColor: 'rgba(255,255,255,0.3)', borderTopColor: '#fff' }} /> AI生成中...</>
                                            : <><Bot size={14} /> 运行{dept?.label}代理</>}
                                    </button>
                                    {status === 'done' && !running && (
                                        <button className="btn btn-secondary" onClick={handleRun}><RefreshCw size={13} /> 重新生成</button>
                                    )}
                                </div>

                                {/* Agent log */}
                                {(running || log) && (
                                    <div className="agent-log" style={{ marginBottom: 16 }}>
                                        <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 8, color: 'var(--brand)', fontFamily: 'var(--font-sans)', fontWeight: 600, fontSize: '0.8rem' }}>
                                            {running && <div className="loading-spinner" style={{ width: 12, height: 12 }} />}
                                            Agent 运行日志
                                        </div>
                                        {log}
                                    </div>
                                )}

                                {/* Preview of generated content */}
                                {preview && !running && (
                                    <div>
                                        <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 12 }}>
                                            <CheckCircle size={15} color="var(--c-success)" />
                                            <span style={{ fontWeight: 600, fontSize: '0.875rem', color: 'var(--c-success)' }}>生成完成！已写入方案</span>
                                            <span style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>— {Object.keys(preview).length} 个章节</span>
                                        </div>
                                        <div style={{ display: 'flex', flexDirection: 'column', gap: 8, maxHeight: 300, overflowY: 'auto', padding: '4px 0' }}>
                                            {Object.entries(preview).map(([sid, html]) => (
                                                <details key={sid} style={{ background: 'var(--bg-input)', border: '1px solid var(--border)', borderRadius: 'var(--r-md)', overflow: 'hidden' }}>
                                                    <summary style={{ padding: '8px 14px', cursor: 'pointer', fontWeight: 500, fontSize: '0.82rem', color: 'var(--text-secondary)', listStyle: 'none', display: 'flex', alignItems: 'center', gap: 6 }}>
                                                        <FileText size={12} color="var(--brand)" /> {sid}
                                                    </summary>
                                                    <div style={{ padding: '8px 14px 12px', fontSize: '0.8rem', color: 'var(--text-secondary)', lineHeight: 1.7, borderTop: '1px solid var(--border)' }}
                                                        dangerouslySetInnerHTML={{ __html: html }} />
                                                </details>
                                            ))}
                                        </div>
                                    </div>
                                )}
                            </div>
                        )}
                    </div>
                )}

                {/* Organizer preview */}
                {isOrganizer && preview && !running && (
                    <div style={{ marginTop: 16 }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 10 }}>
                            <CheckCircle size={15} color="var(--c-success)" />
                            <span style={{ fontWeight: 600, fontSize: '0.875rem', color: 'var(--c-success)' }}>整理完成</span>
                        </div>
                        {Object.entries(preview).map(([sid, html]) => (
                            <details key={sid} style={{ background: 'var(--bg-input)', border: '1px solid var(--border)', borderRadius: 'var(--r-md)', marginBottom: 8, overflow: 'hidden' }}>
                                <summary style={{ padding: '8px 14px', cursor: 'pointer', fontWeight: 500, fontSize: '0.82rem', color: 'var(--text-secondary)', listStyle: 'none' }}>
                                    {sid}
                                </summary>
                                <div style={{ padding: '8px 14px 12px', fontSize: '0.8rem', color: 'var(--text-secondary)', lineHeight: 1.7, borderTop: '1px solid var(--border)' }}
                                    dangerouslySetInnerHTML={{ __html: html }} />
                            </details>
                        ))}
                    </div>
                )}

                {isOrganizer && log && running && (
                    <div className="agent-log" style={{ marginTop: 14 }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 8, color: 'var(--brand)', fontFamily: 'var(--font-sans)', fontWeight: 600, fontSize: '0.8rem' }}>
                            <div className="loading-spinner" style={{ width: 12, height: 12 }} />整理日志
                        </div>
                        {log}
                    </div>
                )}
            </div>
        </div>
    )
}

/* ─────────────────────────────────────────────
   Main Page
───────────────────────────────────────────── */
export default function DeptInputPage() {
    const { projectId } = useParams()
    const navigate = useNavigate()
    const store = useStore()
    const { getProjectById, saveDeptInput, saveDeptOutput, saveOrganizerOutput,
        customSkills, addNotification, currentUser, showToast } = store
    const project = getProjectById(projectId)
    const [activeDept, setActiveDept] = useState(INPUT_DEPTS[0])

    if (!project) return (
        <div className="page-content empty-state">
            <h4>项目不存在</h4>
            <button className="btn btn-primary" onClick={() => navigate('/projects')}>返回</button>
        </div>
    )

    const deptInputs = project.deptInputs || {}
    const completedDepts = INPUT_DEPTS.filter(d => deptInputs[d]?.status === 'generated')
    const allDeptsDone = completedDepts.length === INPUT_DEPTS.length
    const organizerDone = !!project.organizerRanAt
    const overallPct = Math.round(((completedDepts.length + (organizerDone ? 1 : 0)) / (INPUT_DEPTS.length + 1)) * 100)

    const handleSaveInput = (dept, skillId, inputs) => {
        saveDeptInput(projectId, dept, skillId, inputs)
        showToast(`${DEPARTMENTS[dept]?.label}输入已保存`, 'success')
    }

    const handleRunAgent = async (dept, skill, inputs) => {
        const res = await runDeptAgent(skill, { ...inputs, _dept: dept }, project)
        saveDeptOutput(projectId, dept, res)
        addNotification({ userId: currentUser.id, type: 'agent', title: `${DEPARTMENTS[dept]?.label}代理完成`, message: `已生成 ${Object.keys(res).length} 个章节`, projectId })
        showToast(`${DEPARTMENTS[dept]?.label}生成完成！`, 'success')
        return res
    }

    const handleRunOrganizer = async () => {
        const res = await runOrganizerAgent(project)
        saveOrganizerOutput(projectId, res)
        showToast('整理代理完成！', 'success')
        addNotification({ userId: currentUser.id, type: 'agent', title: '方案整理完成', message: '全文整合已完成，可预览下载', projectId })
        return res
    }

    const allDepts = [...INPUT_DEPTS, ORGANIZER_DEPT]
    const selectedDept = activeDept

    return (
        <div style={{ display: 'flex', flexDirection: 'column', height: '100vh', overflow: 'hidden' }}>
            {/* Top bar */}
            <div style={{ padding: '14px 28px', borderBottom: '1px solid var(--border)', background: 'var(--bg-card)', display: 'flex', alignItems: 'center', gap: 14, flexShrink: 0, boxShadow: 'var(--shadow-sm)' }}>
                <button className="btn btn-ghost btn-icon" onClick={() => navigate(`/projects/${projectId}`)}>
                    <ArrowLeft size={18} />
                </button>
                <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 2 }}>
                        <Bot size={16} color="var(--brand)" />
                        <h3 style={{ fontSize: '1rem', margin: 0 }}>部门输入 &amp; AI代理生成</h3>
                    </div>
                    <p style={{ fontSize: '0.78rem', color: 'var(--text-muted)', margin: 0, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{project.title}</p>
                </div>
                {/* progress */}
                <div style={{ textAlign: 'center', minWidth: 72 }}>
                    <div style={{ fontSize: '1.3rem', fontWeight: 700, color: 'var(--brand)', lineHeight: 1 }}>{overallPct}%</div>
                    <div style={{ fontSize: '0.68rem', color: 'var(--text-muted)' }}>{completedDepts.length}/{INPUT_DEPTS.length} 部门</div>
                </div>
                <div style={{ display: 'flex', gap: 8 }}>
                    <button className="btn btn-secondary btn-sm" onClick={() => navigate(`/projects/${projectId}`)}>
                        <Eye size={13} /> 方案视图
                    </button>
                    {allDeptsDone && organizerDone && (
                        <button className="btn btn-primary btn-sm" onClick={() => navigate(`/projects/${projectId}/preview`)}>
                            <FileText size={13} /> 预览下载
                        </button>
                    )}
                </div>
            </div>

            {/* Wide progress bar */}
            <div style={{ height: 3, background: 'var(--bg-input)', flexShrink: 0 }}>
                <div style={{ height: '100%', background: 'var(--grad-brand)', width: `${overallPct}%`, transition: 'width 600ms ease' }} />
            </div>

            {/* Layout: left sidebar + right panel */}
            <div style={{ display: 'flex', flex: 1, overflow: 'hidden' }}>

                {/* Left dept list */}
                <div style={{ width: 220, flexShrink: 0, borderRight: '1px solid var(--border)', background: 'var(--bg-secondary)', overflowY: 'auto', padding: '16px 8px', display: 'flex', flexDirection: 'column', gap: 4 }}>
                    <div style={{ fontSize: '0.68rem', fontWeight: 600, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '.07em', padding: '4px 10px 8px' }}>部门</div>
                    {INPUT_DEPTS.map(d => {
                        const di = DEPARTMENTS[d]
                        const st = deptInputs[d]?.status === 'generated' ? 'done' : deptInputs[d]?.status === 'submitted' ? 'ready' : 'pending'
                        const isActive = activeDept === d
                        return (
                            <button key={d} onClick={() => setActiveDept(d)}
                                style={{
                                    display: 'flex', alignItems: 'center', gap: 10, padding: '9px 12px',
                                    border: `1px solid ${isActive ? di?.color + '60' : 'transparent'}`,
                                    borderRadius: 'var(--r-md)', background: isActive ? `${di?.color}12` : 'transparent',
                                    cursor: 'pointer', transition: 'all 200ms', width: '100%', textAlign: 'left',
                                }}>
                                <div style={{ width: 8, height: 8, borderRadius: '50%', flexShrink: 0, background: st === 'done' ? 'var(--c-success)' : st === 'ready' ? 'var(--c-warning)' : di?.color, opacity: st === 'pending' ? 0.35 : 1 }} />
                                <span style={{ fontSize: '0.85rem', fontWeight: isActive ? 600 : 400, color: isActive ? di?.color : 'var(--text-secondary)', flex: 1, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{di?.label}</span>
                                {st === 'done' && <CheckCircle size={13} color="var(--c-success)" />}
                            </button>
                        )
                    })}

                    {/* Divider */}
                    <div style={{ height: 1, background: 'var(--border)', margin: '8px 10px' }} />
                    <div style={{ fontSize: '0.68rem', fontWeight: 600, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '.07em', padding: '0 10px 6px' }}>整理</div>

                    {/* Writing dept (organizer) */}
                    {(() => {
                        const d = ORGANIZER_DEPT
                        const di = DEPARTMENTS[d]
                        const isActive = activeDept === d
                        const done = !!project.organizerRanAt
                        return (
                            <button key={d} onClick={() => setActiveDept(d)}
                                style={{
                                    display: 'flex', alignItems: 'center', gap: 10, padding: '9px 12px',
                                    border: `1px solid ${isActive ? di?.color + '60' : 'transparent'}`,
                                    borderRadius: 'var(--r-md)', background: isActive ? `${di?.color}12` : 'transparent',
                                    cursor: 'pointer', transition: 'all 200ms', width: '100%', textAlign: 'left',
                                }}>
                                <Sparkles size={13} color={done ? 'var(--c-success)' : di?.color} style={{ flexShrink: 0 }} />
                                <span style={{ fontSize: '0.85rem', fontWeight: isActive ? 600 : 400, color: isActive ? di?.color : 'var(--text-secondary)', flex: 1 }}>{di?.label}</span>
                                {done && <CheckCircle size={13} color="var(--c-success)" />}
                            </button>
                        )
                    })()}
                </div>

                {/* Right content */}
                <div style={{ flex: 1, overflowY: 'auto', padding: '28px 36px', background: 'var(--bg-primary)' }}>
                    <div style={{ maxWidth: 780 }}>
                        <DeptPanel
                            key={selectedDept}
                            dept={selectedDept}
                            project={project}
                            customSkills={customSkills || []}
                            isOrganizer={selectedDept === ORGANIZER_DEPT}
                            allDeptsDone={allDeptsDone}
                            onSaveInput={handleSaveInput}
                            onRunAgent={handleRunAgent}
                            onRunOrganizer={handleRunOrganizer}
                        />

                        {/* All done banner */}
                        {allDeptsDone && organizerDone && (
                            <div style={{ marginTop: 24, padding: '18px 24px', background: 'rgba(22,163,74,0.07)', border: '1px solid rgba(22,163,74,0.3)', borderRadius: 'var(--r-lg)', display: 'flex', alignItems: 'center', gap: 16 }}>
                                <CheckCircle size={26} color="var(--c-success)" />
                                <div style={{ flex: 1 }}>
                                    <div style={{ fontWeight: 600, color: 'var(--text-primary)', marginBottom: 4 }}>🎉 全部代理完成！</div>
                                    <div style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>方案内容已全部生成，可预览、编辑或下载</div>
                                </div>
                                <div style={{ display: 'flex', gap: 10 }}>
                                    <button className="btn btn-secondary btn-sm" onClick={() => navigate(`/projects/${projectId}`)}>方案视图</button>
                                    <button className="btn btn-primary btn-sm" onClick={() => navigate(`/projects/${projectId}/preview`)}>
                                        <FileText size={14} /> 预览 &amp; 下载
                                    </button>
                                </div>
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </div>
    )
}
