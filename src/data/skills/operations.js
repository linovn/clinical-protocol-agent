// src/data/skills/operations.js
// 运营部 Skills 配置文件

const operationsSkills = [
    {
        id: 'ops-standard',
        name: '标准多中心运营设计',
        description: '适用于常规多中心临床试验的运营和流程设计',
        department: 'operations',
        version: '2.2',
        tags: ['多中心', '访视设计', 'EDC', 'eCRF'],
        fields: [
            {
                id: 'study_centers',
                label: '研究中心规划',
                type: 'textarea',
                placeholder: '描述计划研究中心数量、地区分布（国内/国际）、中心选择标准...',
                required: true,
            },
            {
                id: 'visit_schedule_overview',
                label: '访视时间表概述',
                type: 'textarea',
                placeholder: '描述筛选期、治疗期、随访期的主要访视时间节点和时间窗...',
                required: true,
                hint: '例如：筛选期28天，治疗期每21天一个周期，随访期每3个月一次',
            },
            {
                id: 'screening_procedures',
                label: '筛选期主要评估项目',
                type: 'textarea',
                placeholder: '列出筛选期需要执行的检查项目（体检、实验室、影像、知情同意等）...',
                required: true,
            },
            {
                id: 'treatment_procedures',
                label: '治疗期随访评估',
                type: 'textarea',
                placeholder: '描述治疗期每次访视的评估项目、频率、窗口期...',
                required: true,
            },
            {
                id: 'eot_followup',
                label: '治疗结束/随访期程序',
                type: 'textarea',
                placeholder: '描述EOT访视程序和后续安全随访计划（最短随访时间）...',
                required: true,
            },
            {
                id: 'data_management',
                label: '数据管理方案',
                type: 'textarea',
                placeholder: '描述EDC系统、eCRF设计、数据录入时限、质疑管理流程...',
                required: false,
            },
            {
                id: 'monitoring_strategy',
                label: '监查策略',
                type: 'textarea',
                placeholder: '描述风险为基础的监查（RBM）策略，现场监查频率，中心化监查计划...',
                required: false,
            },
        ],
        generateSections: ['schedule', 'assessments', 'lab', 'duration'],
        promptTemplate: `你是一位资深临床运营专家，熟悉ICH GCP和临床试验项目管理。
请基于以下运营设计信息，为临床试验方案生成研究程序相关章节内容。

【运营设计信息】
{inputs}
【项目信息】
{projectInfo}

请生成以下章节的详细HTML内容：
1. 研究持续时间（3.3节）：总研究时间线
2. 访视时间表（6.1节）：以表格形式呈现各访视和评估项目
3. 评估项目（6.2节）：各类评估的详细说明
4. 实验室检查（6.3节）：标准临床实验室检查项目

内容需具有可操作性，符合GCP规范。`,
    },

    {
        id: 'ops-adaptive',
        name: '适应性设计运营规划',
        description: '适用于含期中分析或适应性调整的复杂临床试验运营',
        department: 'operations',
        version: '1.3',
        tags: ['适应性设计', 'DMC', '期中分析', 'seamless'],
        fields: [
            {
                id: 'adaptation_type',
                label: '适应性调整类型',
                type: 'select',
                options: ['样本量重新估计', '剂量选择（II/III期seamless）', '亚组富集', '主要终点调整', '治疗臂选择'],
                required: true,
            },
            {
                id: 'dmc_charter',
                label: 'DMC（数据监查委员会）组成',
                type: 'textarea',
                placeholder: '描述DMC成员资质要求、独立性原则、DMC职责和会议频率...',
                required: true,
            },
            {
                id: 'unblinding_procedures',
                label: '揭盲程序',
                type: 'textarea',
                placeholder: '描述期中分析时的揭盲操作规程，保密措施，信息隔离墙（firewall）...',
                required: true,
            },
        ],
        generateSections: ['schedule', 'assessments', 'duration'],
        promptTemplate: `你是一位适应性临床试验设计的运营专家。
请基于以下信息，为含适应性设计的临床试验生成运营章节内容，符合FDA适应性设计指导原则。

【运营设计信息】
{inputs}
【项目信息】
{projectInfo}

请生成研究持续时间、访视时间表和评估项目的HTML内容。`,
    },
]

export default operationsSkills
