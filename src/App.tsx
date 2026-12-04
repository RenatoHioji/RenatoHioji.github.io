import { useEffect, useMemo, useState } from 'react';
import { ArrowRight, ArrowUp, ArrowUpRight, Check, Copy } from 'lucide-react';
import { ArchitectureDiagram } from './components/ArchitectureDiagram';
import { CONTACT, PORTFOLIO_DATA } from './data/portfolioData';
import type { Language, SkillCategory } from './data/types';

function getInitialLanguage(): Language {
  const saved = localStorage.getItem('portfolio_lang');
  if (saved === 'en' || saved === 'pt') return saved;
  return navigator.language.toLowerCase().startsWith('pt') ? 'pt' : 'en';
}

function padCount(n: number): string {
  return String(n).padStart(2, '0');
}

export default function App() {
  const [lang, setLang] = useState<Language>(getInitialLanguage);
  const [activeSection, setActiveSection] = useState<string>('cases');
  const [activeCategory, setActiveCategory] = useState<SkillCategory | 'all'>('all');
  const [expandedCaseIds, setExpandedCaseIds] = useState<Record<string, boolean>>({
    'idempotent-deposits': true,
    'batch-speedup': true,
  });
  const [expandedSkillId, setExpandedSkillId] = useState<string | null>('java');
  const [highlightedCaseId, setHighlightedCaseId] = useState<string | null>(null);
  const [copiedEmail, setCopiedEmail] = useState(false);

  const data = PORTFOLIO_DATA[lang];
  const isPt = lang === 'pt';

  useEffect(() => {
    localStorage.setItem('portfolio_lang', lang);
    document.documentElement.lang = isPt ? 'pt-BR' : 'en';
  }, [lang, isPt]);

  useEffect(() => {
    const sections = ['cases', 'skills', 'experience', 'credentials'];
    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((e) => e.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio);
        if (visible[0]?.target.id) {
          setActiveSection(visible[0].target.id);
        }
      },
      { rootMargin: '-25% 0px -55% 0px', threshold: [0.1, 0.35] }
    );

    sections.forEach((id) => {
      const el = document.getElementById(id);
      if (el) observer.observe(el);
    });

    return () => observer.disconnect();
  }, []);

  const filteredSkills = useMemo(() => {
    if (activeCategory === 'all') return data.skillsSection.skills;
    return data.skillsSection.skills.filter((s) => s.category === activeCategory);
  }, [activeCategory, data.skillsSection.skills]);

  const toggleCase = (id: string) => {
    setExpandedCaseIds((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const handleJumpToCase = (caseId: string) => {
    setExpandedCaseIds((prev) => ({ ...prev, [caseId]: true }));
    setHighlightedCaseId(caseId);
    window.setTimeout(() => {
      const el = document.getElementById(`case-${caseId}`);
      if (el) {
        el.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }
    }, 60);
    window.setTimeout(() => {
      setHighlightedCaseId((prev) => (prev === caseId ? null : prev));
    }, 2800);
  };

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText(CONTACT.email);
      setCopiedEmail(true);
      window.setTimeout(() => setCopiedEmail(false), 2400);
    } catch {
      window.location.href = `mailto:${CONTACT.email}`;
    }
  };

  const totalCases = padCount(data.casesSection.cases.length);
  const totalSkills = padCount(data.skillsSection.skills.length);
  const totalRoles = padCount(data.experienceSection.roles.length);
  const totalCreds = padCount(data.credentialsSection.certifications.length + 1);

  return (
    <div id="top">
      {/* Minimalist Monochrome Sticky Header */}
      <header className="navbar">
        <div className="container navbar-inner">
          <a href="#top" className="wordmark">
            RENATO ODAKE
          </a>

          <div className="nav-right">
            <nav className="nav-links" aria-label="Primary">
              <a
                href="#cases"
                className={`nav-item mono ${activeSection === 'cases' ? 'active' : ''}`}
              >
                {data.nav.cases}
                <span className="count">[{totalCases}]</span>
              </a>
              <a
                href="#skills"
                className={`nav-item mono ${activeSection === 'skills' ? 'active' : ''}`}
              >
                {data.nav.skills}
                <span className="count">[{totalSkills}]</span>
              </a>
              <a
                href="#experience"
                className={`nav-item mono ${activeSection === 'experience' ? 'active' : ''}`}
              >
                {data.nav.experience}
                <span className="count">[{totalRoles}]</span>
              </a>
              <a
                href="#credentials"
                className={`nav-item mono ${activeSection === 'credentials' ? 'active' : ''}`}
              >
                {data.nav.credentials}
              </a>
              <a href={data.nav.cvPath} download className="nav-item mono">
                CV ↗
              </a>
            </nav>

            <span className="nav-divider" aria-hidden="true" />

            <div className="lang-inline mono" role="group" aria-label="Language">
              <button
                type="button"
                className={lang === 'en' ? 'active' : ''}
                onClick={() => setLang('en')}
              >
                EN
              </button>
              <button
                type="button"
                className={lang === 'pt' ? 'active' : ''}
                onClick={() => setLang('pt')}
              >
                PT
              </button>
            </div>
          </div>
        </div>
      </header>

      <main>
        {/* Editorial Hero */}
        <section className="hero">
          <div className="container">
            <p className="hero-eyebrow mono">
              {isPt
                ? 'ENGENHEIRO DE SOFTWARE BACKEND · SISTEMAS FINANCEIROS DISTRIBUÍDOS · SÃO PAULO, BR'
                : 'BACKEND SOFTWARE ENGINEER · DISTRIBUTED FINANCIAL SYSTEMS · SÃO PAULO, BR'}
            </p>

            <h1 className="hero-title">{data.hero.headline}</h1>

            <p className="hero-subline">
              {data.hero.subheadline}{' '}
              <a href="#cases">
                {isPt ? 'Veja os cases em produção.' : 'Explore production case studies.'}
              </a>
            </p>

            <div className="hero-showcase">
              {/* Dark Monochrome Telemetry Showcase (echoing Apparicio's dark showreel block) */}
              <div className="impact-frame">
                <div className="impact-frame-head mono">
                  <span>
                    {isPt
                      ? 'MÉTRICAS VERIFICADAS EM PRODUÇÃO'
                      : 'VERIFIED PRODUCTION METRICS'}
                  </span>
                  <span className="status-live">
                    <span className="status-dot" />
                    {isPt ? 'REMOTO & HÍBRIDO SP' : 'REMOTE & HYBRID SP'}
                  </span>
                </div>

                <div className="impact-grid">
                  {data.hero.metrics.map((metric) => (
                    <article key={metric.label} className="impact-cell">
                      <span className="impact-delta mono">{metric.delta}</span>
                      <div className="impact-value mono">{metric.value}</div>
                      <h2 className="impact-label">{metric.label}</h2>
                      <p className="impact-detail">{metric.detail}</p>
                    </article>
                  ))}
                </div>
              </div>

              {/* Quick Links Column */}
              <aside className="quick-links-col">
                <p className="quick-links-title mono">
                  {isPt ? 'ACESSO RÁPIDO' : 'QUICK LINKS'}
                </p>
                <div className="quick-links-list">
                  <a href="#cases" className="quick-link">
                    <span>{isPt ? 'Cases Técnicos' : 'Selected Work'}</span>
                    <ArrowRight size={15} className="arrow" />
                  </a>
                  <a href="#skills" className="quick-link">
                    <span>{isPt ? 'Matriz de Skills' : 'Skills Matrix'}</span>
                    <ArrowRight size={15} className="arrow" />
                  </a>
                  <a
                    href={CONTACT.github}
                    target="_blank"
                    rel="noreferrer"
                    className="quick-link"
                  >
                    <span>GitHub</span>
                    <ArrowUpRight size={15} className="arrow" />
                  </a>
                  <a
                    href={CONTACT.linkedin}
                    target="_blank"
                    rel="noreferrer"
                    className="quick-link"
                  >
                    <span>LinkedIn</span>
                    <ArrowUpRight size={15} className="arrow" />
                  </a>
                  <a href={data.nav.cvPath} download className="quick-link">
                    <span>{isPt ? 'Baixar CV (PDF)' : 'Download CV (PDF)'}</span>
                    <ArrowUpRight size={15} className="arrow" />
                  </a>
                </div>
              </aside>
            </div>
          </div>
        </section>

        {/* Selected Work / Engineering Case Studies */}
        <section id="cases" className="editorial-section">
          <div className="container editorial-grid">
            <div className="section-rail">
              <div className="rail-heading">
                <h2 className="rail-title">
                  {isPt ? 'Cases Técnicos' : 'Selected work'}
                </h2>
                <span className="rail-count mono">[{totalCases}]</span>
              </div>
              <p className="rail-desc">{data.casesSection.subtitle}</p>
            </div>

            <div className="editorial-list">
              {data.casesSection.cases.map((item) => {
                const isOpen = !!expandedCaseIds[item.id];
                return (
                  <article
                    id={`case-${item.id}`}
                    key={item.id}
                    className={`editorial-row ${
                      highlightedCaseId === item.id ? 'highlighted' : ''
                    }`}
                  >
                    <div className="case-meta-line">
                      <span className="micro-eyebrow mono">
                        {item.company} · {item.tag}
                      </span>
                      <span className="metric-tag mono">{item.metricBadge}</span>
                    </div>

                    <h3 className="row-title">{item.title}</h3>
                    <p className="row-summary">{item.challenge}</p>

                    <ArchitectureDiagram caseId={item.id} lang={lang} />

                    <div className="row-footer-bar">
                      <div className="tech-inline">
                        {item.stack.map((tech) => (
                          <span key={tech} className="tech-token mono">
                            {tech}
                          </span>
                        ))}
                      </div>

                      <div style={{ display: 'inline-flex', gap: '18px', alignItems: 'center' }}>
                        {item.repoUrl && (
                          <a
                            href={item.repoUrl}
                            target="_blank"
                            rel="noreferrer"
                            className="action-link mono"
                          >
                            <span>GITHUB</span>
                            <ArrowUpRight size={14} />
                          </a>
                        )}

                        <button
                          type="button"
                          className="action-link mono"
                          onClick={() => toggleCase(item.id)}
                          aria-expanded={isOpen}
                        >
                          <span>
                            {isOpen
                              ? isPt
                                ? 'OCULTAR DETALHES'
                                : 'HIDE DETAILS'
                              : isPt
                                ? 'VER EXECUÇÃO E RESULTADOS'
                                : 'READ EXECUTION & OUTCOMES'}
                          </span>
                          <ArrowRight size={14} />
                        </button>
                      </div>
                    </div>

                    {isOpen && (
                      <div className="case-details">
                        <div className="detail-columns">
                          <div>
                            <h4 className="detail-heading mono">
                              {data.casesSection.architectureLabel}
                            </h4>
                            <ul className="editorial-bullets">
                              {item.actions.map((act) => (
                                <li key={act}>{act}</li>
                              ))}
                            </ul>
                          </div>

                          <div>
                            <h4 className="detail-heading mono">
                              {data.casesSection.impactLabel}
                            </h4>
                            <ul className="editorial-bullets strong">
                              {item.outcomes.map((out) => (
                                <li key={out}>{out}</li>
                              ))}
                            </ul>
                          </div>
                        </div>

                        {item.reflection && (
                          <div className="tradeoff-note">
                            <strong>{data.casesSection.reflectionLabel}: </strong>
                            {item.reflection}
                          </div>
                        )}
                      </div>
                    )}
                  </article>
                );
              })}
            </div>
          </div>
        </section>

        {/* Interactive Skills & Proof Matrix (Editorial Row List) */}
        <section id="skills" className="editorial-section">
          <div className="container editorial-grid">
            <div className="section-rail">
              <div className="rail-heading">
                <h2 className="rail-title">{isPt ? 'Skills' : 'Skills'}</h2>
                <span className="rail-count mono">
                  [{padCount(filteredSkills.length)}]
                </span>
              </div>
              <p className="rail-desc">{data.skillsSection.subtitle}</p>

              <div className="rail-filters" role="tablist">
                <button
                  type="button"
                  className={`rail-filter-btn mono ${
                    activeCategory === 'all' ? 'active' : ''
                  }`}
                  onClick={() => setActiveCategory('all')}
                >
                  {data.skillsSection.filterAll}
                </button>
                {data.skillsSection.categories.map((cat) => (
                  <button
                    key={cat.id}
                    type="button"
                    className={`rail-filter-btn mono ${
                      activeCategory === cat.id ? 'active' : ''
                    }`}
                    onClick={() => setActiveCategory(cat.id)}
                  >
                    {cat.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="editorial-list">
              {filteredSkills.map((skill) => {
                const isOpen = expandedSkillId === skill.id;
                return (
                  <div key={skill.id} style={{ borderBottom: '1px solid var(--line)' }}>
                    <button
                      type="button"
                      className="skill-row-trigger"
                      onClick={() =>
                        setExpandedSkillId((prev) =>
                          prev === skill.id ? null : skill.id
                        )
                      }
                      aria-expanded={isOpen}
                    >
                      <span className="skill-row-main">
                        <span className="skill-row-name">{skill.name}</span>
                        <span className="skill-row-sub">{skill.summary}</span>
                      </span>

                      <span className="skill-row-right mono">
                        <span>{skill.level}</span>
                        <ArrowRight
                          size={14}
                          style={{
                            transform: isOpen ? 'rotate(90deg)' : 'none',
                            transition: 'transform 0.16s ease',
                          }}
                        />
                      </span>
                    </button>

                    {isOpen && (
                      <div className="skill-proof-drawer">
                        <p className="detail-heading mono">
                          {data.skillsSection.proofLabel}
                        </p>
                        <ul
                          className="editorial-bullets strong"
                          style={{ marginBottom: skill.relatedCaseId ? '14px' : '0' }}
                        >
                          {skill.evidence.map((ev) => (
                            <li key={ev}>{ev}</li>
                          ))}
                        </ul>

                        {skill.relatedCaseId && (
                          <button
                            type="button"
                            className="action-link mono"
                            onClick={() => handleJumpToCase(skill.relatedCaseId!)}
                          >
                            <span>{data.skillsSection.linkedCaseLabel}</span>
                            <ArrowRight size={14} />
                          </button>
                        )}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        {/* Professional Experience */}
        <section id="experience" className="editorial-section">
          <div className="container editorial-grid">
            <div className="section-rail">
              <div className="rail-heading">
                <h2 className="rail-title">
                  {isPt ? 'Experiência' : 'Experience'}
                </h2>
                <span className="rail-count mono">[{totalRoles}]</span>
              </div>
              <p className="rail-desc">
                {isPt
                  ? '3+ anos construindo plataformas transacionais no setor financeiro, do design arquitetural à operação em escala.'
                  : '3+ years building transactional financial platforms from system architecture to production reliability.'}
              </p>
            </div>

            <div className="editorial-list">
              {data.experienceSection.roles.map((role, index) => (
                <article key={`${role.company}-${role.period}`} className="editorial-row">
                  <div className="exp-header">
                    <h3 className="row-title" style={{ marginBottom: 0 }}>
                      {role.company}
                      {index === 0 && (
                        <span className="current-tag mono">
                          {isPt ? '[↳ Cargo atual]' : '[↳ Current role]'}
                        </span>
                      )}
                    </h3>
                    <span className="micro-eyebrow mono">
                      {role.period}
                    </span>
                  </div>

                  <p className="micro-eyebrow mono" style={{ marginBottom: '12px' }}>
                    {role.role} · {role.location}
                  </p>

                  <p className="row-summary">{role.summary}</p>

                  <ul className="editorial-bullets">
                    {role.highlights.map((bullet) => (
                      <li key={bullet}>{bullet}</li>
                    ))}
                  </ul>
                </article>
              ))}
            </div>
          </div>
        </section>

        {/* Education & Certifications */}
        <section id="credentials" className="editorial-section">
          <div className="container editorial-grid">
            <div className="section-rail">
              <div className="rail-heading">
                <h2 className="rail-title">
                  {isPt ? 'Formação' : 'Credentials'}
                </h2>
                <span className="rail-count mono">[{totalCreds}]</span>
              </div>
              <p className="rail-desc">
                {isPt
                  ? 'Graduação em tecnologia, certificações AWS em nuvem e proficiência comprovada em inglês.'
                  : 'Software engineering degree, AWS cloud certifications, and verified English fluency.'}
              </p>
            </div>

            <div className="editorial-list">
              <div className="cred-row">
                <div>
                  <h3 className="cred-main-title">
                    {data.credentialsSection.education.degree}
                  </h3>
                  <p className="cred-issuer">
                    {data.credentialsSection.education.institution}
                  </p>
                </div>
                <span className="cred-meta mono">
                  {data.credentialsSection.education.period}
                </span>
              </div>

              {data.credentialsSection.certifications.map((cert) => (
                <div key={cert.name} className="cred-row">
                  <div>
                    <h3 className="cred-main-title">{cert.name}</h3>
                    <p className="cred-issuer">
                      {cert.issuer} · {cert.badge}
                    </p>
                  </div>
                  <span className="cred-meta mono">{cert.period}</span>
                </div>
              ))}
            </div>
          </div>
        </section>
      </main>

      {/* Inset Dark Editorial Footer */}
      <footer id="contact" className="footer-wrap">
        <div className="container">
          <div className="footer-panel">
            <h2 className="footer-cta">
              {isPt
                ? 'Para vagas de Backend, Fintech ou Sistemas Distribuídos, vamos conversar.'
                : 'For Backend, Fintech, or Distributed Systems roles, get in touch.'}
            </h2>

            <div className="footer-email-row">
              <button
                type="button"
                className="copy-email-btn mono"
                onClick={handleCopyEmail}
              >
                {copiedEmail ? <Check size={15} /> : <Copy size={15} />}
                <span>
                  {copiedEmail
                    ? data.contactSection.copied
                    : CONTACT.email}
                </span>
              </button>

              <a href={data.nav.cvPath} download className="footer-cv-btn mono">
                <span>{isPt ? 'Baixar CV (PDF)' : 'Download CV (PDF)'}</span>
                <ArrowUpRight size={15} />
              </a>
            </div>

            <hr className="footer-rule" />

            <div className="footer-grid">
              <div>
                <p className="footer-col-label mono">
                  {isPt ? 'LOCALIZAÇÃO' : 'LOCATION'}
                </p>
                <p style={{ fontSize: '0.9rem', color: '#e4e4e7' }}>
                  São Paulo, Brazil (UTC-3)
                </p>
                <p style={{ fontSize: '0.84rem', color: '#9e9ea6', marginTop: '4px' }}>
                  {isPt
                    ? 'Remoto (Global / Brasil) & Híbrido SP'
                    : 'Remote (Global / Brazil) & Hybrid SP'}
                </p>
              </div>

              <div>
                <p className="footer-col-label mono">
                  {isPt ? 'SEÇÕES' : 'PAGES'}
                </p>
                <div className="footer-links">
                  <a href="#cases">{data.nav.cases}</a>
                  <a href="#skills">{data.nav.skills}</a>
                  <a href="#experience">{data.nav.experience}</a>
                  <a href="#credentials">{data.nav.credentials}</a>
                </div>
              </div>

              <div>
                <p className="footer-col-label mono">
                  {isPt ? 'LINKS' : 'FIND ME'}
                </p>
                <div className="footer-links">
                  <a href={CONTACT.linkedin} target="_blank" rel="noreferrer">
                    LinkedIn ↗
                  </a>
                  <a href={CONTACT.github} target="_blank" rel="noreferrer">
                    GitHub ↗
                  </a>
                  <a href={`mailto:${CONTACT.email}`}>Email ↗</a>
                </div>
              </div>
            </div>

            <div className="footer-bottom mono">
              <span>
                © {new Date().getFullYear()} • {CONTACT.fullName} • Software Engineer
              </span>
              <a href="#top" className="back-to-top">
                <span>{isPt ? 'VOLTAR AO TOPO' : 'BACK TO TOP'}</span>
                <ArrowUp size={13} />
              </a>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
