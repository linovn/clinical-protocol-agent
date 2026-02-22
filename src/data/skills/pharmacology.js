// src/data/skills/pharmacology.js
// 药理部 Skills 配置文件

const pharmacologySkills = [
    {
        id: 'pharm-smallmolecule',
        name: '小分子药物药理学',
        description: '适用于小分子化学药品的药理学和药代动力学设计',
        department: 'pharmacology',
        version: '1.9',
        tags: ['小分子', '药代动力学', 'PK/PD', '口服给药'],
        fields: [
            {
                id: 'drug_class',
                label: '药物类别与化学结构特征',
                type: 'textarea',
                placeholder: '描述药物化学类别（激酶抑制剂/GPCR拮抗剂等）、化学结构特征...',
                required: true,
            },
            {
                id: 'mechanism_of_action',
                label: '药理作用机制',
                type: 'textarea',
                placeholder: '详述分子靶点、与靶点的结合方式、选择性谱、下游信号通路影响...',
                required: true,
            },
            {
                id: 'pk_parameters',
                label: 'PK参数概述（前期数据）',
                type: 'textarea',
                placeholder: '描述已知的PK参数：Tmax、Cmax、AUC、t1/2、Vd、CL、蛋白结合率、生物利用度...',
                required: true,
                hint: '可引用I期PK研究数据或临床前数据',
            },
            {
                id: 'dosing_rationale',
                label: '给药剂量方案依据',
                type: 'textarea',
                placeholder: '描述剂量选择依据（PK/PD关系、暴露-效应关系、安全窗口估算）...',
                required: true,
            },
            {
                id: 'formulation',
                label: '剂型与给药途径',
                type: 'textarea',
                placeholder: '描述剂型（片剂/胶囊/注射剂等）、规格、给药途径、储存条件...',
                required: true,
            },
            {
                id: 'drug_interactions',
                label: '药物相互作用',
                type: 'textarea',
                placeholder: '描述CYP酶抑制/诱导情况、P-gp底物情况、需关注的合并用药相互作用...',
                required: false,
            },
            {
                id: 'pk_study_plan',
                label: 'PK采样计划',
                type: 'textarea',
                placeholder: '描述PK采血时间点（稀疏采样/密集采样）、群体PK分析计划...',
                required: false,
            },
        ],
        generateSections: ['drug_info', 'dosing', 'concomitant'],
        promptTemplate: `你是一位临床药理学专家，熟悉小分子药物的PK/PD特征和临床药理学研究。
请基于以下药理学信息，为临床试验方案生成研究药物相关章节内容，符合FDA和EMA临床药理学指导原则。

【药理学信息】
{inputs}
【项目信息】
{projectInfo}

请生成以下章节的详细HTML内容：
1. 研究药物信息（5.1节）：药物基本信息、作用机制、前期研究概述
2. 剂量与给药（5.2节）：给药方案、用法用量、剂量调整规则
3. 合并用药（5.3节）：允许/禁止使用的合并用药清单及管理规则`,
    },

    {
        id: 'pharm-biologic',
        name: '生物制品药理学',
        description: '适用于单克隆抗体、融合蛋白等生物制品的药理设计',
        department: 'pharmacology',
        version: '1.6',
        tags: ['生物制品', '单抗', '融合蛋白', '免疫原性'],
        fields: [
            {
                id: 'biologic_type',
                label: '生物制品类型',
                type: 'select',
                options: ['单克隆抗体 (mAb)', 'IgG融合蛋白', 'ADC (抗体药物偶联物)', 'bispecific抗体', '细胞因子', '重组蛋白'],
                required: true,
            },
            {
                id: 'target_and_mechanism',
                label: '靶点与作用机制',
                type: 'textarea',
                placeholder: '描述抗原靶点、结合表位、效应函数（ADCC/CDC/ADCP）、信号通路影响...',
                required: true,
            },
            {
                id: 'immunogenicity',
                label: '免疫原性评估计划',
                type: 'textarea',
                placeholder: '描述ADA(抗药物抗体)检测方法、采样时间点、免疫原性对PK/PD影响的评估...',
                required: true,
            },
            {
                id: 'biologic_pk',
                label: '生物制品PK特征',
                type: 'textarea',
                placeholder: '描述非线性PK特征（靶点介导的药物处置）、负荷剂量策略、皮下注射生物利用度...',
                required: true,
            },
        ],
        generateSections: ['drug_info', 'dosing', 'concomitant'],
        promptTemplate: `你是一位生物制品临床药理学专家。
请基于以下信息，为生物制品临床试验生成药物信息和给药方案章节，符合ICH S6(R1)生物技术产品安全性指导原则。

【药理学信息】
{inputs}
【项目信息】
{projectInfo}

请生成研究药物信息、剂量与给药、合并用药章节的HTML内容。`,
    },
]

export default pharmacologySkills
