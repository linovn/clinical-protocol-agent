// src/data/skills/translational.js
// 转化医学部 Skills 配置文件

const translationalSkills = [
    {
        id: 'trans-biomarker',
        name: '生物标志物驱动研究设计',
        description: '适用于含探索性生物标志物分析的精准医学研究',
        department: 'translational',
        version: '1.7',
        tags: ['生物标志物', '精准医学', '伴随诊断', '液体活检'],
        fields: [
            {
                id: 'predictive_biomarkers',
                label: '预测性生物标志物',
                type: 'textarea',
                placeholder: '描述用于患者筛选或分层的预测性生物标志物（基因突变、蛋白表达等）及检测平台...',
                required: false,
            },
            {
                id: 'prognostic_biomarkers',
                label: '预后性生物标志物',
                type: 'textarea',
                placeholder: '描述用于评估预后价值的生物标志物及其与主要终点的关联假设...',
                required: false,
            },
            {
                id: 'biomarker_samples',
                label: '生物样本采集计划',
                type: 'textarea',
                placeholder: '描述组织样本（新鲜/存档/液体活检）、血液样本的采集时间点、体积、处理和储存要求...',
                required: true,
            },
            {
                id: 'resistance_mechanism',
                label: '耐药机制研究',
                type: 'textarea',
                placeholder: '描述进展时的液体活检/活检计划，用于探索获得性耐药机制...',
                required: false,
            },
            {
                id: 'exploratory_analyses',
                label: '转化医学探索性分析',
                type: 'textarea',
                placeholder: '描述转录组学、蛋白质组学、代谢组学等多组学分析计划...',
                required: false,
            },
        ],
        generateSections: ['exploratory_objective'],
        promptTemplate: `你是一位转化医学专家，专注于生物标志物驱动的精准医学研究。
请基于以下转化医学研究信息，生成探索性目标和转化研究相关内容。

【转化医学信息】
{inputs}
【项目信息】
{projectInfo}

请生成探索性目标（2.3节）的HTML内容，包含生物标志物假设和转化研究设计。`,
    },
]

export default translationalSkills
