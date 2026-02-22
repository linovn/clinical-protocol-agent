// src/data/skills/pharmacovigilance.js
// 药物警戒部 Skills 配置文件

const pharmacovigilanceSkills = [
    {
        id: 'pv-standard',
        name: '标准安全性监测设计',
        description: '适用于一般临床试验的安全性监测和不良事件报告设计',
        department: 'pharmacovigilance',
        version: '2.0',
        tags: ['安全性', 'AE', 'SAE', 'DSMB', 'NCI CTCAE'],
        fields: [
            {
                id: 'safety_concerns',
                label: '已知安全性关注点',
                type: 'textarea',
                placeholder: '描述基于临床前和早期临床数据的已知/潜在安全性信号，IB（研究者手册）中记录的重要已知风险...',
                required: true,
            },
            {
                id: 'ae_grading_system',
                label: '不良事件分级系统',
                type: 'select',
                options: ['NCI CTCAE v5.0', 'NCI CTCAE v4.03', 'DAIDS（HIV/AIDS研究）', '其他（请在说明中描述）'],
                required: true,
            },
            {
                id: 'sae_reporting_timeline',
                label: 'SAE报告时限',
                type: 'textarea',
                placeholder: '描述SAE报告时限（致死/非预期危及生命：24h；其他：7个工作日）和随访报告要求...',
                required: true,
                hint: '需符合ICH E2A指导原则',
            },
            {
                id: 'stopping_rules',
                label: '个体受试者停药标准',
                type: 'textarea',
                placeholder: '列出需要永久终止研究药物的安全性标准（如：DILI标准、QTc延长标准、ILD标准等）...',
                required: true,
            },
            {
                id: 'trial_stopping_rules',
                label: '研究暂停/终止标准',
                type: 'textarea',
                placeholder: '描述触发研究暂停或终止的安全性阈值和决策程序...',
                required: false,
            },
            {
                id: 'dsmb_plan',
                label: 'DSMB（数据安全监查委员会）计划',
                type: 'textarea',
                placeholder: '描述是否需要DSMB、DSMB组成要求、会议频率、DSMB职责和建议权限...',
                required: true,
            },
            {
                id: 'pregnancy_handling',
                label: '妊娠和哺乳期处理',
                type: 'textarea',
                placeholder: '描述避孕要求、妊娠报告程序、妊娠结局随访计划...',
                required: true,
            },
        ],
        generateSections: ['ae_def', 'ae_reporting', 'dsmb'],
        promptTemplate: `你是一位资深药物警戒专家，熟悉ICH E2A/E2B/E2F和ICH E6(R3) GCP安全性相关法规。
请基于以下安全性监测信息，为临床试验方案生成安全性管理相关章节内容。

【安全性监测信息】
{inputs}
【项目信息】
{projectInfo}

请生成以下章节的详细HTML内容：
1. 不良事件定义（8.1节）：AE、SAE、SUSAR等关键术语定义和分级标准
2. 不良事件报告（8.2节）：报告流程、时限、格式要求
3. 数据安全监查委员会（8.3节）：DSMB组成、职责和工作程序

内容需符合ICH E6(R3) Good Clinical Practice标准。`,
    },
]

export default pharmacovigilanceSkills
