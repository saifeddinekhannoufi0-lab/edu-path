// frontend/src/components/CourseResume.jsx
import React, { useState, useEffect, useRef } from 'react';
import axios from 'axios';
import jsPDF from 'jspdf';
import html2canvas from 'html2canvas';
import pptxgen from 'pptxgenjs';
import {
  BookOpen,
  FileText,
  Presentation,
  Download,
  Loader2,
  CheckCircle,
  ChevronRight,
  Sparkles,
  AlertCircle,
  RefreshCw,
  BookMarked,
  List,
  Star,
} from 'lucide-react';

/* ─── Loading skeleton ─── */
const ResumeSkeleton = () => (
  <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-6)' }}>
    <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-3)' }}>
      <div className="skeleton" style={{ height: 32, width: '60%', borderRadius: 8 }} />
      <div className="skeleton" style={{ height: 14, width: '90%', borderRadius: 6 }} />
      <div className="skeleton" style={{ height: 14, width: '75%', borderRadius: 6 }} />
    </div>
    {[1, 2, 3].map(i => (
      <div key={i} style={{ background: 'var(--bg-surface-raised)', borderRadius: 12, padding: 'var(--space-6)', border: '1px solid var(--border-subtle)' }}>
        <div className="skeleton" style={{ height: 18, width: '40%', marginBottom: 12, borderRadius: 6 }} />
        <div className="skeleton" style={{ height: 12, width: '95%', marginBottom: 8, borderRadius: 4 }} />
        <div className="skeleton" style={{ height: 12, width: '85%', marginBottom: 8, borderRadius: 4 }} />
        <div className="skeleton" style={{ height: 12, width: '70%', borderRadius: 4 }} />
      </div>
    ))}
  </div>
);

/* ─── Section card ─── */
const SectionCard = ({ section, index }) => (
  <div style={{
    background: 'var(--bg-surface-raised)',
    border: '1px solid var(--border-subtle)',
    borderRadius: 16,
    overflow: 'hidden',
    transition: 'border-color 0.2s',
  }}
  onMouseEnter={e => e.currentTarget.style.borderColor = 'var(--border-accent)'}
  onMouseLeave={e => e.currentTarget.style.borderColor = 'var(--border-subtle)'}
  >
    {/* Section header */}
    <div style={{
      display: 'flex', alignItems: 'center', gap: 12,
      padding: '14px 20px',
      background: 'linear-gradient(135deg, rgba(34,197,94,0.08) 0%, transparent 100%)',
      borderBottom: '1px solid var(--border-subtle)',
    }}>
      <div style={{
        width: 28, height: 28, borderRadius: '50%',
        background: 'var(--accent)', color: '#fff',
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        fontSize: 12, fontWeight: 800, flexShrink: 0,
      }}>
        {index + 1}
      </div>
      <h3 style={{ margin: 0, color: 'var(--text-primary)', fontSize: 'var(--text-base)', fontWeight: 700 }}>
        {section.heading}
      </h3>
    </div>

    <div style={{ padding: '16px 20px', display: 'flex', flexDirection: 'column', gap: 14 }}>
      {/* Content paragraph */}
      <p style={{ margin: 0, color: 'var(--text-secondary)', fontSize: 'var(--text-sm)', lineHeight: 1.8 }}>
        {section.content}
      </p>

      {/* Key points */}
      {Array.isArray(section.keyPoints) && section.keyPoints.length > 0 && (
        <div style={{
          background: 'rgba(34,197,94,0.05)',
          border: '1px solid rgba(34,197,94,0.15)',
          borderRadius: 10, padding: '12px 16px',
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 10 }}>
            <Star size={12} color="var(--accent)" />
            <span style={{ fontSize: 11, fontWeight: 700, color: 'var(--accent)', textTransform: 'uppercase', letterSpacing: '0.06em' }}>
              Points clés
            </span>
          </div>
          <ul style={{ margin: 0, paddingLeft: 0, listStyle: 'none', display: 'flex', flexDirection: 'column', gap: 6 }}>
            {section.keyPoints.map((point, pi) => (
              <li key={pi} style={{ display: 'flex', alignItems: 'flex-start', gap: 8, color: 'var(--text-secondary)', fontSize: 'var(--text-sm)' }}>
                <ChevronRight size={14} color="var(--accent)" style={{ flexShrink: 0, marginTop: 2 }} />
                {point}
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  </div>
);

/* ─── Slide preview card ─── */
const SlidePreviewCard = ({ slide, index }) => (
  <div style={{
    background: 'var(--bg-surface)',
    border: '1px solid var(--border-subtle)',
    borderRadius: 12,
    overflow: 'hidden',
    minWidth: 220,
    flexShrink: 0,
    display: 'flex', flexDirection: 'column',
  }}>
    {/* Slide header (mini presentation bar) */}
    <div style={{
      padding: '10px 14px',
      background: 'linear-gradient(135deg, #0f1f17 0%, #162b1e 100%)',
      borderBottom: '1px solid rgba(34,197,94,0.2)',
      display: 'flex', alignItems: 'center', gap: 6,
    }}>
      <div style={{ width: 6, height: 6, borderRadius: '50%', background: '#ff5f57' }} />
      <div style={{ width: 6, height: 6, borderRadius: '50%', background: '#febc2e' }} />
      <div style={{ width: 6, height: 6, borderRadius: '50%', background: 'var(--accent)' }} />
      <span style={{ marginLeft: 4, fontSize: 10, color: 'rgba(255,255,255,0.4)', fontWeight: 600 }}>
        Slide {index + 1}
      </span>
    </div>
    {/* Slide content */}
    <div style={{ padding: '12px 14px', flex: 1 }}>
      <p style={{ margin: '0 0 8px 0', color: 'var(--text-primary)', fontWeight: 700, fontSize: 12, lineHeight: 1.4 }}>
        {slide.title}
      </p>
      <ul style={{ margin: 0, paddingLeft: 12, display: 'flex', flexDirection: 'column', gap: 4 }}>
        {(slide.bullets || []).slice(0, 3).map((b, bi) => (
          <li key={bi} style={{ color: 'var(--text-muted)', fontSize: 10, lineHeight: 1.5 }}>{b}</li>
        ))}
      </ul>
    </div>
  </div>
);

/* ═══════════════════════════════════════════════════════════════
   MAIN CourseResume COMPONENT
═══════════════════════════════════════════════════════════════ */
const CourseResume = ({ resourceId, courseTitle }) => {
  const [resume, setResume]     = useState(null);
  const [loading, setLoading]   = useState(false);
  const [error, setError]       = useState(null);
  const [exportingPdf, setExportingPdf]   = useState(false);
  const [exportingPptx, setExportingPptx] = useState(false);
  const resumeRef = useRef(null);

  /* ── Auto-generate on mount ── */
  useEffect(() => {
    if (!resourceId) return;
    setLoading(true);
    setError(null);
    const token = localStorage.getItem('edupath_token');
    axios.post(
      `http://localhost:5000/api/resources/${resourceId}/resume`,
      {},
      { headers: { Authorization: `Bearer ${token}` } }
    )
      .then(res => setResume(res.data))
      .catch(err => setError(err.response?.data?.message || err.message || 'Erreur de génération.'))
      .finally(() => setLoading(false));
  }, [resourceId]);

  /* ── PDF Export ── */
  const handleExportPdf = async () => {
    if (!resumeRef.current || !resume) return;
    setExportingPdf(true);
    try {
      // Temporarily make element visible for capture
      const element = resumeRef.current;
      const canvas = await html2canvas(element, {
        scale: 2,
        useCORS: true,
        backgroundColor: '#0d1a12',
        logging: false,
      });

      const imgData = canvas.toDataURL('image/png');
      const pdf = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' });
      const pdfWidth = pdf.internal.pageSize.getWidth();
      const pdfHeight = pdf.internal.pageSize.getHeight();
      const imgWidth = pdfWidth;
      const imgHeight = (canvas.height * pdfWidth) / canvas.width;

      // Add a professional header
      pdf.setFillColor(13, 26, 18);
      pdf.rect(0, 0, pdfWidth, pdfHeight, 'F');

      // Page header bar
      pdf.setFillColor(22, 197, 94);
      pdf.rect(0, 0, pdfWidth, 1.5, 'F');

      // Title
      pdf.setFont('helvetica', 'bold');
      pdf.setFontSize(18);
      pdf.setTextColor(255, 255, 255);
      pdf.text('Résumé du Cours', 15, 12);

      // Subtitle
      pdf.setFont('helvetica', 'normal');
      pdf.setFontSize(9);
      pdf.setTextColor(120, 180, 140);
      pdf.text(resume.title || '', 15, 18);

      // Date
      pdf.setFontSize(8);
      pdf.setTextColor(80, 120, 90);
      pdf.text(`Généré le ${new Date().toLocaleDateString('fr-FR')}`, pdfWidth - 15, 18, { align: 'right' });

      // Separator
      pdf.setDrawColor(34, 197, 94);
      pdf.setLineWidth(0.3);
      pdf.line(15, 22, pdfWidth - 15, 22);

      const yStart = 26;
      const availableHeight = pdfHeight - yStart - 10;
      const contentImgHeight = (canvas.height * (pdfWidth - 30)) / canvas.width;

      if (contentImgHeight <= availableHeight) {
        pdf.addImage(imgData, 'PNG', 15, yStart, pdfWidth - 30, contentImgHeight);
      } else {
        // Multi-page
        let yOffset = 0;
        let pageImgHeight = availableHeight;
        let firstPage = true;
        while (yOffset < contentImgHeight) {
          if (!firstPage) {
            pdf.addPage();
            pdf.setFillColor(13, 26, 18);
            pdf.rect(0, 0, pdfWidth, pdfHeight, 'F');
            pdf.setFillColor(22, 197, 94);
            pdf.rect(0, 0, pdfWidth, 1, 'F');
          }
          const srcY = (yOffset / contentImgHeight) * canvas.height;
          const remaining = contentImgHeight - yOffset;
          const sliceH = Math.min(pageImgHeight, remaining);
          const srcH = (sliceH / contentImgHeight) * canvas.height;

          // Create a slice canvas
          const sliceCanvas = document.createElement('canvas');
          sliceCanvas.width = canvas.width;
          sliceCanvas.height = srcH;
          const ctx = sliceCanvas.getContext('2d');
          ctx.drawImage(canvas, 0, srcY, canvas.width, srcH, 0, 0, canvas.width, srcH);
          const sliceData = sliceCanvas.toDataURL('image/png');
          const sliceDisplayH = (srcH / canvas.height) * contentImgHeight;

          pdf.addImage(sliceData, 'PNG', 15, firstPage ? yStart : 8, pdfWidth - 30, sliceDisplayH);
          yOffset += sliceH;
          firstPage = false;
          pageImgHeight = pdfHeight - 18;
        }
      }

      // Footer on each page
      const totalPages = pdf.internal.getNumberOfPages();
      for (let p = 1; p <= totalPages; p++) {
        pdf.setPage(p);
        pdf.setFontSize(7);
        pdf.setTextColor(60, 100, 70);
        pdf.text(`EduPath · ${resume.title || 'Cours'} · Page ${p}/${totalPages}`, pdfWidth / 2, pdfHeight - 5, { align: 'center' });
      }

      pdf.save(`resume-${(resume.title || 'cours').replace(/\s+/g, '-').toLowerCase()}.pdf`);
    } catch (err) {
      console.error('PDF export error:', err);
    } finally {
      setExportingPdf(false);
    }
  };

  /* ── PPTX Export ── */
  const handleExportPptx = async () => {
    if (!resume) return;
    setExportingPptx(true);
    try {
      const pptx = new pptxgen();
      pptx.layout = 'LAYOUT_WIDE';

      // ── Theme colors ──
      const BG_DARK   = '0D1A12';
      const BG_CARD   = '162B1E';
      const GREEN     = '22C55E';
      const GREEN_DIM = '16A34A';
      const TEXT_W    = 'FFFFFF';
      const TEXT_MUTED= '86EFAC';
      const ACCENT_BG = '0F2E1A';

      pptx.defineSlideMaster({
        title: 'MASTER',
        background: { color: BG_DARK },
        objects: [
          // Top accent bar
          { rect: { x: 0, y: 0, w: '100%', h: 0.06, fill: { color: GREEN } } },
          // Bottom bar
          { rect: { x: 0, y: '93%', w: '100%', h: 0.05, fill: { color: GREEN_DIM } } },
          // EduPath logo text bottom-left
          {
            text: {
              text: 'EduPath',
              options: {
                x: 0.3, y: '94.5%', w: 2, h: 0.3,
                fontSize: 9, color: TEXT_MUTED, bold: true,
              },
            },
          },
        ],
        slideNumber: { x: '90%', y: '94.5%', color: TEXT_MUTED, fontSize: 8 },
      });

      // Helper: add slide
      const makeSlide = (title, bullets, speakerNote, isTitle = false) => {
        const slide = pptx.addSlide({ masterName: 'MASTER' });

        if (isTitle) {
          // Big title slide
          slide.addShape(pptx.ShapeType.rect, {
            x: 0, y: '25%', w: '100%', h: '50%',
            fill: { color: ACCENT_BG },
          });
          slide.addText(title, {
            x: '5%', y: '30%', w: '90%', h: '25%',
            fontSize: 36, bold: true, color: TEXT_W,
            align: 'center', valign: 'middle',
          });
          if (bullets && bullets.length) {
            slide.addText(bullets.join(' · '), {
              x: '10%', y: '55%', w: '80%', h: '12%',
              fontSize: 13, color: TEXT_MUTED,
              align: 'center', valign: 'middle',
            });
          }
          slide.addShape(pptx.ShapeType.rect, {
            x: '40%', y: '67%', w: '20%', h: 0.05,
            fill: { color: GREEN },
          });
        } else {
          // Content slide
          // Title bar
          slide.addShape(pptx.ShapeType.rect, {
            x: 0, y: 0.06, w: '100%', h: 0.8,
            fill: { color: BG_CARD },
          });
          slide.addText(title, {
            x: 0.4, y: 0.1, w: '90%', h: 0.65,
            fontSize: 20, bold: true, color: TEXT_W,
            valign: 'middle',
          });
          // Green left accent stripe
          slide.addShape(pptx.ShapeType.rect, {
            x: 0, y: 0.06, w: 0.06, h: 0.8,
            fill: { color: GREEN },
          });

          // Bullet points
          if (bullets && bullets.length) {
            const bulletItems = bullets.map(b => ({
              text: b,
              options: { bullet: { type: 'bullet', characterCode: '25B8' }, color: TEXT_W, fontSize: 14 },
            }));
            slide.addText(bulletItems, {
              x: 0.4, y: 1.1, w: '90%', h: 4.2,
              color: TEXT_W, fontSize: 14,
              lineSpacingMultiple: 1.5,
            });
          }
        }

        if (speakerNote) {
          slide.addNotes(speakerNote);
        }
        return slide;
      };

      // ── Generate all slides ──
      resume.slides.forEach((slide, i) => {
        makeSlide(slide.title, slide.bullets || [], slide.speakerNote || '', i === 0);
      });

      // ── Extra: Key Points slide for each section ──
      if (resume.sections && resume.sections.length) {
        const kpSlide = pptx.addSlide({ masterName: 'MASTER' });
        kpSlide.addShape(pptx.ShapeType.rect, {
          x: 0, y: 0.06, w: '100%', h: 0.8,
          fill: { color: BG_CARD },
        });
        kpSlide.addShape(pptx.ShapeType.rect, {
          x: 0, y: 0.06, w: 0.06, h: 0.8,
          fill: { color: GREEN },
        });
        kpSlide.addText('Points Clés du Cours', {
          x: 0.4, y: 0.1, w: '90%', h: 0.65,
          fontSize: 20, bold: true, color: TEXT_W, valign: 'middle',
        });

        const rows = resume.sections.slice(0, 4).map(s => [
          {
            text: s.heading,
            options: { bold: true, color: TEXT_W, fill: { color: ACCENT_BG }, border: { pt: 0.5, color: GREEN_DIM } },
          },
          {
            text: (s.keyPoints || []).join(' · '),
            options: { color: TEXT_MUTED, fill: { color: BG_CARD }, border: { pt: 0.5, color: GREEN_DIM } },
          },
        ]);

        if (rows.length) {
          kpSlide.addTable(rows, {
            x: 0.4, y: 1.1, w: 12,
            fontSize: 12,
            rowH: 0.7,
            border: { pt: 0.5, color: GREEN_DIM },
          });
        }
      }

      const fileName = `presentation-${(resume.title || 'cours').replace(/\s+/g, '-').toLowerCase()}.pptx`;
      await pptx.writeFile({ fileName });
    } catch (err) {
      console.error('PPTX export error:', err);
    } finally {
      setExportingPptx(false);
    }
  };

  /* ── Error state ── */
  if (error) {
    return (
      <div style={{ padding: 'var(--space-8)', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 'var(--space-4)', textAlign: 'center' }}>
        <div style={{ width: 52, height: 52, borderRadius: '50%', background: 'rgba(239,68,68,0.1)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <AlertCircle size={24} color="#ef4444" />
        </div>
        <div>
          <p style={{ color: 'var(--text-primary)', fontWeight: 600, marginBottom: 6 }}>Erreur de génération</p>
          <p style={{ color: 'var(--text-muted)', fontSize: 'var(--text-sm)' }}>{error}</p>
        </div>
        <button
          onClick={() => {
            setError(null);
            setLoading(true);
            const token = localStorage.getItem('edupath_token');
            axios.post(`http://localhost:5000/api/resources/${resourceId}/resume`, {}, { headers: { Authorization: `Bearer ${token}` } })
              .then(res => setResume(res.data))
              .catch(err => setError(err.response?.data?.message || err.message))
              .finally(() => setLoading(false));
          }}
          className="btn btn-secondary btn-sm"
          style={{ display: 'flex', alignItems: 'center', gap: 6 }}
        >
          <RefreshCw size={13} /> Réessayer
        </button>
      </div>
    );
  }

  /* ── Loading state ── */
  if (loading || !resume) {
    return (
      <div style={{ padding: 'var(--space-6)' }}>
        {loading && (
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 'var(--space-6)', padding: '12px 16px', background: 'rgba(34,197,94,0.07)', borderRadius: 10, border: '1px solid rgba(34,197,94,0.15)' }}>
            <Loader2 size={16} color="var(--accent)" style={{ animation: 'cr-spin 0.8s linear infinite', flexShrink: 0 }} />
            <div>
              <p style={{ margin: 0, color: 'var(--text-primary)', fontWeight: 600, fontSize: 'var(--text-sm)' }}>Génération du résumé en cours…</p>
              <p style={{ margin: 0, color: 'var(--text-muted)', fontSize: 'var(--text-xs)' }}>L'IA analyse et structure le contenu du cours.</p>
            </div>
          </div>
        )}
        <ResumeSkeleton />
        <style>{`@keyframes cr-spin { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }`}</style>
      </div>
    );
  }

  /* ── Main resume view ── */
  return (
    <div style={{ padding: 'var(--space-6)' }}>
      {/* ── Export toolbar ── */}
      <div style={{
        display: 'flex', justifyContent: 'space-between', alignItems: 'center',
        marginBottom: 'var(--space-6)',
        padding: '12px 16px',
        background: 'var(--bg-surface-raised)',
        borderRadius: 12,
        border: '1px solid var(--border-subtle)',
        gap: 'var(--space-4)',
        flexWrap: 'wrap',
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <div style={{ width: 32, height: 32, borderRadius: 8, background: 'var(--accent-soft)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <BookMarked size={15} color="var(--accent)" />
          </div>
          <div>
            <p style={{ margin: 0, color: 'var(--text-primary)', fontWeight: 700, fontSize: 'var(--text-sm)' }}>
              Résumé généré par IA
            </p>
            <p style={{ margin: 0, color: 'var(--text-muted)', fontSize: 'var(--text-xs)', display: 'flex', alignItems: 'center', gap: 4 }}>
              <CheckCircle size={10} color="var(--accent)" /> Mis en cache — chargement instantané
            </p>
          </div>
        </div>
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
          <button
            onClick={handleExportPdf}
            disabled={exportingPdf}
            className="btn btn-secondary btn-sm"
            style={{ display: 'flex', alignItems: 'center', gap: 6 }}
          >
            {exportingPdf
              ? <><Loader2 size={13} style={{ animation: 'cr-spin 0.8s linear infinite' }} /> Génération PDF…</>
              : <><FileText size={13} /> Exporter en PDF</>}
          </button>
          <button
            onClick={handleExportPptx}
            disabled={exportingPptx}
            className="btn btn-primary btn-sm"
            style={{ display: 'flex', alignItems: 'center', gap: 6 }}
          >
            {exportingPptx
              ? <><Loader2 size={13} style={{ animation: 'cr-spin 0.8s linear infinite' }} /> Génération PPT…</>
              : <><Download size={13} /> Exporter en PowerPoint</>}
          </button>
        </div>
      </div>

      {/* ── Capturable resume content ── */}
      <div ref={resumeRef} id="resume-content" style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-5)' }}>

        {/* Title block */}
        <div style={{
          background: 'linear-gradient(135deg, rgba(34,197,94,0.12) 0%, rgba(34,197,94,0.04) 100%)',
          border: '1px solid rgba(34,197,94,0.2)',
          borderRadius: 16, padding: '24px 28px',
          position: 'relative', overflow: 'hidden',
        }}>
          {/* Decorative circle */}
          <div style={{ position: 'absolute', top: -30, right: -30, width: 120, height: 120, borderRadius: '50%', background: 'rgba(34,197,94,0.07)' }} />
          <div style={{ display: 'flex', alignItems: 'flex-start', gap: 14 }}>
            <div style={{ width: 44, height: 44, borderRadius: 12, background: 'var(--accent)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
              <BookOpen size={22} color="#fff" />
            </div>
            <div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 6 }}>
                <span style={{ fontSize: 11, fontWeight: 700, color: 'var(--accent)', textTransform: 'uppercase', letterSpacing: '0.06em' }}>
                  Résumé du cours
                </span>
                <div style={{ display: 'flex', alignItems: 'center', gap: 4, background: 'rgba(34,197,94,0.12)', padding: '2px 8px', borderRadius: 20 }}>
                  <Sparkles size={10} color="var(--accent)" />
                  <span style={{ fontSize: 10, color: 'var(--accent)', fontWeight: 600 }}>IA</span>
                </div>
              </div>
              <h1 style={{ margin: 0, fontSize: 'var(--text-2xl)', fontWeight: 800, color: 'var(--text-primary)', lineHeight: 1.25, letterSpacing: '-0.5px' }}>
                {resume.title}
              </h1>
            </div>
          </div>
        </div>

        {/* Introduction */}
        <div style={{
          background: 'var(--bg-surface)',
          border: '1px solid var(--border-subtle)',
          borderRadius: 14, padding: '18px 22px',
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 10 }}>
            <List size={14} color="var(--accent)" />
            <span style={{ fontSize: 12, fontWeight: 700, color: 'var(--text-secondary)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
              Introduction
            </span>
          </div>
          <p style={{ margin: 0, color: 'var(--text-primary)', lineHeight: 1.85, fontSize: 'var(--text-base)' }}>
            {resume.introduction}
          </p>
        </div>

        {/* Stats row */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 10 }}>
          {[
            { label: 'Sections', value: resume.sections?.length || 0, icon: <BookOpen size={16} color="var(--accent)" /> },
            { label: 'Diapositives', value: resume.slides?.length || 0, icon: <FileText size={16} color="var(--accent)" /> },
            { label: 'Points clés', value: (resume.sections || []).reduce((acc, s) => acc + (s.keyPoints?.length || 0), 0), icon: <Star size={16} color="var(--accent)" /> },
          ].map(stat => (
            <div key={stat.label} style={{
              background: 'var(--bg-surface-raised)', border: '1px solid var(--border-subtle)',
              borderRadius: 12, padding: '14px 18px',
              display: 'flex', alignItems: 'center', gap: 12,
            }}>
              <div style={{ width: 36, height: 36, background: 'var(--accent-soft)', borderRadius: 10, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                {stat.icon}
              </div>
              <div>
                <p style={{ margin: 0, fontSize: 20, fontWeight: 800, color: 'var(--text-primary)', lineHeight: 1 }}>{stat.value}</p>
                <p style={{ margin: 0, fontSize: 11, color: 'var(--text-muted)', marginTop: 2 }}>{stat.label}</p>
              </div>
            </div>
          ))}
        </div>

        {/* Sections */}
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 14 }}>
            <BookMarked size={15} color="var(--text-secondary)" />
            <h2 style={{ margin: 0, fontSize: 'var(--text-base)', fontWeight: 700, color: 'var(--text-secondary)' }}>
              Contenu du cours
            </h2>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            {(resume.sections || []).map((section, i) => (
              <SectionCard key={i} section={section} index={i} />
            ))}
          </div>
        </div>

        {/* Conclusion */}
        {resume.conclusion && (
          <div style={{
            background: 'linear-gradient(135deg, rgba(34,197,94,0.06) 0%, rgba(34,197,94,0.02) 100%)',
            border: '1px solid rgba(34,197,94,0.15)',
            borderRadius: 14, padding: '18px 22px',
          }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 10 }}>
              <CheckCircle size={14} color="var(--accent)" />
              <span style={{ fontSize: 12, fontWeight: 700, color: 'var(--accent)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                Conclusion
              </span>
            </div>
            <p style={{ margin: 0, color: 'var(--text-secondary)', lineHeight: 1.85, fontSize: 'var(--text-sm)' }}>
              {resume.conclusion}
            </p>
          </div>
        )}

        {/* Slide preview row */}
        {resume.slides && resume.slides.length > 0 && (
          <div>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 14, flexWrap: 'wrap', gap: 8 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <FileText size={15} color="var(--text-secondary)" />
                <h2 style={{ margin: 0, fontSize: 'var(--text-base)', fontWeight: 700, color: 'var(--text-secondary)' }}>
                  Aperçu des diapositives ({resume.slides.length})
                </h2>
              </div>
              <span style={{ fontSize: 11, color: 'var(--text-muted)' }}>Cliquez sur « Exporter en PowerPoint » pour télécharger</span>
            </div>
            <div style={{
              display: 'flex', gap: 12,
              overflowX: 'auto', paddingBottom: 8,
              scrollbarWidth: 'thin',
            }}>
              {resume.slides.map((slide, i) => (
                <SlidePreviewCard key={i} slide={slide} index={i} />
              ))}
            </div>
          </div>
        )}
      </div>

      <style>{`
        @keyframes cr-spin { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }
      `}</style>
    </div>
  );
};

export default CourseResume;
