// src/data/skills/statistics.js
// 统计部 Skills 配置文件

const statisticsSkills = [
    {
        id: 'stats-superiority',
        name: '优效性试验统计设计',
        description: '适用于以优效性为假设的III期确证性临床试验',
        department: 'statistics',
        version: '2.0',
        tags: ['优效性', 'III期', '确证性', 'log-rank'],
        fields: [
            {
                id: 'primary_endpoint_type',
                label: '主要终点类型',
                type: 'select',
                options: ['生存时间终点 (OS/PFS/EFS)', '二分类终点 (ORR/PCR)', '连续型变量', '复合终点', '有序分类数据'],
                required: true,
            },
            {
                id: 'control_arm_assumption',
                label: '对照组效应假设（基于历史数据）',
                type: 'textarea',
                placeholder: '描述对照组主要终点的预期值，例如：对照组中位OS为15.6个月，对照组ORR为35%...',
                required: true,
                hint: '需提供文献来源或历史数据支持',
            },
            {
                id: 'treatment_effect',
                label: '假设的处理效应',
                type: 'textarea',
                placeholder: '描述预期的处理效应大小，例如：HR=0.75（25%的OS改善）或ORR提高15%...',
                required: true,
            },
            {
                id: 'alpha_beta',
                label: '检验水准与检验效能',
                type: 'textarea',
                placeholder: '例：双侧α=0.05，检验效能80%（β=0.20）；或单侧α=0.025，效能90%...',
                required: true,
            },
            {
                id: 'randomization',
                label: '随机化方案',
                type: 'textarea',
                placeholder: '描述随机化比例、分层因素、随机化方法（动态随机化/区组随机化等）...',
                required: true,
            },
            {
                id: 'interim_analysis',
                label: '期中分析计划',
                type: 'textarea',
                placeholder: '描述期中分析时间点（信息分数）、停止规则（O\'Brien-Fleming/Lan-DeMets）...',
                required: false,
            },
            {
                id: 'analysis_sets',
                label: '分析集定义',
                type: 'textarea',
                placeholder: '定义ITT/mITT/PP/FAS/安全性分析集等，及各分析集的分析策略...',
                required: true,
            },
            {
                id: 'missing_data',
                label: '缺失数据处理策略',
                type: 'textarea',
                placeholder: '描述主要终点的缺失数据处理方法（MCAR/MAR/MNAR假设及敏感性分析）...',
                required: true,
            },
            {
                id: 'multiplicity',
                label: '多重性控制策略',
                type: 'textarea',
                placeholder: '若有多个主要终点或多重比较，描述FWER控制方法（Bonferroni/Holm/层级检验）...',
                required: false,
            },
        ],
        generateSections: ['sample_size', 'stat_methods', 'analysis_sets', 'interim'],
        promptTemplate: `你是一位经验丰富的临床试验生物统计学家，熟悉ICH E9和ICH E9(R1)统计指南。
请基于以下统计设计信息，为临床试验方案生成规范的统计分析计划内容。

【统计设计信息】
{inputs}
【项目信息】
{projectInfo}

请生成以下统计章节的详细HTML内容：
1. 样本量计算（4.3节）：详细说明样本量计算依据、假设、软件和公式
2. 统计分析方法（7.1节）：主要终点和次要终点的统计分析方法
3. 分析集（7.2节）：各分析集定义及适用范围
4. 期中分析（7.3节）：期中分析计划和停止边界

内容需严谨规范，包含具体的统计方法名称和参数。`,
    },

    {
        id: 'stats-noninferiority',
        name: '非劣效性试验统计设计',
        description: '适用于非劣效性假设检验的临床试验统计设计',
        department: 'statistics',
        version: '1.5',
        tags: ['非劣效性', '生物等效', 'NI margin'],
        fields: [
            {
                id: 'ni_margin_rationale',
                label: '非劣效界值（NI Margin）选择依据',
                type: 'textarea',
                placeholder: '详述NI margin的选择依据，包括Meta分析结果、M1/M2估算过程...',
                required: true,
                hint: 'FDA和EMA均要求详细阐述NI margin的科学依据',
            },
            {
                id: 'historical_evidence',
                label: '历史对照数据摘要',
                type: 'textarea',
                placeholder: '提供阳性对照药相对安慰剂的历史效应量估算（用于M1/M2计算）...',
                required: true,
            },
            {
                id: 'ni_endpoint',
                label: '非劣效性终点定义',
                type: 'textarea',
                placeholder: '描述用于非劣效检验的主要终点及其评估时间窗...',
                required: true,
            },
            {
                id: 'ni_analysis_method',
                label: '统计分析方法',
                type: 'select',
                options: ['置信区间法（95% CI）', '假设检验法（单侧α=0.025）', '贝叶斯方法'],
                required: true,
            },
        ],
        generateSections: ['sample_size', 'stat_methods', 'analysis_sets'],
        promptTemplate: `你是一位专注于非劣效性试验设计的生物统计学家。
请基于以下信息，生成非劣效性临床试验的统计章节内容，符合FDA非劣效性试验指导原则。

【统计设计信息】
{inputs}
【项目信息】
{projectInfo}

请生成样本量计算、统计分析方法、分析集定义的HTML内容。`,
    },

    {
        id: 'stats-phase1',
        name: 'I期剂量探索统计设计',
        description: 'FIH/I期剂量爬坡试验的统计设计，包含3+3或模型引导方法',
        department: 'statistics',
        version: '1.8',
        tags: ['I期', '剂量探索', 'MTD', 'BOIN', 'CRM'],
        fields: [
            {
                id: 'dose_escalation_method',
                label: '剂量递增方法',
                type: 'select',
                options: ['传统3+3设计', 'BOIN设计（贝叶斯最优区间）', 'CRM（连续重新评估法）', 'mTPI-2设计', '加速滴定设计'],
                required: true,
            },
            {
                id: 'dlt_definition',
                label: 'DLT（剂量限制性毒性）定义',
                type: 'textarea',
                placeholder: '详细定义DLT的评估窗口期和DLT标准（按NCI CTCAE v5.0）...',
                required: true,
            },
            {
                id: 'dose_levels',
                label: '剂量水平设定',
                type: 'textarea',
                placeholder: '列出各剂量水平（mg/kg或mg）及爬坡规则，包括起始剂量依据...',
                required: true,
            },
            {
                id: 'escalation_rules',
                label: '剂量递增/降低规则',
                type: 'textarea',
                placeholder: '描述进行下一剂量组的条件、剂量降低规则和剂量暂停标准...',
                required: true,
            },
        ],
        generateSections: ['sample_size', 'stat_methods'],
        promptTemplate: `你是一位专注于早期临床试验（I期）统计设计的专家。
请基于以下信息，为I期剂量探索试验生成统计分析章节内容。

【统计设计信息】
{inputs}
【项目信息】
{projectInfo}

请生成详细的统计分析方法和样本量说明HTML内容。`,
    },
]

export default statisticsSkills
