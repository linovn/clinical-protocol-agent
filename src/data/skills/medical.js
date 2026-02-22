// src/data/skills/medical.js
// 医学部 Skills 配置文件
// 每个skill包含：输入字段定义 + AI生成prompt模板

const medicalSkills = [
    {
        id: 'medical-oncology',
        name: '肿瘤学临床研究',
        description: '适用于抗肿瘤药物的临床试验方案，包含实体瘤和血液肿瘤',
        department: 'medical',
        version: '2.1',
        tags: ['肿瘤', '抗癌', '靶向', '免疫治疗'],
        fields: [
            {
                id: 'disease_description',
                label: '疾病描述与流行病学',
                type: 'textarea',
                placeholder: '描述目标疾病的发病率、死亡率、分期、病理特征等流行病学数据...',
                required: true,
                hint: '请包含中国及全球数据，引用最新循证证据',
            },
            {
                id: 'current_treatment',
                label: '现有标准治疗方案',
                type: 'textarea',
                placeholder: '描述目前一/二/三线标准治疗方案及其局限性...',
                required: true,
                hint: '包含一线至多线治疗的主要方案和代表性数据',
            },
            {
                id: 'drug_mechanism',
                label: '研究药物作用机制',
                type: 'textarea',
                placeholder: '详述研究药物的分子靶点、作用机制及肿瘤生物学依据...',
                required: true,
            },
            {
                id: 'clinical_evidence',
                label: '前期临床证据',
                type: 'textarea',
                placeholder: '描述已有的临床前及早期临床研究结果，包括有效性和安全性数据...',
                required: false,
            },
            {
                id: 'patient_population',
                label: '目标患者人群',
                type: 'textarea',
                placeholder: '描述目标患者的分子特征、既往治疗史、体能状态要求等...',
                required: true,
            },
            {
                id: 'primary_endpoint_rationale',
                label: '主要终点选择依据',
                type: 'textarea',
                placeholder: '阐述为何选择此主要终点（OS/PFS/ORR等），及其临床意义...',
                required: true,
            },
            {
                id: 'biomarker_strategy',
                label: '生物标志物策略（可选）',
                type: 'textarea',
                placeholder: '描述PD-L1、TMB、基因突变等生物标志物检测和分层策略...',
                required: false,
            },
        ],
        generateSections: ['background', 'rationale', 'primary_objective', 'secondary_objective', 'inclusion', 'exclusion'],
        promptTemplate: `你是一位顶级临床肿瘤学专家，专注于抗肿瘤药物临床试验方案撰写。
请基于以下医学部提供的研究信息，为临床试验方案生成专业、严谨的医学内容。
内容需符合ICH E6(R3)和ICH E8(R1)指南标准，使用规范的医学术语。

【研究信息】
{inputs}

【项目基本信息】
{projectInfo}

请生成以下方案章节的详细内容（格式为HTML）：
1. 研究背景（1.1/1.2）：基于疾病流行病学和现有治疗局限性，阐述研究的科学依据
2. 研究目标（2.1/2.2）：明确主要和次要研究目标，包含主要终点的临床意义
3. 入选/排除标准（4.1/4.2）：详细列出受试者入选排除标准

为每个部分生成200-400字的专业内容，使用HTML标签(<p>, <ul>, <li>, <strong>等)进行格式化。`,
    },

    {
        id: 'medical-cardiology',
        name: '心血管临床研究',
        description: '适用于心血管疾病领域的临床试验方案',
        department: 'medical',
        version: '1.5',
        tags: ['心血管', '心衰', '冠心病', '心律失常'],
        fields: [
            {
                id: 'cv_disease_background',
                label: '心血管疾病背景',
                type: 'textarea',
                placeholder: '描述目标心血管疾病的流行病学、病理生理、诊断标准...',
                required: true,
            },
            {
                id: 'risk_stratification',
                label: '患者风险分层',
                type: 'textarea',
                placeholder: '描述患者风险分层标准（如：NYHA分级、射血分数、SYNTAX评分等）...',
                required: true,
            },
            {
                id: 'cv_endpoints',
                label: '心血管复合终点设计',
                type: 'textarea',
                placeholder: '描述MACE (主要不良心血管事件)或其他复合终点的构成及定义...',
                required: true,
            },
            {
                id: 'guideline_therapy',
                label: '指南推荐基础治疗',
                type: 'textarea',
                placeholder: '描述受试者需要接受的ACC/AHA/ESC指南推荐的标准治疗背景...',
                required: true,
            },
            {
                id: 'device_or_drug',
                label: '干预措施（药物/器械）',
                type: 'textarea',
                placeholder: '详述研究药物/器械的作用机制及心血管保护依据...',
                required: true,
            },
        ],
        generateSections: ['background', 'rationale', 'primary_objective', 'secondary_objective', 'inclusion', 'exclusion'],
        promptTemplate: `你是一位资深心血管临床研究专家。
请基于以下输入信息，为心血管临床试验方案生成专业的医学内容，符合ESC/ACC指南规范。

【研究信息】
{inputs}
【项目信息】
{projectInfo}

请生成研究背景、研究目标、入选/排除标准的详细HTML内容。`,
    },

    {
        id: 'medical-rare-disease',
        name: '罕见病临床研究',
        description: '适用于罕见病领域的孤儿药临床试验',
        department: 'medical',
        version: '1.2',
        tags: ['罕见病', '孤儿药', '基因治疗', '酶替代'],
        fields: [
            {
                id: 'rare_disease_genetics',
                label: '遗传学基础与发病机制',
                type: 'textarea',
                placeholder: '描述疾病的遗传基础、突变类型、表型-基因型关联...',
                required: true,
            },
            {
                id: 'natural_history',
                label: '疾病自然史',
                type: 'textarea',
                placeholder: '描述疾病进展规律、里程碑事件、预后数据...',
                required: true,
            },
            {
                id: 'patient_registry',
                label: '患者登记册数据',
                type: 'textarea',
                placeholder: '引用国内外罕见病患者登记册的流行病学数据...',
                required: false,
            },
            {
                id: 'outcome_measures',
                label: '特异性结局测量工具',
                type: 'textarea',
                placeholder: '描述罕见病特异性量表、功能评估工具及PRO工具的验证情况...',
                required: true,
            },
        ],
        generateSections: ['background', 'rationale', 'primary_objective', 'secondary_objective', 'inclusion', 'exclusion'],
        promptTemplate: `你是一位专注于罕见病临床研究的专家。
请基于以下输入，为罕见病孤儿药临床试验方案生成内容，需符合FDA/EMA孤儿药相关法规。

【研究信息】
{inputs}
【项目信息】
{projectInfo}

请生成研究背景、研究目标、入选/排除标准的HTML内容。`,
    },
]

export default medicalSkills
