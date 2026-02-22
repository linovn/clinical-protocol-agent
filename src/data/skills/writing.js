// src/data/skills/writing.js
// 医学写作部 Skills 配置文件

const writingSkills = [
    {
        id: 'writing-ich-e6',
        name: 'ICH E6(R3)标准方案整理',
        description: '按照最新ICH E6(R3) GCP指南对完整方案内容进行格式统一和逻辑整合',
        department: 'writing',
        version: '3.0',
        tags: ['ICH E6(R3)', '格式规范', '逻辑整合', '一致性检查'],
        fields: [
            {
                id: 'protocol_overview',
                label: '方案摘要信息',
                type: 'textarea',
                placeholder: '输入方案的核心信息，用于生成结构化摘要（研究设计、受试者数量、主要终点等）...',
                required: true,
            },
            {
                id: 'consistency_notes',
                label: '内容一致性说明',
                type: 'textarea',
                placeholder: '描述需要跨章节保持一致的关键定义（如：主要终点定义、适应症描述、受试者人群等）...',
                required: false,
            },
            {
                id: 'formatting_requirements',
                label: '特殊格式要求（如申办者模板）',
                type: 'textarea',
                placeholder: '描述特殊的格式要求，如需要纳入的标准章节、特定页面设置等...',
                required: false,
            },
        ],
        generateSections: ['summary', 'background', 'design_overview'],
        promptTemplate: `你是一位资深医学写作专家，熟悉ICH E6(R3)和ICH E8(R1)指南，具有丰富的临床试验方案撰写经验。
请作为最终方案整理代理（Protocol Organizer Agent），对所有部门提交的内容进行整合和优化。

【项目信息】
{projectInfo}

【各部门已生成的内容】
{allDeptContent}

请执行以下任务：
1. 生成方案摘要（1.3节）：简洁概述研究设计、目标人群、干预措施、主要终点和预期意义
2. 优化研究背景（1.1节）：整合医学部内容，确保引言逻辑流畅，背景与目标衔接紧密
3. 生成设计概述（3.1节）：清晰描述研究设计类型、盲法设计、对照设计和随机化方案
4. 确保全文术语一致：统一关键词（研究药物名称、疾病名称、终点定义）

注意：内容须专业、严谨，语言表达符合医学写作规范，使用HTML格式。`,
    },
]

export default writingSkills
