// pages/ProtocolPreviewPage.jsx
// Word-style preview and DOCX download for the clinical trial protocol
import { useState, useRef } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import {
    ArrowLeft, Download, FileText, Loader, Printer, Eye, EyeOff, ChevronDown, ChevronRight
} from 'lucide-react'
import useStore, { PROTOCOL_SECTIONS, DEPARTMENTS } from '../store/useStore'
import { format, parseISO } from 'date-fns'
import {
    Document, Packer, Paragraph, TextRun, HeadingLevel, AlignmentType,
    Table, TableRow, TableCell, WidthType, BorderStyle, PageBreak,
    NumberFormat
} from 'docx'
import { saveAs } from 'file-saver'

// ============================
// Word Doc Generator
// ============================
function htmlToDocxParagraphs(htmlStr) {
    if (!htmlStr) return []
    // Strip HTML tags and convert to plain text paragraphs (simplified)
    const text = htmlStr
        .replace(/<br\s*\/?>/gi, '\n')
        .replace(/<\/p>/gi, '\n')
        .replace(/<\/li>/gi, '\n')
        .replace(/<li>/gi, '  • ')
        .replace(/<\/ul>/gi, '\n')
        .replace(/<\/ol>/gi, '\n')
        .replace(/<strong>(.*?)<\/strong>/gi, (_, m) => m)
        .replace(/<b>(.*?)<\/b>/gi, (_, m) => m)
        .replace(/<[^>]+>/g, '')
        .replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&nbsp;/g, ' ')

    return text.split('\n').filter(l => l.trim()).map(line =>
        new Paragraph({
            children: [new TextRun({ text: line.trim(), size: 22, font: 'Times New Roman' })],
            spacing: { after: 160 },
        })
    )
}

async function generateDocx(project) {
    const sections = []

    // Title Page
    sections.push(
        new Paragraph({
            children: [new TextRun({ text: '', break: 1 }), new TextRun({ text: '', break: 1 })],
        }),
        new Paragraph({
            children: [new TextRun({ text: '临床试验方案', bold: true, size: 48, font: 'Times New Roman' })],
            heading: HeadingLevel.TITLE,
            alignment: AlignmentType.CENTER,
        }),
        new Paragraph({
            children: [new TextRun({ text: project.title, bold: true, size: 32, font: 'Times New Roman' })],
            alignment: AlignmentType.CENTER,
            spacing: { before: 400, after: 400 },
        }),
        new Paragraph({ children: [new TextRun({ text: `方案版本：1.0`, size: 22, font: 'Times New Roman' })], alignment: AlignmentType.CENTER }),
        new Paragraph({ children: [new TextRun({ text: `日期：${format(new Date(), 'yyyy年MM月dd日')}`, size: 22, font: 'Times New Roman' })], alignment: AlignmentType.CENTER }),
        new Paragraph({ children: [new TextRun({ text: `申办方：${project.sponsor || ''}`, size: 22, font: 'Times New Roman' })], alignment: AlignmentType.CENTER, spacing: { after: 800 } }),
        new Paragraph({ children: [new PageBreak()] }),
    )

    // Project Info Table
    sections.push(
        new Paragraph({ text: '方案基本信息', heading: HeadingLevel.HEADING_1, spacing: { before: 400, after: 200 } }),
        new Table({
            width: { size: 100, type: WidthType.PERCENTAGE },
            rows: [
                ['试验标题', project.title],
                ['试验分期', project.trialPhase || '-'],
                ['研究药物', project.drugName || '-'],
                ['适应症', project.indication || '-'],
                ['治疗领域', project.therapeuticArea || '-'],
                ['主要终点', project.primaryEndpoint || '-'],
                ['次要终点', project.secondaryEndpoint || '-'],
                ['申办方', project.sponsor || '-'],
            ].map(([label, value]) => new TableRow({
                children: [
                    new TableCell({
                        width: { size: 25, type: WidthType.PERCENTAGE },
                        children: [new Paragraph({ children: [new TextRun({ text: label, bold: true, size: 20, font: 'Times New Roman' })] })],
                        shading: { fill: 'E8F0FE' },
                    }),
                    new TableCell({
                        width: { size: 75, type: WidthType.PERCENTAGE },
                        children: [new Paragraph({ children: [new TextRun({ text: value, size: 20, font: 'Times New Roman' })] })],
                    }),
                ],
            })),
        }),
        new Paragraph({ children: [new PageBreak()] }),
    )

    // Protocol Sections
    for (const section of PROTOCOL_SECTIONS) {
        sections.push(
            new Paragraph({
                text: section.title,
                heading: HeadingLevel.HEADING_1,
                spacing: { before: 400, after: 200 },
            })
        )
        for (const sub of section.subsections) {
            const content = project.sectionContents?.[sub.id]
            sections.push(
                new Paragraph({
                    text: sub.title,
                    heading: HeadingLevel.HEADING_2,
                    spacing: { before: 240, after: 120 },
                }),
                ...htmlToDocxParagraphs(content || '（待填写）'),
            )
        }
        if (section.subsections.length === 0 && section.id === 'references') {
            sections.push(new Paragraph({ children: [new TextRun({ text: '（参考文献列表待填写）', color: '999999', size: 22, font: 'Times New Roman', italics: true })], spacing: { after: 160 } }))
        }
    }

    // Footer note
    sections.push(
        new Paragraph({ children: [new PageBreak()] }),
        new Paragraph({
            children: [new TextRun({ text: `本方案由ProtocolAI系统生成 | 生成时间：${format(new Date(), 'yyyy-MM-dd HH:mm')} | 仅供内部审阅使用`, size: 16, color: '999999', font: 'Times New Roman', italics: true })],
            alignment: AlignmentType.CENTER,
        })
    )

    const doc = new Document({
        sections: [{
            properties: {
                page: {
                    margin: { top: 1440, right: 1440, bottom: 1440, left: 1440 },
                },
            },
            children: sections,
        }],
        styles: {
            default: {
                document: { run: { font: 'Times New Roman', size: 22 } },
            },
        },
    })

    return doc
}

// ============================
// Protocol Preview Page
// ============================
export default function ProtocolPreviewPage() {
    const { projectId } = useParams()
    const navigate = useNavigate()
    const { getProjectById } = useStore()
    const project = getProjectById(projectId)

    const [downloading, setDownloading] = useState(false)
    const [showToc, setShowToc] = useState(true)
    const [activeSection, setActiveSection] = useState(null)

    if (!project) {
        return (
            <div className="page-content empty-state">
                <h4>项目不存在</h4>
                <button className="btn btn-primary" onClick={() => navigate('/projects')}>返回</button>
            </div>
        )
    }

    const handleDownload = async () => {
        setDownloading(true)
        try {
            const doc = await generateDocx(project)
            const blob = await Packer.toBlob(doc)
            const filename = `${project.title.replace(/[^\u4e00-\u9fa5a-zA-Z0-9\s]/g, '').slice(0, 40)}_方案_v1.0.docx`
            saveAs(blob, filename)
        } catch (e) {
            console.error('Word生成失败:', e)
            alert('Word生成失败，请检查控制台')
        } finally {
            setDownloading(false)
        }
    }

    const handlePrint = () => {
        window.print()
    }

    const totalWords = Object.values(project.sectionContents || {})
        .reduce((sum, v) => sum + (v?.replace(/<[^>]*>/g, '').length || 0), 0)

    return (
        <div>
            {/* Control Bar */}
            <div style={{ padding: '16px 32px', borderBottom: '1px solid var(--color-border)', background: 'var(--color-bg-card)', display: 'flex', alignItems: 'center', gap: 16, position: 'sticky', top: 0, zIndex: 50 }}>
                <button className="btn btn-ghost btn-icon" onClick={() => navigate(`/projects/${projectId}`)}>
                    <ArrowLeft size={18} />
                </button>
                <div style={{ flex: 1 }}>
                    <div style={{ fontWeight: 600, fontSize: '0.95rem', color: 'var(--color-text-primary)' }}>方案预览</div>
                    <div style={{ fontSize: '0.78rem', color: 'var(--color-text-muted)' }}>
                        {project.title} · 约{totalWords.toLocaleString()}字 · {project.progress}%完成
                    </div>
                </div>
                <div style={{ display: 'flex', gap: 10, alignItems: 'center' }}>
                    <button className="btn btn-ghost btn-sm" onClick={() => setShowToc(!showToc)}>
                        <Eye size={14} /> {showToc ? '隐藏' : '显示'}目录
                    </button>
                    <button className="btn btn-secondary btn-sm" onClick={handlePrint}>
                        <Printer size={14} /> 打印
                    </button>
                    <button className="btn btn-primary" onClick={handleDownload} disabled={downloading}>
                        {downloading
                            ? <><div className="loading-spinner" style={{ width: 15, height: 15, borderColor: 'rgba(255,255,255,0.3)', borderTopColor: 'white' }} /> 生成中...</>
                            : <><Download size={15} /> 下载 Word</>
                        }
                    </button>
                </div>
            </div>

            {/* Main layout */}
            <div style={{ display: 'flex', minHeight: 'calc(100vh - 130px)' }}>
                {/* TOC Sidebar */}
                {showToc && (
                    <div style={{ width: 260, flexShrink: 0, borderRight: '1px solid var(--color-border)', background: 'var(--color-bg-secondary)', padding: '20px 12px', overflowY: 'auto', position: 'sticky', top: 66, maxHeight: 'calc(100vh - 66px)' }}>
                        <div style={{ fontSize: '0.75rem', fontWeight: 600, color: 'var(--color-text-muted)', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: 12, paddingLeft: 8 }}>目录</div>
                        {PROTOCOL_SECTIONS.map(section => {
                            const dept = DEPARTMENTS[section.department]
                            const filledCount = section.subsections.filter(s => project.sectionContents?.[s.id]?.trim()).length
                            return (
                                <div key={section.id} style={{ marginBottom: 2 }}>
                                    <a
                                        href={`#section-${section.id}`}
                                        style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '6px 10px', borderRadius: 'var(--radius-sm)', fontSize: '0.8rem', fontWeight: 600, color: activeSection === section.id ? 'var(--color-brand-primary)' : 'var(--color-text-secondary)', background: activeSection === section.id ? 'rgba(26,115,232,0.08)' : 'transparent', textDecoration: 'none', transition: 'all 200ms' }}
                                        onClick={() => setActiveSection(section.id)}
                                    >
                                        <div style={{ width: 6, height: 6, borderRadius: '50%', background: dept?.color, flexShrink: 0 }} />
                                        <span style={{ flex: 1, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{section.title}</span>
                                        <span style={{ fontSize: '0.68rem', color: filledCount === section.subsections.length ? '#34a853' : 'var(--color-text-muted)', flexShrink: 0 }}>
                                            {filledCount}/{section.subsections.length}
                                        </span>
                                    </a>
                                    {section.subsections.map(sub => {
                                        const hasCont = !!(project.sectionContents?.[sub.id]?.trim())
                                        return (
                                            <a key={sub.id} href={`#sub-${sub.id}`}
                                                style={{ display: 'flex', alignItems: 'center', gap: 6, padding: '4px 10px 4px 24px', borderRadius: 'var(--radius-sm)', fontSize: '0.75rem', color: 'var(--color-text-muted)', textDecoration: 'none', transition: 'color 200ms' }}
                                                onClick={() => setActiveSection(section.id)}
                                            >
                                                <div style={{ width: 5, height: 5, borderRadius: 1, background: hasCont ? '#34a853' : 'var(--color-border)', flexShrink: 0 }} />
                                                <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', flex: 1 }}>{sub.title}</span>
                                            </a>
                                        )
                                    })}
                                </div>
                            )
                        })}
                    </div>
                )}

                {/* Document Preview */}
                <div style={{ flex: 1, padding: '40px 60px', background: 'var(--color-bg-primary)', overflowY: 'auto' }}>
                    <div className="protocol-preview" style={{ background: 'var(--color-bg-card)', color: 'var(--color-text-primary)', borderColor: 'var(--color-border)' }}>
                        {/* Title Page */}
                        <div className="title-page">
                            <div style={{ fontSize: '11pt', color: 'var(--color-text-muted)', marginBottom: 16 }}>临床试验方案</div>
                            <h1 style={{ fontSize: '16pt', marginBottom: 24, lineHeight: 1.5, color: 'var(--color-text-primary)' }}>{project.title}</h1>
                            <div style={{ width: 60, height: 3, background: 'var(--color-brand-primary)', margin: '0 auto 24px' }} />
                            <div style={{ fontSize: '10pt', color: 'var(--color-text-muted)', lineHeight: 2 }}>
                                <div>方案版本：1.0</div>
                                <div>日期：{format(new Date(), 'yyyy年MM月dd日')}</div>
                                {project.sponsor && <div>申办方：{project.sponsor}</div>}
                            </div>
                        </div>

                        {/* Project Info Table */}
                        <h2 style={{ color: 'var(--color-text-primary)', borderBottomColor: 'var(--color-border)' }}>方案基本信息</h2>
                        <table style={{ border: '1px solid var(--color-border)' }}>
                            <tbody>
                                {[
                                    ['试验药物', project.drugName],
                                    ['适应症', project.indication],
                                    ['治疗领域', project.therapeuticArea],
                                    ['试验分期', project.trialPhase],
                                    ['主要终点', project.primaryEndpoint],
                                    ['次要终点', project.secondaryEndpoint],
                                    ['研究目的', project.studyObjective],
                                    ['申办方', project.sponsor],
                                ].filter(([, v]) => v).map(([label, value]) => (
                                    <tr key={label}>
                                        <td style={{ background: 'rgba(26,115,232,0.06)', fontWeight: 600, width: '22%', fontSize: '10pt', color: 'var(--color-text-primary)', borderColor: 'var(--color-border)' }}>{label}</td>
                                        <td style={{ fontSize: '10pt', color: 'var(--color-text-secondary)', borderColor: 'var(--color-border)' }}>{value}</td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>

                        {/* Protocol Sections */}
                        {PROTOCOL_SECTIONS.map(section => {
                            const dept = DEPARTMENTS[section.department]
                            return (
                                <div key={section.id} id={`section-${section.id}`}>
                                    <h2 style={{ color: 'var(--color-text-primary)', borderBottomColor: 'var(--color-border)', display: 'flex', alignItems: 'center', gap: 10, justifyContent: 'space-between' }}>
                                        {section.title}
                                        <span style={{ fontSize: '8pt', color: dept?.color, fontWeight: 500, fontFamily: 'Inter, sans-serif', border: `1px solid ${dept?.color}40`, padding: '2px 8px', borderRadius: 99, background: `${dept?.color}10` }}>
                                            {dept?.label}
                                        </span>
                                    </h2>

                                    {section.subsections.length === 0 && section.id === 'references' && (
                                        <p style={{ color: 'var(--color-text-muted)', fontStyle: 'italic', fontSize: '10pt' }}>（参考文献列表待填写）</p>
                                    )}

                                    {section.subsections.map(sub => {
                                        const subDept = DEPARTMENTS[sub.department]
                                        const content = project.sectionContents?.[sub.id]
                                        const hasContent = !!(content?.trim())
                                        return (
                                            <div key={sub.id} id={`sub-${sub.id}`}>
                                                <h3 style={{ color: 'var(--color-text-primary)', display: 'flex', alignItems: 'center', gap: 8 }}>
                                                    {sub.title}
                                                    {!hasContent && (
                                                        <span style={{ fontSize: '8pt', color: 'var(--color-text-muted)', fontStyle: 'italic', fontWeight: 400 }}>（待填写）</span>
                                                    )}
                                                </h3>
                                                <div style={{ fontSize: '10.5pt', lineHeight: 1.9, color: 'var(--color-text-secondary)' }}>
                                                    {hasContent ? (
                                                        <div dangerouslySetInnerHTML={{ __html: content }} />
                                                    ) : (
                                                        <p style={{ color: 'var(--color-text-disabled)', fontStyle: 'italic' }}>此子章节内容待{subDept?.label}填写...</p>
                                                    )}
                                                </div>
                                            </div>
                                        )
                                    })}
                                </div>
                            )
                        })}

                        {/* Footer */}
                        <div style={{ marginTop: 40, paddingTop: 20, borderTop: '1px solid var(--color-border)', fontSize: '8pt', color: 'var(--color-text-disabled)', textAlign: 'center' }}>
                            由ProtocolAI系统生成 · 生成时间：{format(new Date(), 'yyyy-MM-dd HH:mm')} · 仅供内部审阅使用
                        </div>
                    </div>
                </div>
            </div>
        </div>
    )
}
