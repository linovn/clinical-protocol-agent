// src/data/skills/index.js
// Skills 总索引文件 - 所有部门skills的统一导入和管理

import medicalSkills from './medical'
import statisticsSkills from './statistics'
import operationsSkills from './operations'
import pharmacologySkills from './pharmacology'
import pharmacovigilanceSkills from './pharmacovigilance'
import translationalSkills from './translational'
import writingSkills from './writing'

// 所有skills按部门分组
export const ALL_SKILLS = {
    medical: medicalSkills,
    statistics: statisticsSkills,
    operations: operationsSkills,
    pharmacology: pharmacologySkills,
    pharmacovigilance: pharmacovigilanceSkills,
    translational: translationalSkills,
    writing: writingSkills,
}

// 扁平化的所有skills列表
export const SKILLS_FLAT = Object.values(ALL_SKILLS).flat()

// 通过ID获取skill
export const getSkillById = (skillId) => SKILLS_FLAT.find(s => s.id === skillId)

// 通过部门获取skills
export const getSkillsByDepartment = (department) => ALL_SKILLS[department] || []

// 获取所有skill标签
export const getAllTags = () => {
    const tags = new Set()
    SKILLS_FLAT.forEach(s => s.tags?.forEach(t => tags.add(t)))
    return [...tags]
}

export default ALL_SKILLS
