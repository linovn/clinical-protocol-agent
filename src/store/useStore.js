// store/useStore.js — Central Zustand Store
import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { v4 as uuidv4 } from 'uuid'
import { format } from 'date-fns'

// ============================================================
// CONSTANTS & INITIAL DATA
// ============================================================

export const DEPARTMENTS = {
    medical: { id: 'medical', label: '医学部', color: '#00bcd4', bgClass: 'dept-bg-medical', textClass: 'dept-medical' },
    operations: { id: 'operations', label: '运营部', color: '#ff9800', bgClass: 'dept-bg-operations', textClass: 'dept-operations' },
    statistics: { id: 'statistics', label: '统计部', color: '#9c27b0', bgClass: 'dept-bg-statistics', textClass: 'dept-statistics' },
    pharmacology: { id: 'pharmacology', label: '药理部', color: '#4caf50', bgClass: 'dept-bg-pharmacology', textClass: 'dept-pharmacology' },
    translational: { id: 'translational', label: '转化部', color: '#e91e63', bgClass: 'dept-bg-translational', textClass: 'dept-translational' },
    pharmacovigilance: { id: 'pharmacovigilance', label: '药物警戒部', color: '#ff5722', bgClass: 'dept-bg-pharmacovigilance', textClass: 'dept-pharmacovigilance' },
    writing: { id: 'writing', label: '医学写作部', color: '#1a73e8', bgClass: 'dept-bg-writing', textClass: 'dept-writing' },
}

export const ROLES = {
    admin: { id: 'admin', label: '超级管理员', permissions: ['*'] },
    manager: { id: 'manager', label: '项目经理', permissions: ['project.create', 'project.read', 'project.update', 'project.delete', 'user.read', 'section.read', 'section.update'] },
    medical_writer: { id: 'medical_writer', label: '医学写作员', permissions: ['project.create', 'project.read', 'section.read', 'section.update', 'changelog.read'] },
    contributor: { id: 'contributor', label: '协作撰写者', permissions: ['project.read', 'section.read', 'section.update', 'changelog.read'] },
    viewer: { id: 'viewer', label: '查看者', permissions: ['project.read', 'section.read', 'changelog.read'] },
}

export const TRIAL_PHASES = ['Phase I', 'Phase I/II', 'Phase II', 'Phase IIa', 'Phase IIb', 'Phase III', 'Phase III/IV', 'Phase IV', 'Pilot Study']

export const THERAPEUTIC_AREAS = ['肿瘤学', '心血管', '神经科学', '免疫学', '内分泌', '感染性疾病', '罕见病', '血液学', '呼吸系统', '消化系统', '眼科', '皮肤科', '骨科', '其他']

// Protocol section templates
export const PROTOCOL_SECTIONS = [
    {
        id: 'overview', title: '1. 概述 (Overview)', department: 'writing',
        subsections: [
            { id: 'background', title: '1.1 研究背景', department: 'medical' },
            { id: 'rationale', title: '1.2 研究合理性', department: 'medical' },
            { id: 'summary', title: '1.3 研究摘要', department: 'writing' },
        ]
    },
    {
        id: 'objectives', title: '2. 研究目标 (Objectives)', department: 'medical',
        subsections: [
            { id: 'primary_objective', title: '2.1 主要目标', department: 'medical' },
            { id: 'secondary_objective', title: '2.2 次要目标', department: 'medical' },
            { id: 'exploratory_objective', title: '2.3 探索性目标', department: 'translational' },
        ]
    },
    {
        id: 'design', title: '3. 研究设计 (Study Design)', department: 'medical',
        subsections: [
            { id: 'design_overview', title: '3.1 设计概述', department: 'medical' },
            { id: 'endpoints', title: '3.2 研究终点', department: 'medical' },
            { id: 'duration', title: '3.3 研究持续时间', department: 'operations' },
        ]
    },
    {
        id: 'population', title: '4. 研究人群 (Study Population)', department: 'medical',
        subsections: [
            { id: 'inclusion', title: '4.1 入选标准', department: 'medical' },
            { id: 'exclusion', title: '4.2 排除标准', department: 'medical' },
            { id: 'sample_size', title: '4.3 样本量计算', department: 'statistics' },
        ]
    },
    {
        id: 'treatment', title: '5. 研究治疗 (Study Treatment)', department: 'pharmacology',
        subsections: [
            { id: 'drug_info', title: '5.1 研究药物信息', department: 'pharmacology' },
            { id: 'dosing', title: '5.2 剂量与给药', department: 'pharmacology' },
            { id: 'concomitant', title: '5.3 合并用药', department: 'medical' },
        ]
    },
    {
        id: 'procedures', title: '6. 研究程序 (Study Procedures)', department: 'operations',
        subsections: [
            { id: 'schedule', title: '6.1 访视时间表', department: 'operations' },
            { id: 'assessments', title: '6.2 评估项目', department: 'medical' },
            { id: 'lab', title: '6.3 实验室检查', department: 'medical' },
        ]
    },
    {
        id: 'statistics', title: '7. 统计分析 (Statistical Analysis)', department: 'statistics',
        subsections: [
            { id: 'stat_methods', title: '7.1 统计方法', department: 'statistics' },
            { id: 'analysis_sets', title: '7.2 分析集', department: 'statistics' },
            { id: 'interim', title: '7.3 期中分析', department: 'statistics' },
        ]
    },
    {
        id: 'safety', title: '8. 安全性监测 (Safety Monitoring)', department: 'pharmacovigilance',
        subsections: [
            { id: 'ae_def', title: '8.1 不良事件定义', department: 'pharmacovigilance' },
            { id: 'ae_reporting', title: '8.2 不良事件报告', department: 'pharmacovigilance' },
            { id: 'dsmb', title: '8.3 数据安全监查委员会', department: 'pharmacovigilance' },
        ]
    },
    {
        id: 'ethics', title: '9. 伦理考虑 (Ethical Considerations)', department: 'writing',
        subsections: [
            { id: 'irb', title: '9.1 伦理委员会审批', department: 'writing' },
            { id: 'consent', title: '9.2 知情同意', department: 'medical' },
        ]
    },
    {
        id: 'references', title: '10. 参考文献 (References)', department: 'writing',
        subsections: []
    },
]

// Department skill descriptions for AI agent
export const DEPARTMENT_SKILLS = {
    medical: `你是一位经验丰富的临床医学专家，专注于临床试验方案撰写。你的专业技能包括：
  - 基于循证医学证据撰写研究背景和合理性
  - 制定明确的研究目标和终点
  - 设计科学严谨的受试者入选/排除标准
  - 评估临床可行性和患者安全性
  请根据已有信息，提供专业、规范的医学内容扩充。`,
    operations: `你是一位临床运营专家，擅长临床试验项目管理和执行规划。你的专业技能包括：
  - 设计访视时间表和研究流程
  - 评估运营可行性和资源需求
  - 协调多中心研究实施
  - 数据收集和质量控制规划
  请提供实践性强的运营方案内容。`,
    statistics: `你是一位生物统计学专家，专注于临床试验统计设计和分析。你的专业技能包括：
  - 样本量计算和统计把握度分析
  - 主要和次要终点的统计分析方法
  - 随机化和分层方案设计
  - 期中分析和适应性设计
  请提供严谨的统计学内容。`,
    pharmacology: `你是一位药理学和临床药理学专家。你的专业技能包括：
  - 药物作用机制和药效学描述
  - 药代动力学参数和给药方案设计
  - 药物相互作用评估
  - 剂量探索和安全窗口考量
  请提供科学准确的药理学内容。`,
    translational: `你是一位转化医学专家，连接基础研究与临床应用。你的专业技能包括：
  - 生物标志物选择和探索性终点设计
  - 精准医学和患者分层策略
  - 机制理解和转化相关性分析
  - 探索性研究设计
  请提供富有洞察力的转化医学内容。`,
    pharmacovigilance: `你是一位药物警戒和安全性专家。你的专业技能包括：
  - 不良事件定义、分级和报告规范
  - 严重不良事件处理流程
  - 安全性监查计划设计
  - 风险-获益评估框架
  请提供合规的安全性管理内容。`,
    writing: `你是一位专业的医学写作专家，专注于临床试验文档。你的专业技能包括：
  - 符合ICH E6/E8指南的方案格式规范
  - 清晰、一致的医学写作风格
  - 跨章节内容一致性检查和整合
  - 文档结构优化和逻辑梳理
  请提供专业规范的写作内容。`,
}

// ============================================================
// INITIAL SEED DATA
// ============================================================

const INITIAL_USERS = [
    {
        id: 'user-admin', email: 'admin@protocolai.com', password: 'Admin@123',
        name: '系统管理员', role: 'admin', department: 'writing',
        avatar: null, status: 'active', createdAt: '2024-01-01T00:00:00Z',
        lastLogin: new Date().toISOString(),
    },
    {
        id: 'user-mw01', email: 'writer@protocolai.com', password: 'Writer@123',
        name: '张明华', role: 'medical_writer', department: 'writing',
        avatar: null, status: 'active', createdAt: '2024-01-15T00:00:00Z',
        lastLogin: new Date().toISOString(),
    },
    {
        id: 'user-med01', email: 'medical@protocolai.com', password: 'Medical@123',
        name: '李晓燕', role: 'contributor', department: 'medical',
        avatar: null, status: 'active', createdAt: '2024-02-01T00:00:00Z',
        lastLogin: new Date().toISOString(),
    },
    {
        id: 'user-stat01', email: 'stats@protocolai.com', password: 'Stats@123',
        name: '王志远', role: 'contributor', department: 'statistics',
        avatar: null, status: 'active', createdAt: '2024-02-10T00:00:00Z',
        lastLogin: new Date().toISOString(),
    },
    {
        id: 'user-ops01', email: 'ops@protocolai.com', password: 'Ops@123',
        name: '陈美玲', role: 'contributor', department: 'operations',
        avatar: null, status: 'active', createdAt: '2024-02-15T00:00:00Z',
        lastLogin: new Date().toISOString(),
    },
    {
        id: 'user-pharm01', email: 'pharm@protocolai.com', password: 'Pharm@123',
        name: '刘建国', role: 'contributor', department: 'pharmacovigilance',
        avatar: null, status: 'active', createdAt: '2024-03-01T00:00:00Z',
        lastLogin: new Date().toISOString(),
    },
]

const generateSectionContents = () => {
    const contents = {}
    PROTOCOL_SECTIONS.forEach(section => {
        section.subsections.forEach(sub => {
            contents[sub.id] = ''
        })
    })
    return contents
}

const INITIAL_PROJECTS = [
    {
        id: 'proj-001',
        title: 'BEACON-301: 信迪利单抗联合化疗一线治疗晚期NSCLC',
        trialPhase: 'Phase III',
        drugName: '信迪利单抗 (Sintilimab) + 培美曲塞 + 铂类',
        indication: '非小细胞肺癌 (NSCLC)',
        therapeuticArea: '肿瘤学',
        primaryEndpoint: '总生存期 (Overall Survival, OS)',
        secondaryEndpoint: 'PFS, ORR, DOR, QoL, 安全性',
        studyObjective: '评估信迪利单抗联合培美曲塞和铂类化疗对比单纯化疗，在EGFR/ALK野生型晚期/转移性非鳞NSCLC一线治疗中的有效性和安全性。',
        sponsor: '信达生物制药',
        status: 'in_progress',
        createdBy: 'user-mw01',
        createdAt: '2024-11-15T08:00:00Z',
        updatedAt: new Date().toISOString(),
        collaborators: [
            { userId: 'user-med01', department: 'medical', role: 'contributor', permissions: ['section.read', 'section.update'] },
            { userId: 'user-stat01', department: 'statistics', role: 'contributor', permissions: ['section.read', 'section.update'] },
            { userId: 'user-ops01', department: 'operations', role: 'contributor', permissions: ['section.read', 'section.update'] },
            { userId: 'user-pharm01', department: 'pharmacovigilance', role: 'contributor', permissions: ['section.read', 'section.update'] },
        ],
        sectionContents: {
            background: `<p>非小细胞肺癌（NSCLC）是全球最常见的恶性肿瘤之一，约占肺癌的85%。在中国，肺癌的发病率和死亡率均位居所有恶性肿瘤首位。大多数NSCLC患者在确诊时已处于局部晚期或转移期，5年生存率仅约20%。</p>
      <p>程序性死亡受体1（PD-1）/程序性死亡配体1（PD-L1）通路是重要的免疫检查点，在肿瘤免疫逃逸中发挥关键作用。信迪利单抗是一种高亲和力、全人源化抗PD-1单克隆抗体，通过阻断PD-1与其配体的相互作用，恢复T细胞的抗肿瘤活性。</p>`,
            primary_objective: `<p><strong>主要目标：</strong>评估信迪利单抗联合培美曲塞和铂类化疗相比安慰剂联合培美曲塞和铂类化疗，在EGFR突变阴性和ALK重排阴性的晚期或转移性非鳞非小细胞肺癌一线治疗中的总生存期（OS）。</p>`,
            sample_size: `<p>基于以下假设计算样本量：</p>
      <ul>
        <li>对照组中位OS为15.6个月</li>
        <li>预期HR = 0.75（25%的OS改善）</li>
        <li>双侧α = 0.05，统计假设β = 0.80（把握度80%）</li>
        <li>随机分配比例1:1</li>
      </ul>
      <p>预计需要约600例受试者（每组300例）。考虑到约15%的脱落率，计划入组总数为约700例。</p>`,
        },
        progress: 38,
        tags: ['肿瘤学', '免疫治疗', 'NSCLC', 'Phase III'],
    },
    {
        id: 'proj-002',
        title: 'AURORA-101: 新型CDK4/6抑制剂治疗HR+/HER2-晚期乳腺癌 I期研究',
        trialPhase: 'Phase I',
        drugName: 'XP-2341 (CDK4/6抑制剂)',
        indication: 'HR阳性/HER2阴性晚期乳腺癌',
        therapeuticArea: '肿瘤学',
        primaryEndpoint: '最大耐受剂量 (MTD) 及安全性',
        secondaryEndpoint: 'PK参数, ORR, CBR, 生物标志物探索',
        studyObjective: '评估XP-2341在HR+/HER2-晚期乳腺癌患者中单药及联合内分泌治疗的安全性、耐受性和药代动力学特征，确定推荐的II期剂量（RP2D）。',
        sponsor: '某制药公司',
        status: 'review',
        createdBy: 'user-mw01',
        createdAt: '2025-01-08T10:30:00Z',
        updatedAt: new Date().toISOString(),
        collaborators: [
            { userId: 'user-med01', department: 'medical', role: 'contributor', permissions: ['section.read', 'section.update'] },
            { userId: 'user-stat01', department: 'statistics', role: 'contributor', permissions: ['section.read', 'section.update'] },
        ],
        sectionContents: generateSectionContents(),
        progress: 72,
        tags: ['肿瘤学', '乳腺癌', 'CDK4/6', 'Phase I'],
    },
    {
        id: 'proj-003',
        title: 'CARDIO-FLEX: 新型SGLT2抑制剂在心衰患者中的心血管终点研究',
        trialPhase: 'Phase III',
        drugName: 'Cardioflexin (SGLT2抑制剂)',
        indication: '射血分数降低的心力衰竭 (HFrEF)',
        therapeuticArea: '心血管',
        primaryEndpoint: '心血管死亡或心衰恶化住院的复合终点',
        secondaryEndpoint: 'NT-proBNP变化, KCCQ评分, eGFR变化',
        studyObjective: '在标准治疗基础上，评估Cardioflexin对射血分数降低心力衰竭患者心血管预后的影响。',
        sponsor: '全球心血管研究协作组',
        status: 'draft',
        createdBy: 'user-mw01',
        createdAt: '2025-02-20T14:00:00Z',
        updatedAt: new Date().toISOString(),
        collaborators: [],
        sectionContents: generateSectionContents(),
        progress: 15,
        tags: ['心血管', '心衰', 'SGLT2', 'Phase III'],
    },
]

const INITIAL_CHANGELOGS = [
    {
        id: 'log-001', projectId: 'proj-001', sectionId: 'background',
        userId: 'user-med01', action: 'update', timestamp: '2024-11-20T09:30:00Z',
        summary: '更新了研究背景，添加了最新流行病学数据',
        before: '非小细胞肺癌是常见的恶性肿瘤...',
        after: '非小细胞肺癌（NSCLC）是全球最常见的恶性肿瘤之一，约占肺癌的85%...',
    },
    {
        id: 'log-002', projectId: 'proj-001', sectionId: 'primary_objective',
        userId: 'user-mw01', action: 'update', timestamp: '2024-11-22T14:15:00Z',
        summary: '完善了主要目标描述，明确了统计假设',
        before: '评估信迪利单抗联合化疗的有效性...',
        after: '评估信迪利单抗联合培美曲塞和铂类化疗相比安慰剂...',
    },
    {
        id: 'log-003', projectId: 'proj-001', sectionId: 'sample_size',
        userId: 'user-stat01', action: 'update', timestamp: '2024-11-25T16:45:00Z',
        summary: 'AI代理已根据研究设计自动扩充样本量计算内容',
        before: '',
        after: '基于以下假设计算样本量...',
        isAgent: true,
    },
]

const INITIAL_NOTIFICATIONS = [
    {
        id: 'notif-001', userId: 'user-mw01', type: 'collaboration',
        title: '李晓燕 完成了章节编辑',
        message: 'BEACON-301项目中「研究背景」章节已由医学部完成内容填充',
        timestamp: '2024-11-20T09:35:00Z', read: false, projectId: 'proj-001',
    },
    {
        id: 'notif-002', userId: 'user-mw01', type: 'agent',
        title: 'AI代理已完成内容扩充',
        message: 'BEACON-301项目「样本量计算」章节的AI内容扩充已完成，请审阅',
        timestamp: '2024-11-25T16:50:00Z', read: false, projectId: 'proj-001',
    },
    {
        id: 'notif-003', userId: 'user-mw01', type: 'review',
        title: 'AURORA-101 进入审阅状态',
        message: 'AURORA-101项目已完成初稿，等待审阅',
        timestamp: '2025-01-20T11:00:00Z', read: true, projectId: 'proj-002',
    },
]

// ============================================================
// STORE
// ============================================================

// Apply theme on load
const applyTheme = (theme) => {
    document.documentElement.setAttribute('data-theme', theme)
}

const useStore = create(
    persist(
        (set, get) => ({
            // ---- Auth State ----
            currentUser: null,
            isAuthenticated: false,

            // ---- Data ----
            users: INITIAL_USERS,
            projects: INITIAL_PROJECTS,
            changelogs: INITIAL_CHANGELOGS,
            notifications: INITIAL_NOTIFICATIONS,
            customSkills: [], // user-created/modified skills

            // ---- UI State ----
            theme: 'dark', // 'dark' | 'light'
            activeProjectId: null,
            activeSectionId: null,
            toast: null,
            activeUsers: {}, // { projectId: [userId] } - simulates real-time

            // ============================================================
            // THEME
            // ============================================================

            toggleTheme: () => {
                const newTheme = get().theme === 'dark' ? 'light' : 'dark'
                applyTheme(newTheme)
                set({ theme: newTheme })
            },

            initTheme: () => {
                applyTheme(get().theme)
            },

            // ============================================================
            // SKILLS MANAGEMENT
            // ============================================================

            addCustomSkill: (skill) => {
                const newSkill = { ...skill, id: `skill-${uuidv4().slice(0, 8)}`, isCustom: true, version: '1.0', createdAt: new Date().toISOString() }
                set(state => ({ customSkills: [...state.customSkills, newSkill] }))
                get().showToast(`Skill「${skill.name}」已添加`, 'success')
                return newSkill
            },

            updateCustomSkill: (skillId, updates) => {
                set(state => ({ customSkills: state.customSkills.map(s => s.id === skillId ? { ...s, ...updates } : s) }))
                get().showToast('Skill已更新', 'success')
            },

            deleteCustomSkill: (skillId) => {
                set(state => ({ customSkills: state.customSkills.filter(s => s.id !== skillId) }))
                get().showToast('Skill已删除', 'success')
            },

            // ============================================================
            // DEPARTMENT INPUT WORKFLOW
            // ============================================================

            // Save department raw inputs and selected skill for a project
            saveDeptInput: (projectId, department, skillId, inputs) => {
                set(state => ({
                    projects: state.projects.map(p =>
                        p.id === projectId ? {
                            ...p,
                            deptInputs: {
                                ...(p.deptInputs || {}),
                                [department]: { skillId, inputs, submittedAt: new Date().toISOString(), status: 'submitted' }
                            },
                            updatedAt: new Date().toISOString()
                        } : p
                    )
                }))
            },

            // Mark a department's agent output as generated
            saveDeptOutput: (projectId, department, generatedContents) => {
                const { projects } = get()
                const project = projects.find(p => p.id === projectId)
                if (!project) return
                // Merge generated content into sectionContents
                const newSectionContents = { ...(project.sectionContents || {}), ...generatedContents }
                set(state => ({
                    projects: state.projects.map(p =>
                        p.id === projectId ? {
                            ...p,
                            sectionContents: newSectionContents,
                            deptInputs: {
                                ...(p.deptInputs || {}),
                                [department]: { ...(p.deptInputs?.[department] || {}), status: 'generated', generatedAt: new Date().toISOString() }
                            },
                            updatedAt: new Date().toISOString(),
                            progress: get().calculateProgress(projectId, newSectionContents)
                        } : p
                    )
                }))
                // Log each section update
                const logEntries = Object.entries(generatedContents).map(([sectionId, content]) => ({
                    id: `log-${uuidv4().slice(0, 8)}`,
                    projectId, sectionId,
                    userId: 'agent',
                    action: 'create',
                    timestamp: new Date().toISOString(),
                    summary: `${department}部门AI代理根据Skill生成内容`,
                    before: project.sectionContents?.[sectionId] || '',
                    after: content,
                    isAgent: true,
                    department,
                }))
                set(state => ({ changelogs: [...logEntries, ...state.changelogs] }))
            },

            // Mark protocol organizer agent as run
            saveOrganizerOutput: (projectId, organizedContents) => {
                const { projects } = get()
                const project = projects.find(p => p.id === projectId)
                if (!project) return
                const newSectionContents = { ...(project.sectionContents || {}), ...organizedContents }
                set(state => ({
                    projects: state.projects.map(p =>
                        p.id === projectId ? {
                            ...p,
                            sectionContents: newSectionContents,
                            organizerRanAt: new Date().toISOString(),
                            updatedAt: new Date().toISOString(),
                            progress: get().calculateProgress(projectId, newSectionContents)
                        } : p
                    )
                }))
                const logEntry = {
                    id: `log-${uuidv4().slice(0, 8)}`,
                    projectId,
                    sectionId: 'organizer',
                    userId: 'agent',
                    action: 'update',
                    timestamp: new Date().toISOString(),
                    summary: '方案整理Agent已完成全文整合与优化',
                    before: '',
                    after: '整理完成',
                    isAgent: true,
                    department: 'writing',
                }
                set(state => ({ changelogs: [logEntry, ...state.changelogs] }))
            },

            // ============================================================
            // AUTH ACTIONS
            // ============================================================

            login: (email, password) => {
                const users = get().users
                const user = users.find(u => u.email === email && u.password === password)
                if (!user) return { success: false, error: '邮箱或密码错误' }
                if (user.status !== 'active') return { success: false, error: '账号已被禁用，请联系管理员' }

                // Update last login
                set(state => ({
                    users: state.users.map(u => u.id === user.id ? { ...u, lastLogin: new Date().toISOString() } : u),
                    currentUser: { ...user, lastLogin: new Date().toISOString() },
                    isAuthenticated: true,
                }))
                return { success: true }
            },

            logout: () => {
                set({ currentUser: null, isAuthenticated: false, activeProjectId: null, activeSectionId: null })
            },

            register: (data) => {
                const users = get().users
                if (users.find(u => u.email === data.email)) {
                    return { success: false, error: '该邮箱已被注册' }
                }
                const newUser = {
                    id: `user-${uuidv4().slice(0, 8)}`,
                    email: data.email,
                    password: data.password,
                    name: data.name,
                    role: data.role || 'contributor',
                    department: data.department || 'writing',
                    avatar: null,
                    status: 'active',
                    createdAt: new Date().toISOString(),
                    lastLogin: null,
                }
                set(state => ({ users: [...state.users, newUser] }))
                return { success: true }
            },

            updateProfile: (updates) => {
                const { currentUser } = get()
                if (!currentUser) return
                set(state => ({
                    users: state.users.map(u => u.id === currentUser.id ? { ...u, ...updates } : u),
                    currentUser: { ...currentUser, ...updates },
                }))
            },

            changePassword: (oldPwd, newPwd) => {
                const { currentUser, users } = get()
                const user = users.find(u => u.id === currentUser.id)
                if (user.password !== oldPwd) return { success: false, error: '原密码不正确' }
                set(state => ({
                    users: state.users.map(u => u.id === currentUser.id ? { ...u, password: newPwd } : u),
                    currentUser: { ...currentUser, password: newPwd },
                }))
                return { success: true }
            },

            // ============================================================
            // USER MANAGEMENT (Admin)
            // ============================================================

            createUser: (data) => {
                const users = get().users
                if (users.find(u => u.email === data.email)) {
                    return { success: false, error: '该邮箱已被注册' }
                }
                const newUser = {
                    id: `user-${uuidv4().slice(0, 8)}`,
                    ...data,
                    avatar: null,
                    status: data.status || 'active',
                    createdAt: new Date().toISOString(),
                    lastLogin: null,
                }
                set(state => ({ users: [...state.users, newUser] }))
                get().showToast(`用户 ${data.name} 创建成功`, 'success')
                return { success: true, user: newUser }
            },

            updateUser: (userId, updates) => {
                set(state => ({
                    users: state.users.map(u => u.id === userId ? { ...u, ...updates } : u),
                }))
                get().showToast('用户信息已更新', 'success')
            },

            deleteUser: (userId) => {
                set(state => ({
                    users: state.users.filter(u => u.id !== userId),
                }))
                get().showToast('用户已删除', 'success')
            },

            // ============================================================
            // PROJECT ACTIONS
            // ============================================================

            createProject: (data) => {
                const { currentUser } = get()
                const initContents = {}
                PROTOCOL_SECTIONS.forEach(s => {
                    s.subsections.forEach(sub => { initContents[sub.id] = '' })
                })
                const newProject = {
                    id: `proj-${uuidv4().slice(0, 8)}`,
                    ...data,
                    status: 'draft',
                    createdBy: currentUser.id,
                    createdAt: new Date().toISOString(),
                    updatedAt: new Date().toISOString(),
                    collaborators: data.collaborators || [],
                    sectionContents: initContents,
                    progress: 0,
                    tags: data.tags || [],
                }
                set(state => ({ projects: [newProject, ...state.projects] }))
                get().showToast(`项目「${data.title}」创建成功`, 'success')
                return { success: true, project: newProject }
            },

            updateProject: (projectId, updates) => {
                set(state => ({
                    projects: state.projects.map(p =>
                        p.id === projectId ? { ...p, ...updates, updatedAt: new Date().toISOString() } : p
                    ),
                }))
                get().showToast('项目信息已更新', 'success')
            },

            deleteProject: (projectId) => {
                set(state => ({
                    projects: state.projects.filter(p => p.id !== projectId),
                    changelogs: state.changelogs.filter(c => c.projectId !== projectId),
                }))
                get().showToast('项目已删除', 'success')
            },

            setProjectStatus: (projectId, status) => {
                const labels = { draft: '草稿', in_progress: '进行中', review: '审阅中', completed: '已完成', archived: '已归档' }
                set(state => ({
                    projects: state.projects.map(p =>
                        p.id === projectId ? { ...p, status, updatedAt: new Date().toISOString() } : p
                    ),
                }))
                get().showToast(`项目状态已更新为「${labels[status] || status}」`, 'success')
            },

            addCollaborator: (projectId, collaborator) => {
                set(state => ({
                    projects: state.projects.map(p =>
                        p.id === projectId
                            ? { ...p, collaborators: [...(p.collaborators || []).filter(c => c.userId !== collaborator.userId), collaborator], updatedAt: new Date().toISOString() }
                            : p
                    ),
                }))
            },

            removeCollaborator: (projectId, userId) => {
                set(state => ({
                    projects: state.projects.map(p =>
                        p.id === projectId
                            ? { ...p, collaborators: (p.collaborators || []).filter(c => c.userId !== userId), updatedAt: new Date().toISOString() }
                            : p
                    ),
                }))
            },

            // ============================================================
            // SECTION CONTENT ACTIONS
            // ============================================================

            updateSectionContent: (projectId, sectionId, content, isAgent = false) => {
                const { currentUser, projects } = get()
                const project = projects.find(p => p.id === projectId)
                const oldContent = project?.sectionContents?.[sectionId] || ''

                // Only log if content actually changed
                if (oldContent !== content) {
                    const logEntry = {
                        id: `log-${uuidv4().slice(0, 8)}`,
                        projectId, sectionId,
                        userId: isAgent ? 'agent' : currentUser.id,
                        action: oldContent ? 'update' : 'create',
                        timestamp: new Date().toISOString(),
                        summary: isAgent ? 'AI代理自动内容扩充' : '手动编辑更新',
                        before: oldContent,
                        after: content,
                        isAgent,
                    }

                    set(state => ({
                        projects: state.projects.map(p =>
                            p.id === projectId
                                ? {
                                    ...p,
                                    sectionContents: { ...p.sectionContents, [sectionId]: content },
                                    updatedAt: new Date().toISOString(),
                                    progress: get().calculateProgress(projectId, { ...p.sectionContents, [sectionId]: content })
                                }
                                : p
                        ),
                        changelogs: [logEntry, ...state.changelogs],
                    }))
                }
            },

            calculateProgress: (projectId, contents) => {
                const allSections = PROTOCOL_SECTIONS.flatMap(s => s.subsections.map(sub => sub.id))
                const filled = allSections.filter(id => contents[id] && contents[id].trim().length > 0)
                return Math.round((filled.length / allSections.length) * 100)
            },

            // ============================================================
            // NOTIFICATIONS
            // ============================================================

            addNotification: (notification) => {
                set(state => ({
                    notifications: [{
                        id: `notif-${uuidv4().slice(0, 8)}`,
                        timestamp: new Date().toISOString(),
                        read: false,
                        ...notification,
                    }, ...state.notifications],
                }))
            },

            markNotificationRead: (notifId) => {
                set(state => ({
                    notifications: state.notifications.map(n =>
                        n.id === notifId ? { ...n, read: true } : n
                    ),
                }))
            },

            markAllNotificationsRead: () => {
                const { currentUser } = get()
                set(state => ({
                    notifications: state.notifications.map(n =>
                        n.userId === currentUser.id ? { ...n, read: true } : n
                    ),
                }))
            },

            // ============================================================
            // TOAST
            // ============================================================

            showToast: (message, type = 'info', duration = 3000) => {
                const id = uuidv4()
                set({ toast: { id, message, type } })
                setTimeout(() => {
                    set(state => state.toast?.id === id ? { toast: null } : state)
                }, duration)
            },

            // ============================================================
            // HELPERS
            // ============================================================

            getUserById: (userId) => {
                return get().users.find(u => u.id === userId)
            },

            getProjectById: (projectId) => {
                return get().projects.find(p => p.id === projectId)
            },

            getProjectChangelogs: (projectId) => {
                return get().changelogs.filter(c => c.projectId === projectId)
            },

            getUserProjects: () => {
                const { currentUser, projects } = get()
                if (!currentUser) return []
                if (currentUser.role === 'admin') return projects
                return projects.filter(p =>
                    p.createdBy === currentUser.id ||
                    (p.collaborators || []).some(c => c.userId === currentUser.id)
                )
            },

            canUserEdit: (projectId) => {
                const { currentUser } = get()
                if (!currentUser) return false
                if (currentUser.role === 'admin') return true
                const project = get().projects.find(p => p.id === projectId)
                if (!project) return false
                if (project.createdBy === currentUser.id) return true
                const collab = (project.collaborators || []).find(c => c.userId === currentUser.id)
                return collab?.permissions?.includes('section.update') || false
            },

            hasPermission: (permission) => {
                const { currentUser } = get()
                if (!currentUser) return false
                if (currentUser.role === 'admin') return true
                const role = ROLES[currentUser.role]
                return role?.permissions?.includes('*') || role?.permissions?.includes(permission) || false
            },
        }),
        {
            name: 'protocol-ai-store-v2',
            partialize: (state) => ({
                currentUser: state.currentUser,
                isAuthenticated: state.isAuthenticated,
                theme: state.theme,
                users: state.users,
                projects: state.projects,
                changelogs: state.changelogs,
                notifications: state.notifications,
                customSkills: state.customSkills,
            }),
        }
    )
)

export default useStore
