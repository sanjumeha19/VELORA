'use client';

import React, { useEffect, useMemo, useRef, useState } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import {
  LayoutDashboard,
  FileText,
  Target,
  FilePenLine,
  Layers,
  Briefcase,
  Mic,
  Folder,
  Settings,
  LogOut,
  Plus,
  Trash2,
  ChevronRight,
  ChevronLeft,
  Save,
  Download,
  Sparkles,
  Eye,
  X,
  Check,
  Moon,
  Sun,
  Upload,
  FileUp,
  ShieldCheck,
  CircleHelp,
  RotateCcw,
  Pencil,
  RefreshCw,
  Lightbulb,
  MoreVertical,
  FileJson,
  Globe,
  Code2,
  WandSparkles,
  ArrowRight,
  CheckCircle2,
  AlertCircle,
  Info,
  Link2,
  User,
  MapPin,
  Mail,
  Phone,
  BriefcaseBusiness,
  GraduationCap,
  Award,
  Image as ImageIcon,
} from 'lucide-react';
import { useVeloraTheme } from '@/component/velora-theme-provider';
import { getCareerRecommendationContext } from '@/data/career-taxonomy';
import { jsPDF } from 'jspdf';

type StoredProfile = {
  name?: string;
  email?: string;
  phone?: string;
  location?: string;
  linkedin?: string;
  github?: string;
  portfolio?: string;
  status?: string;
  experience?: string;
  education?: string;
  stream?: string;
  specialization?: string;
  careerInterest?: string;
  skills?: string[];
  certifications?: string;
  projects?: string;
};

type EducationItem = {
  id: number;
  degree: string;
  institution: string;
  year: string;
  score: string;
};

type ExperienceItem = {
  id: number;
  role: string;
  company: string;
  duration: string;
  points: string[];
};

type ProjectItem = {
  id: number;
  name: string;
  tech: string;
  description: string;
  points: string[];
  impact: string;
};

type CertificationItem = {
  id: number;
  name: string;
  issuer: string;
  date: string;
};

type ResumeTemplateId =
  | 'ats-classic'
  | 'ats-modern'
  | 'ats-executive'
  | 'ats-academic'
  | 'photo';

type ResumeTemplateOption = {
  id: ResumeTemplateId;
  label: string;
  description: string;
  badge: 'ATS Resume' | 'Photo Resume';
};

type ResumeDraft = {
  fullName: string;
  email: string;
  phone: string;
  location: string;
  linkedin: string;
  github: string;
  portfolio: string;
  title: string;
  /** Profile status drives ATS section order; title remains optional. */
  candidateStatus?: string;
  summary: string;
  education: EducationItem[];
  experience: ExperienceItem[];
  projects: ProjectItem[];
  skills: string[];
  /** User-customizable display labels for AI-generated skill groups. */
  skillGroupLabels?: Record<string, string>;
  certifications: CertificationItem[];
  achievements: string[];
  templateId: ResumeTemplateId;
  photoDataUrl: string;
};

type SavedVersionAIResult = {
  targetRole?: string;
  technicalSkills: string[];
  professionalSkills: string[];
  recommendedTools: string[];
  missedResumeKeywords: { Personal: string[]; Summary: string[]; Education: string[]; Experience: string[]; Projects: string[]; Skills: string[]; Certifications: string[]; Additional: string[] };
  summarySuggestion?: string;
};

type ResumeVersion = {
  id: string;
  name: string;
  target: string;
  updatedAt: string;
  status?: 'saved' | 'draft';
  resume: ResumeDraft;
  aiResult?: SavedVersionAIResult;
};

type RewriteState = {
  kind: string;
  source: string;
  improved: string;
  section: 'Summary' | 'Experience' | 'Projects';
  itemId?: number;
  pointIndex?: number;
};

const navItems = [
  { label: 'Dashboard', path: '/dashboard', icon: LayoutDashboard },
  { label: 'Resume Builder', path: '/resume-builder', icon: FileText },
  { label: 'ATS Checker', path: '/ats-checker', icon: Target },
  { label: 'Cover Letter Builder', path: '/cover-letter', icon: FilePenLine },
  { label: 'Skill Gap Analysis', path: '/skill-gap', icon: Layers },
  { label: 'Portfolio Builder', path: '/portfolio', icon: Folder },
  { label: 'Interview Prep', path: '/interview-prep', icon: Mic },
  { label: 'My Documents', path: '/documents', icon: Folder },
  { label: 'Settings', path: '/settings', icon: Settings },
];

const sections = ['Personal', 'Summary', 'Education', 'Experience', 'Projects', 'Skills', 'Certifications', 'Additional'];

const RESUME_TEMPLATE_OPTIONS: ResumeTemplateOption[] = [
  {
    id: 'ats-classic',
    label: 'ATS Classic',
    description: 'Traditional • Clean • ATS-friendly',
    badge: 'ATS Resume',
  },
  {
    id: 'ats-modern',
    label: 'ATS Modern',
    description: 'Contemporary • Structured • ATS-friendly',
    badge: 'ATS Resume',
  },
  {
    id: 'ats-executive',
    label: 'ATS Executive',
    description: 'Polished • Professional • Experience-focused',
    badge: 'ATS Resume',
  },
  {
    id: 'ats-academic',
    label: 'ATS Academic / Fresher',
    description: 'Education • Projects • Entry-level',
    badge: 'ATS Resume',
  },
  {
    id: 'photo',
    label: 'Photo Resume',
    description: 'Visual • Professional • Photo included',
    badge: 'Photo Resume',
  },
];

const isFresherStatus = (status?: string) =>
  status === 'Student' || status === 'Fresher';

const getResumeTemplateOptions = (status?: string): ResumeTemplateOption[] => {
  if (isFresherStatus(status)) {
    return RESUME_TEMPLATE_OPTIONS.filter(
      option =>
        option.id === 'ats-classic' ||
        option.id === 'ats-modern' ||
        option.id === 'ats-academic' ||
        option.id === 'photo',
    );
  }

  if (
    status === '1–3 years' ||
    status === '3–5 years' ||
    status === '5+ years'
  ) {
    return RESUME_TEMPLATE_OPTIONS.filter(
      option =>
        option.id === 'ats-classic' ||
        option.id === 'ats-modern' ||
        option.id === 'ats-executive' ||
        option.id === 'photo',
    );
  }

  return RESUME_TEMPLATE_OPTIONS;
};

const getDefaultResumeTemplate = (status?: string): ResumeTemplateId =>
  isFresherStatus(status) ? 'ats-academic' : 'ats-classic';

const isExperiencedStatus = (status?: string) =>
  status === '1–3 years' || status === '3–5 years' || status === '5+ years';

const isFresherResumeOrder = (status?: string) => !isExperiencedStatus(status);

const getTemplateOption = (id: ResumeTemplateId) =>
  RESUME_TEMPLATE_OPTIONS.find(option => option.id === id) ?? RESUME_TEMPLATE_OPTIONS[0];

const defaultResume: ResumeDraft = {
  fullName: '',
  email: '',
  phone: '',
  location: '',
  linkedin: '',
  github: '',
  portfolio: '',
  title: '',
  candidateStatus: '',
  summary: '',
  education: [],
  experience: [],
  projects: [],
  skills: [],
  skillGroupLabels: {},
  certifications: [],
  achievements: [],
  templateId: 'ats-academic',
  photoDataUrl: '',
};

const newEducation = (): EducationItem => ({ id: Date.now() + Math.random(), degree: '', institution: '', year: '', score: '' });

const normalizeEducationItems = (items: EducationItem[]): EducationItem[] => {
  const result: EducationItem[] = [];
  const seen = new Set<string>();
  for (const raw of items) {
    const degree = (raw.degree || '').trim();
    const institution = (raw.institution || '').trim();
    const year = (raw.year || '').trim();
    const score = (raw.score || '').trim();
    if (!degree && !institution && !year && !score) continue;
    const normalizedDegree = /^schooling$/i.test(degree) ? 'Higher Secondary Education' : degree;
    // Generic duplicate records such as a second 'Degree' row often repeat the real qualification.
    const generic = /^(degree|education)$/i.test(normalizedDegree);
    const key = [normalizedDegree, institution, year, score].map(v => v.toLowerCase().replace(/\s+/g, ' ').trim()).join('|');
    if (seen.has(key)) continue;
    seen.add(key);
    result.push({ ...raw, degree: generic ? (institution ? 'Higher Education' : '') : normalizedDegree, institution, year, score });
  }
  // Drop a generic qualification row when its date/score duplicates a named degree record.
  return result.filter((item, index, all) => {
    const generic = !item.degree.trim() || /^(higher education)$/i.test(item.degree);
    if (!generic) return true;
    // Empty/generic rows are commonly AI-generated duplicates of a named qualification.
    return !all.some(other => other !== item && other.degree.trim() && !/^(higher education|degree|education)$/i.test(other.degree) && ((item.year && other.year === item.year) || (item.score && other.score === item.score)));
  });
};
const newExperience = (): ExperienceItem => ({ id: Date.now() + Math.random(), role: '', company: '', duration: '', points: [''] });
const newProject = (): ProjectItem => ({ id: Date.now() + Math.random(), name: '', tech: '', description: '', points: [''], impact: '' });

const normalizeProjectItems = (items: unknown): ProjectItem[] => {
  if (!Array.isArray(items)) return [];

  return items
    .filter(item => item && typeof item === 'object')
    .map((item: unknown): ProjectItem => {
      const row = item as Record<string, unknown>;
      const description = typeof row.description === 'string' ? row.description.trim() : '';
      const legacyPoints = toBulletItems(description);
      const importedPoints = Array.isArray(row.points)
        ? row.points.filter((point): point is string => typeof point === 'string' && point.trim().length > 0).map(point => point.trim())
        : [];

      return {
        id: typeof row.id === 'number' ? row.id : Date.now() + Math.floor(Math.random() * 100000),
        name: typeof row.name === 'string' ? row.name.trim() : '',
        tech: typeof row.tech === 'string' ? row.tech.trim() : '',
        description,
        points: importedPoints.length ? importedPoints : (legacyPoints.length ? legacyPoints : ['']),
        impact: typeof row.impact === 'string' ? row.impact.trim() : '',
      };
    })
    .filter(item => item.name || item.tech || item.description || item.points.some(Boolean) || item.impact);
};
const newCertification = (): CertificationItem => ({ id: Date.now() + Math.random(), name: '', issuer: '', date: '' });

const certificationHasContent = (item: CertificationItem) =>
  Boolean(item.name.trim() || item.issuer.trim() || item.date.trim());

const certificationLabel = (item: CertificationItem) =>
  [item.name, item.issuer].filter(Boolean).join(' — ');

const normalize = (value: string) => value.toLowerCase().replace(/\s+/g, ' ').trim();

const hasSkill = (skills: string[], target: string) => {
  const t = normalize(target);
  return skills.some(skill => {
    const s = normalize(skill);
    return s === t || s.includes(t) || t.includes(s);
  });
};

const formatStamp = () =>
  new Date().toLocaleString([], { month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' });

const makeId = () => `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;

const toBulletItems = (value: string) =>
  value
    .split(/\r?\n/)
    .flatMap(line => line.split(/(?<=[.!?])\s+/))
    .map(item => item.replace(/^\s*(?:[-•*]|\d+[.)])\s*/, '').trim())
    .filter(item => item.length > 0);

const escapeXml = (value: string) =>
  value.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&apos;');


type SkillGroup = { label: string; items: string[] };

const SKILL_GROUP_ORDER = [
  'Programming Languages',
  'Frontend Development',
  'Backend & APIs',
  'Databases',
  'UI/UX & Design',
  'AI / Data',
  'Cloud / DevOps',
  'Developer Tools',
  'Professional Skills',
  'Other Skills',
] as const;

const skillGroupRules: Array<{ label: typeof SKILL_GROUP_ORDER[number]; pattern: RegExp }> = [
  { label: 'Programming Languages', pattern: /^(java|python|c\+\+|c#|c|kotlin|swift|go|golang|rust|php|ruby|scala|dart)$/i },
  { label: 'Frontend Development', pattern: /(html5?|css3?|javascript|typescript|react(?:\\.js)?|next(?:\\.js)?|vue(?:\\.js)?|angular|svelte|tailwind|bootstrap|redux|frontend|responsive design|web development)/i },
  { label: 'Backend & APIs', pattern: /(node(?:\\.js)?|express(?:\\.js)?|spring(?: boot)?|django|flask|\\.net|nestjs|fastapi|rest(?:ful)? api|graphql|api integration|backend|server-side)/i },
  { label: 'Databases', pattern: /(mysql|postgres(?:ql)?|mongodb|mongo|redis|sqlite|oracle|mariadb|firebase|supabase|database|sql|nosql)/i },
  { label: 'UI/UX & Design', pattern: /(figma|adobe xd|sketch|framer|wireframing|prototyping|prototype|ux|ui design|user research|user flow|design system|usability|interaction design|wix|wordpress)/i },
  { label: 'AI / Data', pattern: /(gemini|openai|machine learning|deep learning|\brag\b|prompt engineering|agentic|generative ai|power bi|tableau|data analysis|analytics|nlp|computer vision)/i },
  { label: 'Cloud / DevOps', pattern: /(aws|azure|gcp|google cloud|docker|kubernetes|ci\/cd|vercel|netlify|cloud|linux|deployment|devops)/i },
  { label: 'Developer Tools', pattern: /(git|github|gitlab|bitbucket|postman|cursor|vs code|visual studio|jira|notion|npm|yarn|pnpm|webpack|vite)/i },
  { label: 'Professional Skills', pattern: /(communication|teamwork|leadership|collaboration|adaptability|problem[\s-]*solving|presentation|documentation|stakeholder|ownership|time[\s-]*management|self[\s-]*directed[\s-]*learning|independent[\s-]*learning|continuous[\s-]*learning|critical[\s-]*thinking|interpersonal skills|initiative|organization|organisational skills|organizational skills)/i },
];

const getSkillCategory = (skill: string) => {
  const value = skill.trim();
  if (!value) return 'Other Skills';
  return skillGroupRules.find(rule => rule.pattern.test(value))?.label ?? 'Other Skills';
};

const getSkillGroups = (skills: string[], customLabels: Record<string, string> = {}): SkillGroup[] => {
  const map = new Map<string, string[]>();
  for (const skill of skills.filter(Boolean).map(item => item.trim()).filter(Boolean)) {
    const label = getSkillCategory(skill);
    const bucket = map.get(label) ?? [];
    if (!bucket.some(item => normalize(item) === normalize(skill))) bucket.push(skill);
    map.set(label, bucket);
  }
  return SKILL_GROUP_ORDER
    .filter(label => (map.get(label)?.length ?? 0) > 0)
    .map(label => ({ label: customLabels[label]?.trim() || label, items: map.get(label) ?? [] }));
};

const resumeToText = (resume: ResumeDraft) => {
  const lines: string[] = [];
  lines.push(resume.fullName || 'Your Name');
  if (resume.title.trim()) lines.push(resume.title.trim());
  const contactLine = [
    resume.email,
    resume.phone,
    resume.location,
    resume.linkedin,
    resume.github,
    resume.portfolio,
  ].filter(Boolean).join(' | ');
  if (contactLine) lines.push(contactLine);
  lines.push('');

  const addSummary = () => {
    if (resume.summary.trim()) lines.push('PROFESSIONAL SUMMARY', resume.summary.trim(), '');
  };
  const addSkills = () => {
    const groups = getSkillGroups(resume.skills, resume.skillGroupLabels);
    if (!groups.length) return;
    lines.push('SKILLS');
    groups.forEach(group => lines.push(`${group.label}: ${group.items.join(', ')}`));
    lines.push('');
  };
  const addEducation = () => {
    if (!resume.education.length) return;
    lines.push('EDUCATION');
    resume.education.forEach(item => {
      const primary = item.degree || item.institution;
      const secondary = item.degree && item.institution ? item.institution : '';
      lines.push([primary, secondary, item.year, item.score].filter(Boolean).join(' — '));
    });
    lines.push('');
  };
  const addProjects = () => {
    if (!resume.projects.length) return;
    lines.push('PROJECTS');
    resume.projects.forEach(item => {
      lines.push(`${item.name}${item.tech ? ` — ${item.tech}` : ''}`);
      const projectPoints = item.points?.filter(Boolean).length ? item.points.filter(Boolean) : toBulletItems(item.description);
      projectPoints.forEach(point => lines.push(`• ${point}`));
      toBulletItems(item.impact).forEach(point => lines.push(`• Impact: ${point}`));
    });
    lines.push('');
  };
  const addExperience = () => {
    if (!resume.experience.length) return;
    lines.push('EXPERIENCE');
    resume.experience.forEach(item => {
      lines.push(`${item.role} — ${item.company} — ${item.duration}`);
      item.points.filter(Boolean).forEach(point => lines.push(`• ${point}`));
    });
    lines.push('');
  };
  const addCertifications = () => {
    const items = resume.certifications.filter(certificationHasContent);
    if (items.length) {
      lines.push('CERTIFICATIONS');
      items.forEach(item => {
        const label = certificationLabel(item);
        const line = [label, item.date].filter(Boolean).join(' — ');
        lines.push(`• ${line}`);
      });
      lines.push('');
    }
  };
  const addAdditional = () => {
    const items = resume.achievements.filter(Boolean);
    if (items.length) lines.push('ACHIEVEMENTS & ADDITIONAL', ...items.map(item => `• ${item}`));
  };

  if (isFresherResumeOrder(resume.candidateStatus)) {
    addSummary();
    addEducation();
    addSkills();
    addProjects();
    addExperience();
  } else {
    addSummary();
    addSkills();
    addExperience();
    addProjects();
    addEducation();
  }

  addCertifications();
  addAdditional();
  return lines.join('\n').replace(/\n{3,}/g, '\n\n').trim();
};

const resumeToMarkdown = (resume: ResumeDraft) => {
  const out = [`# ${resume.fullName || 'Your Name'}`];
  if (resume.title.trim()) out.push(`**${resume.title.trim()}**`);
  const contact = [resume.email, resume.phone, resume.location, resume.linkedin, resume.github, resume.portfolio].filter(Boolean).join(' · ');
  if (contact) out.push('', contact);
  out.push('');

  const addSummary = () => {
    if (resume.summary.trim()) out.push('## Professional Summary', '', resume.summary.trim(), '');
  };
  const addSkills = () => {
    const groups = getSkillGroups(resume.skills, resume.skillGroupLabels);
    if (!groups.length) return;
    out.push('## Skills', '');
    groups.forEach(group => out.push(`- **${group.label}:** ${group.items.join(', ')}`));
    out.push('');
  };
  const addEducation = () => {
    if (!resume.education.length) return;
    out.push('## Education', '');
    resume.education.forEach(item => {
      const primary = item.degree || item.institution;
      const secondary = item.degree && item.institution ? ` — ${item.institution}` : '';
      out.push(`- **${primary}**${secondary}${item.year ? ` — ${item.year}` : ''}${item.score ? ` — ${item.score}` : ''}`);
    });
    out.push('');
  };
  const addProjects = () => {
    if (!resume.projects.length) return;
    out.push('## Projects', '');
    resume.projects.forEach(item => {
      out.push(`### ${item.name || 'Project'}`);
      if (item.tech) out.push(`**Tech:** ${item.tech}`);
      const projectPoints = item.points?.filter(Boolean).length ? item.points.filter(Boolean) : toBulletItems(item.description);
      projectPoints.forEach(point => out.push(`- ${point}`));
      toBulletItems(item.impact).forEach(point => out.push(`- **Impact:** ${point}`));
      out.push('');
    });
  };
  const addExperience = () => {
    if (!resume.experience.length) return;
    out.push('## Experience', '');
    resume.experience.forEach(item => {
      out.push(`### ${item.role || 'Role'} — ${item.company || 'Company'}`);
      if (item.duration) out.push(`_${item.duration}_`);
      item.points.filter(Boolean).forEach(point => out.push(`- ${point}`));
      out.push('');
    });
  };
  const addCertifications = () => {
    const items = resume.certifications.filter(certificationHasContent);
    if (items.length) {
      out.push('## Certifications', '');
      items.forEach(item => {
        out.push(`- ${[certificationLabel(item), item.date].filter(Boolean).join(' — ')}`);
      });
      out.push('');
    }
  };
  const addAdditional = () => {
    const items = resume.achievements.filter(Boolean);
    if (items.length) out.push('## Achievements & Additional', '', ...items.map(item => `- ${item}`));
  };

  if (isFresherResumeOrder(resume.candidateStatus)) {
    addSummary();
    addEducation();
    addSkills();
    addProjects();
    addExperience();
  } else {
    addSummary();
    addSkills();
    addExperience();
    addProjects();
    addEducation();
  }

  addCertifications();
  addAdditional();
  return out.join('\n').trim();
};

const resumeToHtml = (resume: ResumeDraft) => {
  const esc = escapeXml;
  const links = [resume.email, resume.phone, resume.location, resume.linkedin, resume.github, resume.portfolio].filter(Boolean).map(esc).join(' · ');
  const section = (title: string, body: string) => body ? `<section><h2>${title}</h2>${body}</section>` : '';
  const experience = resume.experience.map(item => `<article><div class="row"><strong>${esc(item.role || 'Role')}</strong><span>${esc(item.duration)}</span></div><div class="muted">${esc(item.company)}</div><ul>${item.points.filter(Boolean).map(point => `<li>${esc(point)}</li>`).join('')}</ul></article>`).join('');
  const projects = resume.projects.map(item => {
    const projectPoints = item.points?.filter(Boolean).length ? item.points.filter(Boolean) : toBulletItems(item.description);
    return `<article><div class="row"><strong>${esc(item.name || 'Project')}</strong><span>${esc(item.tech)}</span></div>${projectPoints.length ? `<ul>${projectPoints.map(point => `<li>${esc(point)}</li>`).join('')}</ul>` : ''}${toBulletItems(item.impact).length ? `<ul>${toBulletItems(item.impact).map(point => `<li><strong>Impact:</strong> ${esc(point)}</li>`).join('')}</ul>` : ''}</article>`;
  }).join('');
  const education = resume.education.map(item => {
    const primary = item.degree || item.institution || 'Education';
    const secondary = item.degree && item.institution ? `<div class="muted">${esc(item.institution)}</div>` : '';
    return `<article><div class="row"><strong>${esc(primary)}</strong><span>${esc(item.year)}</span></div>${secondary}${item.score ? `<div class="muted">${esc(item.score)}</div>` : ''}</article>`;
  }).join('');
  const skillGroups = getSkillGroups(resume.skills, resume.skillGroupLabels);
  const skills = skillGroups.map(group => `<div><strong>${esc(group.label)}:</strong> ${group.items.map(esc).join(', ')}</div>`).join('');
  const certifications = resume.certifications.filter(certificationHasContent).map(item => `<li><div class="row"><strong>${esc(certificationLabel(item))}</strong><span>${esc(item.date)}</span></div></li>`).join('');
  const additional = resume.achievements.filter(Boolean).map(item => `<li>${esc(item)}</li>`).join('');
  const subtitle = resume.title.trim() ? `<div class="subtitle">${esc(resume.title.trim())}</div>` : '';

  const sections = isFresherResumeOrder(resume.candidateStatus)
    ? [
        section('Professional Summary', resume.summary.trim() ? `<p>${esc(resume.summary.trim())}</p>` : ''),
        section('Education', education),
        section('Skills', skills),
        section('Projects', projects),
        section('Experience', experience),
      ]
    : [
        section('Professional Summary', resume.summary.trim() ? `<p>${esc(resume.summary.trim())}</p>` : ''),
        section('Skills', skills),
        section('Experience', experience),
        section('Projects', projects),
        section('Education', education),
      ];

  return `<!doctype html><html><head><meta charset="utf-8"><title>${esc(resume.fullName || 'Velora Resume')}</title><style>body{font-family:Arial,Helvetica,sans-serif;color:#1a1a1a;max-width:900px;margin:auto;padding:42px;line-height:1.55}h1{font-size:34px;color:#0A3323;margin:0}.subtitle{color:#105666;font-weight:700;margin-top:5px}.meta{color:#666;font-size:12px;margin-top:8px}h2{font-size:14px;letter-spacing:.12em;text-transform:uppercase;border-bottom:1px solid #d6ddd6;padding-bottom:6px;color:#0A3323;margin-top:24px}.muted{color:#666;font-size:12px}.row{display:flex;justify-content:space-between;gap:20px}article{margin:14px 0}li{margin:4px 0}</style></head><body><h1>${esc(resume.fullName || 'Your Name')}</h1>${subtitle}<div class="meta">${links}</div>${sections.join('')}${section('Certifications', certifications ? `<ul>${certifications}</ul>` : '')}${section('Achievements & Additional', additional ? `<ul>${additional}</ul>` : '')}</body></html>`;
};

const downloadBlob = (blob: Blob, filename: string) => {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1200);
};

const createPdfBlob = (resume: ResumeDraft) => {
  const pdf = new jsPDF({
    orientation: 'portrait',
    unit: 'pt',
    format: 'a4',
    compress: true,
  });

  const templateId = resume.templateId || 'ats-classic';
  const isAcademic = templateId === 'ats-academic';
  const isExecutive = templateId === 'ats-executive';
  const isModern = templateId === 'ats-modern';
  const isPhoto = templateId === 'photo';

  // ATS templates use a restrained, text-first font system. jsPDF's built-in
  // Helvetica is used so the exported PDF contains no decorative font dependency.
  const accent: [number, number, number] = [10, 51, 35];
  const body: [number, number, number] = [37, 37, 37];
  const muted: [number, number, number] = [86, 86, 86];
  const line: [number, number, number] = [191, 201, 195];

  const pageWidth = pdf.internal.pageSize.getWidth();
  const pageHeight = pdf.internal.pageSize.getHeight();
  const margin = isExecutive ? 48 : 42;
  const contentWidth = pageWidth - margin * 2;
  let y = margin;

  const ensureSpace = (needed: number) => {
    if (y + needed > pageHeight - margin) {
      pdf.addPage();
      y = margin;
      return true;
    }
    return false;
  };

  const addWrapped = (
    text: string,
    options: {
      size?: number;
      style?: 'normal' | 'bold';
      color?: [number, number, number];
      lineHeight?: number;
      gapAfter?: number;
      indent?: number;
      width?: number;
    } = {},
  ) => {
    const value = text.trim();
    if (!value) return;

    const size = options.size ?? (isExecutive ? 9 : 9.2);
    const style = options.style ?? 'normal';
    const color = options.color ?? body;
    const lineHeight = options.lineHeight ?? size * 1.45;
    const gapAfter = options.gapAfter ?? 4;
    const indent = options.indent ?? 0;
    const width = options.width ?? contentWidth - indent;

    pdf.setFont('helvetica', style);
    pdf.setFontSize(size);
    pdf.setTextColor(...color);

    const lines = pdf.splitTextToSize(value, width);
    ensureSpace(lines.length * lineHeight + gapAfter);
    pdf.text(lines, margin + indent, y);
    y += lines.length * lineHeight + gapAfter;
  };

  const addSectionHeading = (title: string) => {
    ensureSpace(34);

    if (isModern) {
      pdf.setFont('helvetica', 'bold');
      pdf.setFontSize(9.2);
      pdf.setTextColor(...accent);
      pdf.text(title.toUpperCase(), margin, y);
      y += 5;
      pdf.setDrawColor(...accent);
      pdf.setLineWidth(1.15);
      pdf.line(margin, y, pageWidth - margin, y);
      y += 13;
      return;
    }

    if (isExecutive) {
      y += 5;
      pdf.setFont('helvetica', 'bold');
      pdf.setFontSize(10);
      pdf.setTextColor(...accent);
      pdf.text(title.toUpperCase(), margin, y);
      y += 5;
      pdf.setDrawColor(...line);
      pdf.setLineWidth(0.55);
      pdf.line(margin, y, pageWidth - margin, y);
      y += 12;
      return;
    }

    pdf.setFont('helvetica', 'bold');
    pdf.setFontSize(isAcademic ? 10 : 10.5);
    pdf.setTextColor(...accent);
    pdf.text(title.toUpperCase(), margin, y);
    y += 5;
    pdf.setDrawColor(...line);
    pdf.setLineWidth(0.65);
    pdf.line(margin, y, pageWidth - margin, y);
    y += 13;
  };

  // Header
  const headerRightWidth = isPhoto && resume.photoDataUrl ? 88 : 0;
  const headerTextWidth = contentWidth - headerRightWidth - (headerRightWidth ? 12 : 0);

  if (isPhoto && resume.photoDataUrl) {
    try {
      pdf.addImage(resume.photoDataUrl, 'JPEG', pageWidth - margin - 72, y - 2, 72, 72, undefined, 'FAST');
    } catch {
      try {
        pdf.addImage(resume.photoDataUrl, 'PNG', pageWidth - margin - 72, y - 2, 72, 72, undefined, 'FAST');
      } catch {
        // Keep the photo resume usable even if an unusual image encoding cannot be embedded.
      }
    }
  }

  pdf.setFont('helvetica', 'bold');
  pdf.setFontSize(isExecutive ? 22 : 23);
  pdf.setTextColor(...accent);

  const nameLines = pdf.splitTextToSize(
    (resume.fullName || 'Your Name').toUpperCase(),
    headerTextWidth,
  );
  pdf.text(nameLines, margin, y);
  y += nameLines.length * (isExecutive ? 25 : 27) + 2;

  if (resume.title.trim()) {
    pdf.setFont('helvetica', 'bold');
    pdf.setFontSize(10.5);
    pdf.setTextColor(...accent);
    const titleLines = pdf.splitTextToSize(resume.title.trim(), headerTextWidth);
    pdf.text(titleLines, margin, y);
    y += titleLines.length * 13 + 5;
  }

  const contactLine = [
    resume.email,
    resume.phone,
    resume.location,
    resume.linkedin,
    resume.github,
    resume.portfolio,
  ].filter(Boolean).join(' | ');

  if (contactLine) {
    pdf.setFont('helvetica', 'normal');
    pdf.setFontSize(8.5);
    pdf.setTextColor(...muted);
    const contactLines = pdf.splitTextToSize(contactLine, headerTextWidth);
    pdf.text(contactLines, margin, y);
    y += contactLines.length * 11.5 + 6;
  }

  if (isPhoto && resume.photoDataUrl) {
    y = Math.max(y, margin + 82);
  }

  pdf.setDrawColor(...accent);
  pdf.setLineWidth(isExecutive ? 1.2 : 1);
  pdf.line(margin, y, pageWidth - margin, y);
  y += isExecutive ? 18 : 15;

  const addSummary = () => {
    if (resume.summary.trim()) {
      addSectionHeading('Professional Summary');
      addWrapped(resume.summary, {
        size: isExecutive ? 9.2 : 9.1,
        lineHeight: 13,
        gapAfter: 5,
      });
    }
  };

  const addSkills = () => {
    const groups = getSkillGroups(resume.skills, resume.skillGroupLabels);
    if (groups.length) {
      addSectionHeading('Skills');
      groups.forEach(group => {
        addWrapped(`${group.label}: ${group.items.join(', ')}`, { size: 8.8, lineHeight: 12.3, gapAfter: 2 });
      });
      y += 2;
    }
  };

  const addExperience = () => {
    if (!resume.experience.length) return;

    addSectionHeading('Experience');
    resume.experience.forEach(item => {
      ensureSpace(48);

      pdf.setFont('helvetica', 'bold');
      pdf.setFontSize(9.6);
      pdf.setTextColor(...body);
      pdf.text(item.role || 'Role', margin, y);

      if (item.duration) {
        pdf.setFont('helvetica', 'normal');
        pdf.setFontSize(8);
        pdf.setTextColor(...muted);
        pdf.text(item.duration, pageWidth - margin, y, { align: 'right' });
      }

      y += 13;

      if (item.company) {
        addWrapped(item.company, {
          size: 8.8,
          color: muted,
          gapAfter: 3,
        });
      }

      item.points.filter(Boolean).forEach(point => {
        addWrapped(`- ${point}`, {
          size: 8.8,
          lineHeight: 12.4,
          gapAfter: 2,
          indent: 8,
        });
      });

      y += 4;
    });
  };

  const addProjects = () => {
    if (!resume.projects.length) return;

    addSectionHeading('Projects');
    resume.projects.forEach(item => {
      ensureSpace(44);

      const projectRightWidth = item.tech ? Math.min(contentWidth * 0.42, 190) : 0;
      const projectLeftWidth = contentWidth - (projectRightWidth ? projectRightWidth + 12 : 0);
      pdf.setFont('helvetica', 'bold');
      pdf.setFontSize(9.6);
      pdf.setTextColor(...body);
      const projectNameLines = pdf.splitTextToSize(item.name || 'Project', projectLeftWidth);
      pdf.text(projectNameLines, margin, y);

      let projectHeaderHeight = projectNameLines.length * 12;
      if (item.tech) {
        pdf.setFont('helvetica', 'normal');
        pdf.setFontSize(8);
        pdf.setTextColor(...muted);
        const techLines = pdf.splitTextToSize(item.tech, projectRightWidth);
        pdf.text(techLines, pageWidth - margin, y, { align: 'right' });
        projectHeaderHeight = Math.max(projectHeaderHeight, techLines.length * 10.5);
      }

      y += projectHeaderHeight + 2;

      const projectPoints = item.points?.filter(Boolean).length ? item.points.filter(Boolean) : toBulletItems(item.description);
      projectPoints.forEach(point => {
        addWrapped(`- ${point}`, {
          size: 8.8,
          lineHeight: 12.4,
          gapAfter: 2,
          indent: 8,
        });
      });

      toBulletItems(item.impact).forEach(point => {
        addWrapped(`- Impact: ${point}`, {
          size: 8.8,
          lineHeight: 12.4,
          gapAfter: 2,
          indent: 8,
        });
      });

      y += 4;
    });
  };

  const addEducation = () => {
    if (!resume.education.length) return;

    addSectionHeading('Education');
    resume.education.forEach(item => {
      ensureSpace(40);

      const educationRightWidth = 120;
      const educationLeftWidth = contentWidth - educationRightWidth - 12;
      pdf.setFont('helvetica', 'bold');
      pdf.setFontSize(9.2);
      pdf.setTextColor(...body);
      const degreeLines = pdf.splitTextToSize(item.degree || 'Degree', educationLeftWidth);
      pdf.text(degreeLines, margin, y);

      if (item.year) {
        pdf.setFont('helvetica', 'normal');
        pdf.setFontSize(8);
        pdf.setTextColor(...muted);
        pdf.text(item.year, pageWidth - margin, y, { align: 'right' });
      }

      y += Math.max(12, degreeLines.length * 11);

      addWrapped(
        [item.institution, item.score].filter(Boolean).join(' | '),
        {
          size: 8.6,
          color: muted,
          gapAfter: 3,
        },
      );
    });
  };

  const addCertifications = () => {
    const items = resume.certifications.filter(certificationHasContent);
    if (!items.length) return;

    addSectionHeading('Certifications');
    items.forEach(item => {
      ensureSpace(24);
      const label = certificationLabel(item);
      pdf.setFont('helvetica', 'bold');
      pdf.setFontSize(8.8);
      pdf.setTextColor(...body);
      pdf.text(label || 'Certification', margin, y);
      if (item.date) {
        pdf.setFont('helvetica', 'normal');
        pdf.setFontSize(8);
        pdf.setTextColor(...muted);
        pdf.text(item.date, pageWidth - margin, y, { align: 'right' });
      }
      y += 13;
    });
  };

  const addAdditional = () => {
    if (!resume.achievements.filter(Boolean).length) return;

    addSectionHeading('Achievements & Additional');
    resume.achievements.filter(Boolean).forEach(item => {
      addWrapped(`- ${item}`, {
        size: 8.8,
        lineHeight: 12.5,
        gapAfter: 2,
        indent: 8,
      });
    });
  };

  const sectionsByCandidate: Array<() => void> = isFresherResumeOrder(resume.candidateStatus)
    ? [addSummary, addEducation, addSkills, addProjects, addExperience]
    : [addSummary, addSkills, addExperience, addProjects, addEducation];

  const sectionsByTemplate: Array<() => void> = [
    ...sectionsByCandidate,
    addCertifications,
    addAdditional,
  ];

  sectionsByTemplate.forEach(renderSection => renderSection());

  return pdf.output('blob');
};

const createDocxBlob = (resume: ResumeDraft) => {
  const paragraphs = resumeToText(resume).split('\n').map(line => `<w:p><w:r><w:t xml:space="preserve">${escapeXml(line)}</w:t></w:r></w:p>`).join('');
  const documentXml = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main"><w:body>${paragraphs}<w:sectPr><w:pgSz w:w="12240" w:h="15840"/><w:pgMar w:top="720" w:right="720" w:bottom="720" w:left="720"/></w:sectPr></w:body></w:document>`;
  const files = [
    ['[Content_Types].xml', `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/></Types>`],
    ['_rels/.rels', `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="word/document.xml"/></Relationships>`],
    ['word/document.xml', documentXml],
  ] as const;

  const enc = new TextEncoder();
  const crcTable = new Uint32Array(256);
  for (let i = 0; i < 256; i += 1) {
    let c = i;
    for (let j = 0; j < 8; j += 1) c = (c & 1) ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    crcTable[i] = c >>> 0;
  }
  const crc32 = (bytes: Uint8Array) => {
    let c = 0xffffffff;
    for (const byte of bytes) c = crcTable[(c ^ byte) & 255] ^ (c >>> 8);
    return (c ^ 0xffffffff) >>> 0;
  };
  const u16 = (view: DataView, offset: number, value: number) => view.setUint16(offset, value, true);
  const u32 = (view: DataView, offset: number, value: number) => view.setUint32(offset, value >>> 0, true);

  const localParts: Uint8Array[] = [];
  const centralParts: Uint8Array[] = [];
  const entries: { name: Uint8Array; data: Uint8Array; crc: number; offset: number }[] = [];
  let offset = 0;

  for (const [name, content] of files) {
    const nameBytes = enc.encode(name);
    const data = enc.encode(content);
    const crc = crc32(data);
    const local = new Uint8Array(30 + nameBytes.length + data.length);
    const v = new DataView(local.buffer);
    u32(v, 0, 0x04034b50); u16(v, 4, 20); u16(v, 6, 0); u16(v, 8, 0); u16(v, 10, 0); u16(v, 12, 0);
    u32(v, 14, crc); u32(v, 18, data.length); u32(v, 22, data.length); u16(v, 26, nameBytes.length); u16(v, 28, 0);
    local.set(nameBytes, 30); local.set(data, 30 + nameBytes.length);
    localParts.push(local);
    entries.push({ name: nameBytes, data, crc, offset });
    offset += local.length;
  }

  const centralStart = offset;
  for (const entry of entries) {
    const central = new Uint8Array(46 + entry.name.length);
    const v = new DataView(central.buffer);
    u32(v, 0, 0x02014b50); u16(v, 4, 20); u16(v, 6, 20); u16(v, 8, 0); u16(v, 10, 0); u16(v, 12, 0); u16(v, 14, 0);
    u32(v, 16, entry.crc); u32(v, 20, entry.data.length); u32(v, 24, entry.data.length); u16(v, 28, entry.name.length); u16(v, 30, 0); u16(v, 32, 0); u16(v, 34, 0); u16(v, 36, 0);
    u32(v, 38, 0); u32(v, 42, entry.offset); central.set(entry.name, 46);
    centralParts.push(central); offset += central.length;
  }

  const end = new Uint8Array(22);
  const endView = new DataView(end.buffer);
  u32(endView, 0, 0x06054b50); u16(endView, 4, 0); u16(endView, 6, 0); u16(endView, 8, entries.length); u16(endView, 10, entries.length);
  u32(endView, 12, offset - centralStart); u32(endView, 16, centralStart); u16(endView, 20, 0);

  const total = localParts.reduce((n, part) => n + part.length, 0) + centralParts.reduce((n, part) => n + part.length, 0) + end.length;
  const all = new Uint8Array(total);
  let cursor = 0;
  [...localParts, ...centralParts, end].forEach(part => { all.set(part, cursor); cursor += part.length; });
  return new Blob([all.buffer as ArrayBuffer], { type: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document' });
};

const parseATSImprovedResume = (text: string, base: ResumeDraft): ResumeDraft => {
  const lines = text.replace(/\r/g, '').split('\n').map(line => line.trim()).filter(Boolean);
  const cleanLine = (line: string) => line
    .replace(/^#{1,6}\s*/, '')
    .replace(/^\*\*(.*?)\*\*$/, '$1')
    .replace(/\s+/g, ' ')
    .trim();
  const aliases: Record<string, string> = {
    summary: 'summary', objective: 'summary', profile: 'summary', 'professional summary': 'summary', 'career objective': 'summary',
    education: 'education', academics: 'education', academic: 'education', 'educational qualifications': 'education',
    experience: 'experience', 'work experience': 'experience', employment: 'experience', internship: 'experience', internships: 'experience',
    projects: 'projects', 'academic projects': 'projects', 'personal projects': 'projects',
    skills: 'skills', 'technical skills': 'skills', 'core skills': 'skills', 'technical expertise': 'skills',
    certifications: 'certifications', certificates: 'certifications', courses: 'certifications',
    achievements: 'achievements', awards: 'achievements', 'leadership and activities': 'achievements', activities: 'achievements',
  };
  const sections: Record<string, string[]> = {};
  let current = 'header';
  sections.header = [];
  for (const raw of lines) {
    const line = cleanLine(raw);
    const heading = line.replace(/[:|]$/, '').toLowerCase();
    const section = aliases[heading];
    if (section) { current = section; sections[current] ||= []; continue; }
    sections[current] ||= [];
    sections[current].push(line);
  }
  const header = sections.header || [];
  const fullText = lines.join('\n');
  const email = fullText.match(/[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}/i)?.[0] || base.email;
  const phone = fullText.match(/(?:\+?\d[\d\s().-]{7,}\d)/)?.[0]?.trim() || base.phone;
  const urlFor = (kind: 'linkedin' | 'github' | 'portfolio') => {
    const match = fullText.match(new RegExp(`(?:https?:\\/\\/)?(?:www\\.)?${kind}\\.com\\/[^\\s|,]+`, 'i'));
    return match ? (/^https?:\/\//i.test(match[0]) ? match[0] : `https://${match[0]}`) : base[kind];
  };
  const contactLines = header.filter(line => /@|\+?\d[\d\s().-]{7,}\d|linkedin|github|portfolio|https?:\/\//i.test(line));
  const nameLine = header.find(line => !contactLines.includes(line) && !/^(resume|curriculum vitae|cv)$/i.test(line) && !/^(software|ui\/ux|frontend|full.?stack|student|fresher|developer)/i.test(line));
  const nameCandidate = nameLine?.split(/\s+[|•]\s+/)[0]?.trim() || nameLine;
  const locationCandidate = header.find(line => /\b(chennai|coimbatore|bangalore|bengaluru|hyderabad|india|tamil nadu)\b/i.test(line) && !contactLines.includes(line));
  const summaryLines = (sections.summary || []).filter(line => !/^(summary|objective)$/i.test(line));
  const stripBullet = (line: string) => line.replace(/^[-•*▪◦]\s*/, '').trim();
  const grouped = (key: string) => {
    const result: string[][] = [];
    for (const raw of sections[key] || []) {
      const line = stripBullet(raw);
      if (!line) continue;
      const isBullet = /^[•*▪◦-]\s*/.test(raw) || /^(responsibilities|description|technologies|tech stack)\s*:/i.test(line);
      if (isBullet && result.length) result[result.length - 1].push(line.replace(/^(responsibilities|description)\s*:\s*/i, ''));
      else result.push([line]);
    }
    return result;
  };
  const splitHeader = (line: string) => line.split(/\s+(?:\||•| at | @ |,\s+(?=[A-Z]))\s*/i).map(v => v.trim()).filter(Boolean);
  const parseExperience = (): ExperienceItem[] => grouped('experience').map((entry, index) => {
    const head = entry[0];
    const parts = splitHeader(head);
    const date = head.match(/\b(?:19|20)\d{2}\s*(?:[-–—]|to)\s*(?:present|current|(?:19|20)\d{2})\b/i)?.[0] || '';
    const role = (parts[0] || head).replace(/\s*\((?:19|20)\d{2}[^)]*\)\s*$/, '').trim();
    const company = parts.length > 1 ? parts[1].replace(date, '').trim() : '';
    return { id: Date.now() + index + Math.random(), role, company, duration: date, points: entry.slice(1).map(stripBullet).filter(Boolean).length ? entry.slice(1).map(stripBullet).filter(Boolean) : [''] };
  });
  const parseEducation = (): EducationItem[] => grouped('education').map((entry, index) => {
    const head = entry[0];
    const year = head.match(/\b(?:19|20)\d{2}(?:\s*[-–—]\s*(?:19|20)\d{2})?\b/)?.[0] || '';
    const score = head.match(/\b(?:CGPA|GPA|percentage|score)\s*[:=-]?\s*[\d.]+\s*%?/i)?.[0] || '';
    const parts = splitHeader(head.replace(year, '').replace(score, ''));
    return { id: Date.now() + index + Math.random(), degree: parts[0] || head, institution: parts[1] || '', year, score, };
  });
  const parseProjects = (): ProjectItem[] => grouped('projects').map((entry, index) => {
    const head = entry[0];
    const techMatch = head.match(/\(([^)]+)\)|\[([^\]]+)\]/);
    const name = head.replace(/\s*[([][^)\]]+[)\]]\s*$/, '').trim();
    const points = entry.slice(1).map(stripBullet).filter(Boolean);
    return { id: Date.now() + index + Math.random(), name, tech: techMatch?.[1] || techMatch?.[2] || '', description: points.join(' '), points: points.length ? points : [''], impact: '' };
  });
  const parseCerts = () => grouped('certifications').map((entry, index) => ({ id: Date.now() + index + Math.random(), name: entry[0], issuer: entry[1] || '', date: entry.find(line => /\b(?:19|20)\d{2}\b/.test(line)) || '' }));
  const skills = (sections.skills || []).flatMap(line => line.split(/[,;|•]/)).map(stripBullet).filter(Boolean);
  const achievements = (sections.achievements || []).map(stripBullet).filter(Boolean);
  const summary = summaryLines.join(' ').trim();
  return {
    ...base,
    fullName: nameCandidate || base.fullName,
    email,
    phone,
    location: locationCandidate || base.location,
    linkedin: urlFor('linkedin'),
    github: urlFor('github'),
    portfolio: urlFor('portfolio'),
    summary: summary || base.summary,
    education: parseEducation().length ? parseEducation() : base.education,
    experience: parseExperience().length ? parseExperience() : base.experience,
    projects: parseProjects().length ? parseProjects() : base.projects,
    skills: skills.length ? [...new Set(skills)] : base.skills,
    certifications: parseCerts().length ? parseCerts() : base.certifications,
    achievements: achievements.length ? achievements : base.achievements,
  };
};

export default function ResumeBuilderPage() {
  const router = useRouter();
  const pathname = usePathname();
  const { darkMode, toggleTheme } = useVeloraTheme();

  // Prevent older AI requests from overwriting newer results or cleared state.
  const aiRequestId = useRef(0);

  const [profile, setProfile] = useState<StoredProfile>({});
  const [resume, setResume] = useState<ResumeDraft>(defaultResume);
  const [versions, setVersions] = useState<ResumeVersion[]>([]);
  const [activeVersionId, setActiveVersionId] = useState('');
  const [activeSection, setActiveSection] = useState('Personal');
  const [autosaveLabel, setAutosaveLabel] = useState('Ready to build');
  const [saveMessage, setSaveMessage] = useState('');
  const [showPreview, setShowPreview] = useState(false);
  const [previewSection, setPreviewSection] = useState<string | null>(null);
  const [showTemplateChooser, setShowTemplateChooser] = useState(false);
  const [showImport, setShowImport] = useState(false);
  const [importMode, setImportMode] = useState<'choose' | 'ats' | 'picture' | 'picture-next'>('choose');
  const [selectedPicture, setSelectedPicture] = useState<File | null>(null);
  const [selectedPicturePreview, setSelectedPicturePreview] = useState('');
  const [showExport, setShowExport] = useState(false);
  const [showVersions, setShowVersions] = useState(false);
  const [showNewVersion, setShowNewVersion] = useState(false);
  const [showNewVersionSaveChoice, setShowNewVersionSaveChoice] = useState(false);
  const [showWhy, setShowWhy] = useState(false);
  const [showClearConfirm, setShowClearConfirm] = useState(false);
  const [versionPendingDelete, setVersionPendingDelete] = useState<ResumeVersion | null>(null);
  const [editingSkillGroup, setEditingSkillGroup] = useState<string | null>(null);
  const [skillGroupLabelDraft, setSkillGroupLabelDraft] = useState('');
  const [rewrite, setRewrite] = useState<RewriteState | null>(null);
  const [importStatus, setImportStatus] = useState<'idle' | 'analyzing' | 'ready'>('idle');
  const [importReport, setImportReport] = useState<string[]>([]);
  const [importFileName, setImportFileName] = useState('');
  const [importSourceText, setImportSourceText] = useState('');
  const [previousImportedResume, setPreviousImportedResume] = useState<{ fileName: string; resume: ResumeDraft; report: string[]; sourceText: string } | null>(null);
  const [newVersionName, setNewVersionName] = useState('');
  const [newVersionTarget, setNewVersionTarget] = useState('');

  type MissedResumeKeywords = {
    Personal: string[];
    Summary: string[];
    Education: string[];
    Experience: string[];
    Projects: string[];
    Skills: string[];
    Certifications: string[];
    Additional: string[];
  };

  type CareerAiResult = SavedVersionAIResult;

  const [aiResult, setAiResult] = useState<CareerAiResult | null>(null);
  const [aiLoading, setAiLoading] = useState(false);
  const [aiError, setAiError] = useState('');

  const activeVersion = versions.find(version => version.id === activeVersionId);
  const firstName = profile.name?.split(/\s+/)[0] || resume.fullName || 'there';
  const profileSpecialization = profile.specialization?.trim() || '';
  // An explicit saved version target wins. For a fresh, unversioned workspace,
  // use the role selected in the profile before falling back to a stale draft title.
  const currentTarget = activeVersion?.target?.trim()
    || (activeVersionId ? resume.title.trim() : '')
    || profileSpecialization
    || profile.careerInterest?.trim()
    || resume.title.trim()
    || '';
  const specialization = currentTarget || 'Professional';
  const profileSkills = Array.isArray(profile.skills) ? profile.skills.filter(Boolean) : [];

  // Centralized career intelligence: domain + specialization + profile skills.
  // The taxonomy provides grounded role-specific context instead of a small
  // hardcoded list inside this page.
  const careerContext = useMemo(() => getCareerRecommendationContext({
    stream: profile.stream,
    specialization: currentTarget,
    skills: profileSkills,
    status: profile.status,
    experience: profile.experience,
    education: profile.education,
  }), [
    profile.stream,
    profile.status,
    profile.experience,
    profile.education,
    currentTarget,
    profileSkills,
  ]);

  const roleData = careerContext;

  const sectionCompletion = useMemo(() => ({
    Personal: resume.fullName && resume.email && resume.title ? 100 : Math.round(([resume.fullName, resume.email, resume.title].filter(Boolean).length / 3) * 100),
    Summary: resume.summary ? Math.min(100, resume.summary.length >= 160 ? 100 : 75) : 0,
    Education: resume.education.length ? 100 : 0,
    Experience: resume.experience.length ? 100 : 0,
    Projects: resume.projects.length ? 100 : 0,
    Skills: resume.skills.filter(Boolean).length ? 100 : 0,
    Certifications: resume.certifications.some(certificationHasContent) ? 100 : 0,
    Additional: resume.achievements.filter(Boolean).length ? 100 : 0,
  } as Record<string, number>), [resume]);

  const completedSections = Object.values(sectionCompletion).filter(v => v === 100).length;
  const sectionProgress = Math.round((completedSections / sections.length) * 100);

  const health = useMemo(() => {
    const content = Math.round(
      (
        [
          resume.fullName && resume.email,
          resume.summary,
          resume.education.length,
          resume.experience.length || resume.projects.length,
          resume.skills.filter(Boolean).length,
        ].filter(Boolean).length / 5
      ) * 100
    );

    const clarity = Math.min(
      100,
      55 +
        (resume.summary.length >= 160 ? 15 : 0) +
        (resume.title ? 10 : 0) +
        (
          resume.experience.some(experience =>
            experience.points.some(point => point.length > 60)
          )
            ? 20
            : 0
        )
    );

    const impactPattern =
      new RegExp(
        '%|improv|reduc|increas|built|launched|saved|grew|users|performance|speed',
        'i'
      );

    const hasImpact =
      resume.experience.some(experience =>
        experience.points.some(point =>
          impactPattern.test(point || '')
        )
      ) ||
      resume.projects.some(project =>
        impactPattern.test(project.impact || '') ||
        (project.points || []).some(point => impactPattern.test(point || ''))
      );

    const impact = hasImpact
      ? 88
      : Math.min(
          74,
          44 +
            resume.experience.length * 8 +
            resume.projects.length * 7
        );

    const completeness = Math.round(
      (
        Object.values(sectionCompletion).filter(value => value === 100).length /
        sections.length
      ) * 100
    );

    return {
      overall: Math.round(
        (content + clarity + impact + completeness) / 4
      ),
      content,
      clarity,
      impact,
      completeness,
    };
  }, [resume, sectionCompletion]);

  const updateResume = <K extends keyof ResumeDraft>(key: K, value: ResumeDraft[K]) =>
    setResume(prev => ({ ...prev, [key]: value }));

  const templateOptions = getResumeTemplateOptions(profile.status);
  const selectedTemplate = getTemplateOption(resume.templateId);

  const selectTemplate = (templateId: ResumeTemplateId) => {
    const allowed = templateOptions.some(option => option.id === templateId);
    if (!allowed) return;

    setResume(prev => ({
      ...prev,
      templateId,
    }));
    window.localStorage.setItem('veloraResumeTemplate', templateId);
  };

  const handlePhotoUpload = (file: File) => {
    if (!file.type.startsWith('image/')) {
      setSaveMessage('Please choose an image file');
      window.setTimeout(() => setSaveMessage(''), 1800);
      return;
    }

    if (file.size > 8 * 1024 * 1024) {
      setSaveMessage('Photo must be under 8 MB');
      window.setTimeout(() => setSaveMessage(''), 1800);
      return;
    }

    const reader = new FileReader();

    reader.onload = () => {
      const source = typeof reader.result === 'string' ? reader.result : '';
      if (!source) return;

      const image = new Image();

      image.onload = () => {
        const maxSize = 600;
        const scale = Math.min(
          1,
          maxSize / Math.max(image.naturalWidth, image.naturalHeight)
        );

        const canvas = document.createElement('canvas');
        canvas.width = Math.max(1, Math.round(image.naturalWidth * scale));
        canvas.height = Math.max(1, Math.round(image.naturalHeight * scale));

        const context = canvas.getContext('2d');
        if (!context) {
          setSaveMessage('Could not process this photo');
          window.setTimeout(() => setSaveMessage(''), 1800);
          return;
        }

        context.drawImage(image, 0, 0, canvas.width, canvas.height);
        const compressed = canvas.toDataURL('image/jpeg', 0.82);

        setResume(prev => ({
          ...prev,
          templateId: 'photo',
          photoDataUrl: compressed,
        }));
        setSaveMessage('Photo added');
        window.localStorage.setItem('veloraResumeTemplate', 'photo');
        window.setTimeout(() => setSaveMessage(''), 1600);
      };

      image.onerror = () => {
        setSaveMessage('Could not read this photo');
        window.setTimeout(() => setSaveMessage(''), 1800);
      };

      image.src = source;
    };

    reader.readAsDataURL(file);
  };


  // The Picture option is a profile photo for a photo-style resume, not a photo
  // of a printed resume. Save the photo first, then ask whether to import content.
  const useSelectedPicture = async () => {
    if (!selectedPicture) return;
    if (!selectedPicture.type.startsWith('image/')) {
      setImportReport(['Please choose a JPG, PNG or WEBP image.']);
      return;
    }
    if (selectedPicture.size > 8 * 1024 * 1024) {
      setImportReport(['Photo must be under 8 MB.']);
      return;
    }

    try {
      const photoDataUrl = await new Promise<string>((resolve, reject) => {
        const reader = new FileReader();
        reader.onerror = () => reject(new Error('Could not read this photo.'));
        reader.onload = () => {
          const source = typeof reader.result === 'string' ? reader.result : '';
          if (!source) return reject(new Error('Could not read this photo.'));
          const image = new Image();
          image.onerror = () => reject(new Error('This image could not be opened. Try another photo.'));
          image.onload = () => {
            const maxSize = 600;
            const scale = Math.min(1, maxSize / Math.max(image.naturalWidth, image.naturalHeight));
            const canvas = document.createElement('canvas');
            canvas.width = Math.max(1, Math.round(image.naturalWidth * scale));
            canvas.height = Math.max(1, Math.round(image.naturalHeight * scale));
            const context = canvas.getContext('2d');
            if (!context) return reject(new Error('Could not process this photo.'));
            context.drawImage(image, 0, 0, canvas.width, canvas.height);
            resolve(canvas.toDataURL('image/jpeg', 0.84));
          };
          image.src = source;
        };
        reader.readAsDataURL(selectedPicture);
      });

      setResume(prev => ({ ...prev, templateId: 'photo', photoDataUrl }));
      window.localStorage.setItem('veloraResumeTemplate', 'photo');
      setImportReport(['Photo added to your resume.', 'Next, import your existing resume content or create a new resume from scratch.']);
      setImportStatus('ready');
      setImportMode('picture-next');
    } catch (error) {
      setImportReport([error instanceof Error ? error.message : 'Could not use this photo.']);
    }
  };

  const removePhoto = () => {
    setResume(prev => ({
      ...prev,
      photoDataUrl: '',
      templateId: 'ats-classic',
    }));
    window.localStorage.setItem('veloraResumeTemplate', 'ats-classic');
    setSaveMessage('Photo removed');
    window.setTimeout(() => setSaveMessage(''), 1600);
  };

  const analyzeWithAI = async () => {
    // Once a version has AI recommendations, subsequent Analyze clicks may refresh
    // only its summary. Its target and skill/keyword recommendations stay stable.
    if (activeVersionId && activeVersion?.aiResult) {
      void generateSummary();
      return;
    }
    const requestId = ++aiRequestId.current;
    setAiLoading(true);
    setAiError('');
    setAiResult(null);

    try {
      const target = activeVersion?.target?.trim() || resume.title?.trim() || currentTarget;
      const response = await fetch('/api/ai/career-recommendations', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ profile, resume, target }),
      });
      const data = await response.json();
      if (!response.ok || !data.success) {
        throw new Error(data.error || 'Unable to generate AI recommendations.');
      }
      if (requestId !== aiRequestId.current) return;

      const result = data.result ?? {};
      const currentSkills = [...profileSkills, ...resume.skills.filter(Boolean)];
      const filterKnown = (items: unknown) =>
        Array.isArray(items)
          ? items
              .filter((item): item is string => typeof item === 'string' && item.trim().length > 0)
              .filter(item => !hasSkill(currentSkills, item))
              .slice(0, 6)
          : [];
      const keywordSections: (keyof MissedResumeKeywords)[] = [
        'Personal', 'Summary', 'Education', 'Experience', 'Projects', 'Skills', 'Certifications', 'Additional',
      ];
      const missedResumeKeywords = keywordSections.reduce((acc, section) => {
        const source = result.missedResumeKeywords?.[section];
        acc[section] = Array.isArray(source)
          ? source
              .filter((item: unknown): item is string => typeof item === 'string' && item.trim().length > 0)
              .slice(0, 5)
          : [];
        return acc;
      }, {} as MissedResumeKeywords);

      const nextAiResult: SavedVersionAIResult = {
        targetRole: target,
        technicalSkills: filterKnown(result.technicalSkills),
        professionalSkills: filterKnown(result.professionalSkills),
        recommendedTools: Array.isArray(result.recommendedTools)
          ? result.recommendedTools
              .filter((item: unknown): item is string => typeof item === 'string' && item.trim().length > 0)
              .slice(0, 6)
          : [],
        missedResumeKeywords,
        summarySuggestion: typeof result.summarySuggestion === 'string' ? result.summarySuggestion.trim() : '',
      };
      setAiResult(nextAiResult);
      if (activeVersionId) {
        setVersions(previous => {
          const updated = previous.map(version => version.id === activeVersionId
            ? { ...version, target, aiResult: nextAiResult, updatedAt: formatStamp() }
            : version);
          window.localStorage.setItem('veloraResumeVersions', JSON.stringify(updated));
          window.localStorage.setItem('veloraResumeDocuments', JSON.stringify(updated));
          return updated;
        });
      }
    } catch (error) {
      if (requestId !== aiRequestId.current) return;
      console.error('Resume Builder AI error:', error);
      setAiError(error instanceof Error ? error.message : 'Unable to generate AI recommendations.');
    } finally {
      if (requestId === aiRequestId.current) setAiLoading(false);
    }
  };

  useEffect(() => {
    try {
      const savedProfile = window.localStorage.getItem('veloraProfile');
      const parsedProfile = savedProfile ? JSON.parse(savedProfile) as StoredProfile : {};
      // Clear means start a genuinely fresh working resume. Ignore the autosaved
      // draft from before Clear, while still allowing profile details to prefill.
      const startFresh = window.localStorage.getItem('veloraResumeStartFresh') === 'true';
      const savedVersions = window.localStorage.getItem('veloraResumeVersions');
      const savedActive = window.localStorage.getItem('veloraActiveResumeVersion');
      // Never restore the autosaved working draft automatically. A working draft may
      // contain stale/imported content from an earlier session. Resume content is loaded
      // only when the user explicitly selects a saved version or the reusable-import card.
      // Profile details may still prefill the personal fields below.
      const savedResume = null;
      const savedTemplate = null;
      // Reusable imports are scoped to the current profile email. Never show an
      // old unscoped browser-storage import to a new/different user.
      const importOwner = String(parsedProfile.email || '').trim().toLowerCase();
      const savedPreviousImportedResume = importOwner
        ? window.localStorage.getItem(`veloraPreviousImportedResume:${importOwner}`)
        : null;
      if (savedPreviousImportedResume) {
        try {
          const previous = JSON.parse(savedPreviousImportedResume) as { fileName: string; resume: ResumeDraft; report: string[]; sourceText: string };
          // Clean up a placeholder created by older builds from the working draft.
          // It was not a real imported file and must not appear as a reusable option.
          const isLegacyPlaceholder = previous?.fileName === 'Previously saved resume' &&
            Array.isArray(previous?.report) &&
            previous.report.includes('Previously saved resume content is available to reuse.');
          if (isLegacyPlaceholder) {
            window.localStorage.removeItem('veloraPreviousImportedResume');
          } else if (previous?.fileName && previous?.resume) {
            setPreviousImportedResume(previous);
          }
        } catch {
          window.localStorage.removeItem('veloraPreviousImportedResume');
        }
      }
      setProfile(parsedProfile);

      const profileEducation = parsedProfile.education?.trim();

      if (savedResume) {
        const parsed = JSON.parse(savedResume) as Partial<ResumeDraft>;
        // Only show a reusable previous-resume option when a resume was explicitly
        // imported and saved as veloraPreviousImportedResume. A regular working draft
        // must never be treated as a previous import for a new user.
        const validTemplates = getResumeTemplateOptions(parsedProfile.status);
        const savedTemplateCandidate =
          parsed.templateId || (savedTemplate as ResumeTemplateId | null);

        const savedTemplateId =
          savedTemplateCandidate &&
          validTemplates.some(option => option.id === savedTemplateCandidate)
            ? savedTemplateCandidate
            : null;

        const selectedTemplateId =
          savedTemplateId || getDefaultResumeTemplate(parsedProfile.status);

        const savedEducation =
          Array.isArray(parsed.education) && parsed.education.length
            ? parsed.education
            : profileEducation
              ? [{
                  id: Date.now() + Math.random(),
                  degree: profileEducation,
                  institution: '',
                  year: '',
                  score: '',
                }]
              : [];

        setResume({
          ...defaultResume,
          ...parsed,
          templateId: selectedTemplateId,
          photoDataUrl: parsed.photoDataUrl || '',
          fullName: parsed.fullName || parsedProfile.name || '',
          email: parsed.email || parsedProfile.email || '',
          phone: parsed.phone || parsedProfile.phone || '',
          location: parsed.location || parsedProfile.location || '',
          linkedin: parsed.linkedin || parsedProfile.linkedin || '',
          github: parsed.github || parsedProfile.github || '',
          portfolio: parsed.portfolio || parsedProfile.portfolio || '',
          title: parsed.title || '',
          candidateStatus: parsed.candidateStatus || parsedProfile.status || '',
          skills: Array.isArray(parsed.skills) && parsed.skills.length
            ? parsed.skills
            : (parsedProfile.skills || []),
          education: savedEducation,
          experience: Array.isArray(parsed.experience) ? parsed.experience : [],
          projects: normalizeProjectItems(parsed.projects),
          certifications: Array.isArray(parsed.certifications)
            ? parsed.certifications.map((item: unknown) => {
                if (typeof item === 'string') {
                  return { id: Date.now() + Math.random(), name: item.trim(), issuer: '', date: '' };
                }
                const row = item && typeof item === 'object' ? item as Record<string, unknown> : {};
                return {
                  id: Date.now() + Math.random(),
                  name: typeof row.name === 'string' ? row.name.trim() : '',
                  issuer: typeof row.issuer === 'string' ? row.issuer.trim() : '',
                  date: typeof row.date === 'string' ? row.date.trim() : '',
                };
              }).filter(certificationHasContent)
            : [],
          achievements: Array.isArray(parsed.achievements) ? parsed.achievements : [],
        });
        setAutosaveLabel('Loaded from your last save');

        if (!savedTemplateId) {
          setShowTemplateChooser(true);
        }
      } else {
        setResume(prev => ({
          ...prev,
          templateId: getDefaultResumeTemplate(parsedProfile.status),
          fullName: parsedProfile.name || '',
          email: parsedProfile.email || '',
          phone: parsedProfile.phone || '',
          location: parsedProfile.location || '',
          linkedin: parsedProfile.linkedin || '',
          github: parsedProfile.github || '',
          portfolio: parsedProfile.portfolio || '',
          title: '',
          candidateStatus: parsedProfile.status || '',
          skills: parsedProfile.skills || [],
          education: profileEducation
            ? [{
                id: Date.now() + Math.random(),
                degree: profileEducation,
                institution: '',
                year: '',
                score: '',
              }]
            : [],
        }));
        setShowTemplateChooser(true);
      }

      if (startFresh) {
        // Consume the one-time fresh-start marker and discard the stale draft.
        // The autosave effect will persist the clean, profile-prefilled draft.
        window.localStorage.removeItem('veloraResumeDraft');
        window.localStorage.removeItem('veloraResumeStartFresh');
      }

      if (savedVersions) {
        const parsedVersions = JSON.parse(savedVersions) as ResumeVersion[];
        const normalizedVersions = Array.isArray(parsedVersions) ? parsedVersions.map(version => ({ ...version, status: version.status === 'draft' ? 'draft' as const : 'saved' as const })) : [];
        setVersions(normalizedVersions);
        const active = savedActive || normalizedVersions[0]?.id || '';
        setActiveVersionId(active);
      }
    } catch {
      setResume(defaultResume);
      setShowTemplateChooser(true);
    }
  }, []);

  // One-time import from ATS Checker. Populates the working form without
  // replacing any saved resume version automatically.
  useEffect(() => {
    try {
      const raw = window.localStorage.getItem('velora_ats_improved_resume');
      if (!raw) return;
      const payload = JSON.parse(raw) as { text?: string; resumeText?: string; fileName?: string };
      const improvedText = String(payload.text || payload.resumeText || '').trim();
      if (!improvedText) return;
      setResume(current => parseATSImprovedResume(improvedText, current));
      setActiveVersionId('');
      window.localStorage.removeItem('veloraActiveResumeVersion');
      setActiveSection('Personal');
      setShowPreview(false);
      setAutosaveLabel('Imported AI-improved resume. This is a new unsaved working copy. Review and save it as a new version.');
      window.localStorage.removeItem('velora_ats_improved_resume');
    } catch (error) {
      console.error('Could not import ATS-improved resume:', error);
    }
  }, []);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      try {
        window.localStorage.setItem('veloraResumeDraft', JSON.stringify(resume));
        setAutosaveLabel(`Autosaved ${formatStamp()}`);
      } catch {
        setAutosaveLabel('Autosave unavailable');
      }
    }, 900);
    return () => window.clearTimeout(timer);
  }, [resume]);

  useEffect(() => {
    window.localStorage.setItem('veloraResumeVersions', JSON.stringify(versions));
    window.localStorage.setItem('veloraResumeDocuments', JSON.stringify(versions));
    if (activeVersionId) window.localStorage.setItem('veloraActiveResumeVersion', activeVersionId);
  }, [versions, activeVersionId]);

  const saveResume = () => {
    window.localStorage.setItem('veloraResumeDraft', JSON.stringify(resume));
    setSaveMessage('Saved');
    setAutosaveLabel(`Saved ${formatStamp()}`);
    setTimeout(() => setSaveMessage(''), 1600);
  };

  const generateSummary = async () => {
    const requestId = ++aiRequestId.current;
    setAiLoading(true);
    setAiError('');

    try {
      // For a saved version, always use its own target rather than the profile's default domain.
      const target = activeVersion?.target?.trim() || resume.title?.trim() || currentTarget || 'Entry-level professional';
      const versionResume = { ...resume, title: target };
      const response = await fetch('/api/ai/career-recommendations', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          mode: activeVersionId ? 'summary-only' : 'summary-only',
          profile: { ...profile, specialization: target, careerInterest: target },
          resume: versionResume,
          target,
        }),
      });
      const data = await response.json();
      if (!response.ok || !data.success) throw new Error(data.error || 'Unable to generate an AI summary.');
      if (requestId !== aiRequestId.current) return;

      const suggestion = typeof data.result?.summarySuggestion === 'string' ? data.result.summarySuggestion.trim() : '';
      if (!suggestion) throw new Error('The AI did not return a summary. Please try again.');

      const updatedResume = { ...resume, title: target, summary: suggestion };
      setResume(updatedResume);
      setAiResult(previous => ({
        targetRole: target,
        technicalSkills: previous?.technicalSkills ?? [],
        professionalSkills: previous?.professionalSkills ?? [],
        recommendedTools: previous?.recommendedTools ?? [],
        missedResumeKeywords: previous?.missedResumeKeywords ?? { Personal: [], Summary: [], Education: [], Experience: [], Projects: [], Skills: [], Certifications: [], Additional: [] },
        summarySuggestion: suggestion,
      }));

      if (activeVersionId) {
        setVersions(previous => {
          const updated = previous.map(version => version.id === activeVersionId
            ? { ...version, target, resume: updatedResume, aiResult: {
                targetRole: target,
                technicalSkills: version.aiResult?.technicalSkills ?? aiResult?.technicalSkills ?? [],
                professionalSkills: version.aiResult?.professionalSkills ?? aiResult?.professionalSkills ?? [],
                recommendedTools: version.aiResult?.recommendedTools ?? aiResult?.recommendedTools ?? [],
                missedResumeKeywords: version.aiResult?.missedResumeKeywords ?? aiResult?.missedResumeKeywords ?? { Personal: [], Summary: [], Education: [], Experience: [], Projects: [], Skills: [], Certifications: [], Additional: [] },
                summarySuggestion: suggestion,
              }, updatedAt: formatStamp() }
            : version);
          window.localStorage.setItem('veloraResumeVersions', JSON.stringify(updated));
          window.localStorage.setItem('veloraResumeDocuments', JSON.stringify(updated));
          return updated;
        });
      }
      window.localStorage.setItem('veloraResumeDraft', JSON.stringify(updatedResume));
    } catch (error) {
      if (requestId !== aiRequestId.current) return;
      console.error('AI summary generation error:', error);
      setAiError(error instanceof Error ? error.message : 'Unable to generate an AI summary.');
    } finally {
      if (requestId === aiRequestId.current) setAiLoading(false);
    }
  };

  const runRewrite = () => {
    const experience = resume.experience.find(x => x.points.some(Boolean));
    if (experience) {
      const index = experience.points.findIndex(Boolean);
      const source = experience.points[index] || 'Worked on a project.';
      const improved = source.length > 80
        ? `${source.replace(/[.]+$/, '')}, highlighting ownership, measurable delivery, and stronger role impact.`
        : `Developed ${source.replace(/^worked on\s+/i, '').replace(/[.]+$/, '').toLowerCase() || 'a production-ready solution'} using a structured user-focused approach, improving usability and delivery quality.`;
      setRewrite({ kind: 'Experience bullet', source, improved, section: 'Experience', itemId: experience.id, pointIndex: index });
      return;
    }
    const project = resume.projects.find(x => x.points?.some(Boolean) || x.description || x.impact);
    if (project) {
      const projectPoints = project.points?.filter(Boolean).length ? project.points.filter(Boolean) : toBulletItems(project.description);
      const pointIndex = projectPoints.findIndex(Boolean);
      const source = projectPoints[pointIndex] || project.impact || project.description;
      const improved = `${source.replace(/[.]+$/, '')}, emphasizing ownership, technical execution, and measurable product value.`;
      setRewrite({ kind: 'Project bullet', source, improved, section: 'Projects', itemId: project.id, pointIndex: pointIndex >= 0 ? pointIndex : undefined });
      return;
    }
    const source = resume.summary || 'Built projects related to my target role.';
    const improved = `${source.replace(/[.]+$/, '')}, emphasizing problem solving, ownership, and role-relevant impact.`;
    setRewrite({ kind: 'Summary upgrade', source, improved, section: 'Summary' });
  };

  const applyRewrite = () => {
    if (!rewrite) return;
    if (rewrite.section === 'Summary') updateResume('summary', rewrite.improved);
    if (rewrite.section === 'Experience' && rewrite.itemId !== undefined && rewrite.pointIndex !== undefined) {
      setResume(prev => ({ ...prev, experience: prev.experience.map(item => item.id === rewrite.itemId ? { ...item, points: item.points.map((p, i) => i === rewrite.pointIndex ? rewrite.improved : p) } : item) }));
    }
    if (rewrite.section === 'Projects' && rewrite.itemId !== undefined && rewrite.pointIndex !== undefined) {
      setResume(prev => ({
        ...prev,
        projects: prev.projects.map(item => {
          if (item.id !== rewrite.itemId) return item;
          const points = item.points?.filter(Boolean).length ? [...item.points] : toBulletItems(item.description);
          while (points.length <= rewrite.pointIndex!) points.push('');
          points[rewrite.pointIndex!] = rewrite.improved;
          return { ...item, points, description: points.filter(Boolean).join('\n') };
        }),
      }));
    }
    setSaveMessage('AI change applied');
    setTimeout(() => setSaveMessage(''), 1600);
  };

  const undoRewrite = () => {
    if (!rewrite) return;
    if (rewrite.section === 'Summary') updateResume('summary', rewrite.source);
    if (rewrite.section === 'Experience' && rewrite.itemId !== undefined && rewrite.pointIndex !== undefined) {
      setResume(prev => ({ ...prev, experience: prev.experience.map(item => item.id === rewrite.itemId ? { ...item, points: item.points.map((p, i) => i === rewrite.pointIndex ? rewrite.source : p) } : item) }));
    }
    if (rewrite.section === 'Projects' && rewrite.itemId !== undefined && rewrite.pointIndex !== undefined) {
      setResume(prev => ({
        ...prev,
        projects: prev.projects.map(item => {
          if (item.id !== rewrite.itemId) return item;
          const points = item.points?.filter(Boolean).length ? [...item.points] : toBulletItems(item.description);
          while (points.length <= rewrite.pointIndex!) points.push('');
          points[rewrite.pointIndex!] = rewrite.source;
          return { ...item, points, description: points.filter(Boolean).join('\n') };
        }),
      }));
    }
  };

  const addRecommendedSkill = (skill: string) => {
    const normalizedSkill = normalize(skill);
    if (!normalizedSkill || hasSkill(resume.skills, skill)) {
      // Even if the skill was already present, hide it from recommendations.
      setAiResult(previous => previous ? {
        ...previous,
        technicalSkills: previous.technicalSkills.filter(item => normalize(item) !== normalizedSkill),
        professionalSkills: previous.professionalSkills.filter(item => normalize(item) !== normalizedSkill),
      } : previous);
      setActiveSection('Skills');
      return;
    }

    const emptyIndex = resume.skills.findIndex(item => !item.trim());
    const nextSkills = [...resume.skills];
    if (emptyIndex >= 0) nextSkills[emptyIndex] = skill;
    else nextSkills.push(skill);
    const nextResume = { ...resume, skills: nextSkills };

    setResume(nextResume);
    setAiResult(previous => previous ? {
      ...previous,
      technicalSkills: previous.technicalSkills.filter(item => normalize(item) !== normalizedSkill),
      professionalSkills: previous.professionalSkills.filter(item => normalize(item) !== normalizedSkill),
      recommendedTools: previous.recommendedTools.filter(item => normalize(item) !== normalizedSkill),
    } : previous);

    // Persist the skill and filtered recommendations with the active version.
    if (activeVersionId) {
      setVersions(previous => {
        const updated = previous.map(version => {
          if (version.id !== activeVersionId) return version;
          const savedAi = version.aiResult ? {
            ...version.aiResult,
            technicalSkills: version.aiResult.technicalSkills.filter(item => normalize(item) !== normalizedSkill),
            professionalSkills: version.aiResult.professionalSkills.filter(item => normalize(item) !== normalizedSkill),
            recommendedTools: version.aiResult.recommendedTools.filter(item => normalize(item) !== normalizedSkill),
          } : undefined;
          return { ...version, resume: nextResume, aiResult: savedAi, updatedAt: formatStamp() };
        });
        window.localStorage.setItem('veloraResumeVersions', JSON.stringify(updated));
        window.localStorage.setItem('veloraResumeDocuments', JSON.stringify(updated));
        return updated;
      });
    }

    setActiveSection('Skills');
    setSaveMessage(`${skill} added to Skills`);
    setTimeout(() => setSaveMessage(''), 1600);
  };

  const hasUserEnteredResumeContent = (draft: ResumeDraft) =>
    Boolean(
      draft.fullName.trim() ||
      draft.email.trim() ||
      draft.summary.trim() ||
      draft.education.some(item => item.degree.trim() || item.institution.trim() || item.year.trim() || item.score.trim()) ||
      draft.experience.some(item => item.role.trim() || item.company.trim() || item.duration.trim() || item.points.some(Boolean)) ||
      draft.projects.some(item => item.name.trim() || item.tech.trim() || item.description.trim() || item.points.some(Boolean) || item.impact.trim()) ||
      draft.skills.some(Boolean) ||
      draft.certifications.some(certificationHasContent) ||
      draft.achievements.some(Boolean) ||
      draft.linkedin.trim() || draft.github.trim() || draft.portfolio.trim() || draft.location.trim() || draft.phone.trim() || draft.title.trim()
    );

  const buildNewVersionResume = (): ResumeDraft => ({
    ...defaultResume,
    templateId: getDefaultResumeTemplate(profile.status),
    candidateStatus: profile.status || '',
    fullName: profile.name || '',
    email: profile.email || '',
    phone: profile.phone || resume.phone || '',
    location: profile.location || resume.location || '',
    linkedin: profile.linkedin || resume.linkedin || '',
    github: profile.github || resume.github || '',
    portfolio: profile.portfolio || resume.portfolio || '',
    education: profile.education
      ? [{ id: Date.now() + Math.random(), degree: profile.education, institution: '', year: '', score: '' }]
      : [],
  });

  const upsertResumeDocument = (status: 'saved' | 'draft') => {
    const existing = versions.find(version => version.id === activeVersionId);
    const target = existing?.target || currentTarget || profileSpecialization || 'General Resume';
    const name = existing?.name || `${target} Resume`;
    const id = existing?.id || makeId();
    const document: ResumeVersion = {
      id,
      name,
      target,
      updatedAt: formatStamp(),
      status,
      resume: structuredClone(resume),
      aiResult: existing?.aiResult,
    };

    setVersions(previous => [document, ...previous.filter(version => version.id !== id)]);
    setActiveVersionId(id);
    window.localStorage.setItem('veloraResumeDraft', JSON.stringify(resume));
    return document;
  };

  const saveCurrentAs = (status: 'saved' | 'draft') => {
    upsertResumeDocument(status);
    setAutosaveLabel(status === 'saved' ? `Saved ${formatStamp()}` : `Draft saved ${formatStamp()}`);
    setSaveMessage(status === 'saved' ? 'Saved to My Documents' : 'Draft saved to My Documents');
    window.setTimeout(() => setSaveMessage(''), 1800);
  };

  const analyzeNewVersionWithAI = async (target: string, freshResume: ResumeDraft, versionId: string) => {
    const requestId = ++aiRequestId.current;
    const role = target.trim();
    const roleProfile: StoredProfile = { ...profile, specialization: role, careerInterest: role };
    const roleResume: ResumeDraft = { ...freshResume, title: role, summary: '' };
    setAiLoading(true);
    setAiError('');
    setAiResult(null);
    try {
      const response = await fetch('/api/ai/career-recommendations', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ mode: 'new-version', target: role, profile: roleProfile, resume: roleResume }),
      });
      const data = await response.json();
      if (!response.ok || !data.success) throw new Error(data.error || 'Unable to analyze this target role.');
      if (requestId !== aiRequestId.current) return;
      const result = data.result ?? {};
      const cleanList = (items: unknown, limit: number): string[] => {
        if (!Array.isArray(items)) return [];
        const seen = new Set<string>();
        const out: string[] = [];
        for (const item of items) {
          if (typeof item !== 'string' || !item.trim()) continue;
          const value = item.trim();
          const key = normalize(value).replace(/[.]/g, '').replace(/\s+/g, ' ');
          if (!key || seen.has(key)) continue;
          seen.add(key); out.push(value);
          if (out.length >= limit) break;
        }
        return out;
      };
      const known = new Set(resume.skills.concat(profileSkills).map(normalize));
      const technicalSkills = cleanList(result.technicalSkills, 8).filter(item => !known.has(normalize(item)));
      const occupied = new Set([...known, ...technicalSkills.map(normalize)]);
      const professionalSkills = cleanList(result.professionalSkills, 6).filter(item => !occupied.has(normalize(item)));
      professionalSkills.forEach(item => occupied.add(normalize(item)));
      const recommendedTools = cleanList(result.recommendedTools, 6).filter(item => !occupied.has(normalize(item)));
      const summarySuggestion = typeof result.summarySuggestion === 'string' ? result.summarySuggestion.trim() : '';
      if (!summarySuggestion) throw new Error('The AI did not return a summary for the selected role. Please try again.');
      // Keep the explicitly selected target consistent across the editor, title, saved version and AI panel.
      const updatedResume: ResumeDraft = { ...freshResume, title: role, summary: summarySuggestion };
      const keywordSections: (keyof MissedResumeKeywords)[] = [
        'Personal', 'Summary', 'Education', 'Experience', 'Projects', 'Skills', 'Certifications', 'Additional',
      ];
      const missedResumeKeywords = keywordSections.reduce((acc, section) => {
        const items = result.missedResumeKeywords?.[section];
        acc[section] = Array.isArray(items)
          ? [...new Set(items.filter((item: unknown): item is string => typeof item === 'string' && item.trim().length > 0).map((item: string) => item.trim()))].slice(0, 5)
          : [];
        return acc;
      }, {} as MissedResumeKeywords);
      const versionAiResult: SavedVersionAIResult = {
        targetRole: role,
        technicalSkills,
        professionalSkills,
        recommendedTools,
        missedResumeKeywords,
        summarySuggestion,
      };
      setAiResult(versionAiResult);
      setResume(updatedResume);
      setVersions(previous => {
        const updated = previous.map(version => version.id === versionId ? { ...version, target: role, resume: updatedResume, aiResult: versionAiResult, updatedAt: formatStamp() } : version);
        window.localStorage.setItem('veloraResumeVersions', JSON.stringify(updated));
        window.localStorage.setItem('veloraResumeDocuments', JSON.stringify(updated));
        return updated;
      });
      window.localStorage.setItem('veloraResumeDraft', JSON.stringify(updatedResume));
    } catch (error) {
      if (requestId !== aiRequestId.current) return;
      console.error('New resume version AI error:', error);
      setAiError(error instanceof Error ? error.message : 'Unable to analyze this target role.');
    } finally {
      if (requestId === aiRequestId.current) setAiLoading(false);
    }
  };

  const finalizeNewVersion = async (statusToSaveCurrent?: 'saved' | 'draft') => {
    if (statusToSaveCurrent) saveCurrentAs(statusToSaveCurrent);
    const name = newVersionName.trim() || `${newVersionTarget.trim() || 'New'} Resume`;
    const target = newVersionTarget.trim();
    if (!target) {
      setSaveMessage('Enter a target role or domain first');
      window.setTimeout(() => setSaveMessage(''), 1800);
      return;
    }

    const id = makeId();
    window.localStorage.removeItem('veloraResumeStartFresh');
    const freshResume = { ...buildNewVersionResume(), title: target, summary: '' };
    const freshVersion: ResumeVersion = { id, name, target, updatedAt: formatStamp(), status: 'draft', resume: freshResume };

    setVersions(previous => [freshVersion, ...previous]);
    setActiveVersionId(id);
    setResume(freshResume);
    setActiveSection('Personal');
    setShowPreview(false);
    setPreviewSection(null);
    setShowExport(false);
    setShowVersions(false);
    setShowNewVersion(false);
    setShowNewVersionSaveChoice(false);
    setNewVersionName('');
    setNewVersionTarget('');
    setAutosaveLabel(`New ${target} draft`);
    setSaveMessage(`${name} created`);
    window.setTimeout(() => setSaveMessage(''), 1800);
    window.localStorage.removeItem('veloraResumeDraft');
    window.localStorage.setItem('veloraResumeVersions', JSON.stringify([freshVersion, ...versions]));
    await analyzeNewVersionWithAI(target, freshResume, id);
  };

  const requestCreateVersion = () => {
    if (!newVersionTarget.trim()) {
      setSaveMessage('Enter the target role or domain');
      window.setTimeout(() => setSaveMessage(''), 1800);
      return;
    }
    if (hasUserEnteredResumeContent(resume)) {
      setShowNewVersionSaveChoice(true);
    } else {
      void finalizeNewVersion();
    }
  };

  const createVersion = () => requestCreateVersion();

  const deleteVersion = (id: string) => {
    const version = versions.find(item => item.id === id);
    if (!version) return;
    setVersionPendingDelete(version);
  };

  const confirmDeleteVersion = () => {
    const version = versionPendingDelete;
    if (!version) return;
    const id = version.id;
    const remaining = versions.filter(item => item.id !== id);
    if (id === activeVersionId) {
      aiRequestId.current += 1;
      setAiResult(null);
      setAiError('');
      setAiLoading(false);
    }
    setVersions(remaining);
    window.localStorage.setItem('veloraResumeVersions', JSON.stringify(remaining));
    window.localStorage.setItem('veloraResumeDocuments', JSON.stringify(remaining));
    if (id === activeVersionId) {
      if (remaining.length) {
        const next = remaining[0];
        setResume({ ...next.resume, projects: normalizeProjectItems(next.resume.projects), education: normalizeEducationItems(next.resume.education || []) });
        setAiResult(next.aiResult ?? null);
        setAiError('');
        setActiveVersionId(next.id);
        window.localStorage.setItem('veloraActiveResumeVersion', next.id);
        window.localStorage.setItem('veloraResumeDraft', JSON.stringify(next.resume));
      } else {
        setResume(defaultResume);
        setActiveVersionId('');
        window.localStorage.removeItem('veloraActiveResumeVersion');
        window.localStorage.setItem('veloraResumeDraft', JSON.stringify(defaultResume));
      }
    }
    setVersionPendingDelete(null);
    setSaveMessage('Resume version deleted');
    window.setTimeout(() => setSaveMessage(''), 1600);
  };

  const openNewVersionDialog = () => {
    const defaultRole = profileSpecialization || profile.careerInterest?.trim() || resume.title?.trim() || '';
    setNewVersionTarget(defaultRole);
    setNewVersionName(defaultRole ? `${defaultRole} Resume` : '');
    setShowNewVersion(true);
  };

  const saveSkillGroupLabel = (baseLabel: string) => {
    const cleaned = skillGroupLabelDraft.trim();
    if (!cleaned) {
      setSaveMessage('Enter a skill group name');
      window.setTimeout(() => setSaveMessage(''), 1600);
      return;
    }
    const nextResume = {
      ...resume,
      skillGroupLabels: { ...(resume.skillGroupLabels || {}), [baseLabel]: cleaned },
    };
    setResume(nextResume);
    if (activeVersionId) {
      setVersions(previous => {
        const updated = previous.map(version => version.id === activeVersionId
          ? { ...version, resume: nextResume, updatedAt: formatStamp() }
          : version);
        window.localStorage.setItem('veloraResumeVersions', JSON.stringify(updated));
        window.localStorage.setItem('veloraResumeDocuments', JSON.stringify(updated));
        return updated;
      });
    }
    window.localStorage.setItem('veloraResumeDraft', JSON.stringify(nextResume));
    setEditingSkillGroup(null);
    setSaveMessage('Skill group name updated');
    window.setTimeout(() => setSaveMessage(''), 1600);
  };

  const switchVersion = (id: string) => {
    const target = versions.find(version => version.id === id);
    if (!target) return;
    setResume({ ...target.resume, projects: normalizeProjectItems(target.resume.projects), education: normalizeEducationItems(target.resume.education || []) });
    setAiResult(target.aiResult ?? null);
    setAiError('');
    aiRequestId.current += 1;
    setActiveVersionId(id);
    setShowVersions(false);
    setAutosaveLabel(`Loaded ${target.name}`);
    setSaveMessage(target.status === 'draft' ? 'Draft loaded' : 'Saved resume loaded');
    window.setTimeout(() => setSaveMessage(''), 1400);
  };

  const handleImport = async (file: File, mode: 'ats' | 'picture' = 'ats') => {
    setImportFileName(file.name);
    setImportStatus('analyzing');
    setImportReport([]);
    setImportSourceText('');

    try {
      const formData = new FormData();
      formData.append('file', file);
      formData.append('importMode', mode);
      formData.append('profile', JSON.stringify(profile));

      const response = await fetch('/api/ai/import-resume', {
        method: 'POST',
        body: formData,
      });

      const data = await response.json().catch(() => null);

      if (!response.ok || !data?.success) {
        throw new Error(data?.error || 'Unable to import this resume.');
      }

      const parsed = data.result ?? {};
      const stringValue = (value: unknown) =>
        typeof value === 'string' ? value.trim() : '';
      const stringArray = (value: unknown) =>
        Array.isArray(value)
          ? value
              .filter((item): item is string => typeof item === 'string' && item.trim().length > 0)
              .map(item => item.trim())
          : [];

      const importedEducation = Array.isArray(parsed.education)
        ? normalizeEducationItems(parsed.education
            .filter((item: unknown) => item && typeof item === 'object')
            .map((item: Record<string, unknown>) => ({
              id: Date.now() + Math.floor(Math.random() * 100000),
              degree: stringValue(item.degree) === 'Degree' ? '' : stringValue(item.degree),
              institution: stringValue(item.institution),
              year: stringValue(item.year),
              score: stringValue(item.score),
            }))
            .filter((item: { degree: string; institution: string; year: string; score: string }) =>
              item.degree || item.institution || item.year || item.score,
            ))
        : [];

      const importedExperience = Array.isArray(parsed.experience)
        ? parsed.experience
            .filter((item: unknown) => item && typeof item === 'object')
            .map((item: Record<string, unknown>) => ({
              id: Date.now() + Math.floor(Math.random() * 100000),
              role: stringValue(item.role),
              company: stringValue(item.company),
              duration: stringValue(item.duration),
              points: stringArray(item.points),
            }))
            .filter((item: { role: string; company: string; duration: string; points: string[] }) =>
              item.role || item.company || item.duration || item.points.length,
            )
        : [];

      const importedProjects = Array.isArray(parsed.projects)
        ? parsed.projects
            .filter((item: unknown) => item && typeof item === 'object')
            .map((item: Record<string, unknown>) => {
              const description = stringValue(item.description);
              const importedPoints = stringArray(item.points);
              const points = importedPoints.length ? importedPoints : toBulletItems(description);
              const impact = stringValue(item.impact);
              return {
                id: Date.now() + Math.floor(Math.random() * 100000),
                name: stringValue(item.name),
                tech: stringValue(item.tech),
                description: points.join('\n'),
                points: points.length ? points : [''],
                impact,
              };
            })
            .filter((item: { name: string; tech: string; description: string; points: string[]; impact: string }) =>
              item.name || item.tech || item.description || item.points.some(Boolean) || item.impact,
            )
        : [];

      const importedSkills = stringArray(parsed.skills);
      const importedCertifications = Array.isArray(parsed.certifications)
        ? parsed.certifications
            .filter((item: unknown) => item && (typeof item === 'string' || typeof item === 'object'))
            .map((item: unknown) => {
              if (typeof item === 'string') {
                return { id: Date.now() + Math.random(), name: item.trim(), issuer: '', date: '' };
              }
              const row = item as Record<string, unknown>;
              return {
                id: Date.now() + Math.random(),
                name: stringValue(row.name),
                issuer: stringValue(row.issuer),
                date: stringValue(row.date),
              };
            })
            .filter(certificationHasContent)
        : [];
      const importedAchievements = stringArray(parsed.achievements);

      const projectWithDetailsCount = importedProjects.filter(
        (project: { description: string; impact: string; tech: string }) =>
          Boolean(project.description || project.impact || project.tech),
      ).length;

      const reusableResume: ResumeDraft = {
        ...resume,
        fullName: stringValue(parsed.fullName) || resume.fullName || profile.name || '',
        email: stringValue(parsed.email) || resume.email || profile.email || '',
        phone: stringValue(parsed.phone) || resume.phone,
        location: stringValue(parsed.location) || resume.location,
        linkedin: stringValue(parsed.linkedin) || resume.linkedin,
        github: stringValue(parsed.github) || resume.github,
        portfolio: stringValue(parsed.portfolio) || resume.portfolio,
        title: stringValue(parsed.title) || resume.title || '',
        summary: stringValue(parsed.summary) || resume.summary,
        education: importedEducation,
        experience: importedExperience,
        projects: importedProjects,
        skills: importedSkills,
        certifications: importedCertifications,
        achievements: importedAchievements,
      };
      const sourceText = String(data.sourceText || '').slice(0, 15000);
      const report = [
        `Imported ${importedProjects.length} project${importedProjects.length === 1 ? '' : 's'}.`,
        projectWithDetailsCount > 0
          ? `Project descriptions/technologies preserved for ${projectWithDetailsCount} project${projectWithDetailsCount === 1 ? '' : 's'}.`
          : 'No project details were found in the extracted source text.',
        `Imported ${importedExperience.length} experience entr${importedExperience.length === 1 ? 'y' : 'ies'} with bullet points.`,
        'All imported content remains editable in Resume Builder.',
      ];
      setResume(reusableResume);
      window.localStorage.removeItem('veloraResumeStartFresh');
      const previousSnapshot = { fileName: file.name, resume: reusableResume, report, sourceText };
      setPreviousImportedResume(previousSnapshot);
      const importOwner = String(profile.email || '').trim().toLowerCase();
      if (importOwner) {
        window.localStorage.setItem(`veloraPreviousImportedResume:${importOwner}`, JSON.stringify(previousSnapshot));
      }
      // Remove the legacy global key so it cannot leak into a new user's modal.
      window.localStorage.removeItem('veloraPreviousImportedResume');
      setImportSourceText(sourceText);
      setImportReport(report);
      setActiveSection(importedProjects.length > 0 ? 'Projects' : 'Personal');
      setAutosaveLabel('Imported resume');
      setSaveMessage('Resume imported successfully');
      window.setTimeout(() => setSaveMessage(''), 1800);
      if (mode === 'ats' && importMode === 'picture-next') setImportMode('ats');
      setImportStatus('ready');
    } catch (error) {
      console.error('Velora resume import error:', error);
      setImportStatus('ready');
      setImportReport([
        error instanceof Error ? error.message : 'Could not import this resume.',
        'Your existing resume content was kept unchanged.',
      ]);
    }
  };

  const exportResume = (format: string) => {
    const filenameBase = `${(resume.fullName || 'velora-resume').replace(/[^a-z0-9]+/gi, '-').replace(/^-+|-+$/g, '').toLowerCase() || 'velora-resume'}`;

    try {
      if (format === 'PDF') {
        const filename = `${filenameBase}-resume.pdf`;
        downloadBlob(createPdfBlob(resume), filename);
        setShowExport(false);
        setSaveMessage('PDF downloaded');
        window.setTimeout(() => setSaveMessage(''), 1800);
        return;
      }

      if (format === 'DOCX') downloadBlob(createDocxBlob(resume), `${filenameBase}.docx`);
      if (format === 'TXT') downloadBlob(new Blob([resumeToText(resume)], { type: 'text/plain;charset=utf-8' }), `${filenameBase}.txt`);
      if (format === 'HTML') downloadBlob(new Blob([resumeToHtml(resume)], { type: 'text/html;charset=utf-8' }), `${filenameBase}.html`);
      if (format === 'Markdown') downloadBlob(new Blob([resumeToMarkdown(resume)], { type: 'text/markdown;charset=utf-8' }), `${filenameBase}.markdown`);
      if (format === 'JSON') downloadBlob(new Blob([JSON.stringify(resume, null, 2)], { type: 'application/json;charset=utf-8' }), `${filenameBase}.json`);

      setShowExport(false);
      setSaveMessage(`${format} downloaded`);
      window.setTimeout(() => setSaveMessage(''), 1800);
    } catch (error) {
      console.error(`Velora ${format} export error:`, error);
      setSaveMessage(`${format} export failed`);
      window.setTimeout(() => setSaveMessage(''), 2200);
    }
  };

  const openSectionPreview = () => {
    saveResume();
    setPreviewSection(activeSection);
    setShowPreview(true);
  };

  const closePreview = () => {
    setShowPreview(false);
    setPreviewSection(null);
  };

  const handlePreviewEdit = () => {
    closePreview();
  };

  const handlePreviewContinue = () => {
    const index = sections.indexOf(activeSection);
    const isLast = index >= sections.length - 1;

    setShowPreview(false);
    setPreviewSection(null);

    if (isLast) {
      setSaveMessage('Resume is ready for final review');
      window.setTimeout(() => setSaveMessage(''), 2000);
      return;
    }

    setActiveSection(sections[index + 1]);
  };

  const openExport = () => {
    closePreview();
    setShowExport(true);
  };

  const openGeneralPreview = () => {
    setPreviewSection(null);
    setShowPreview(true);
  };

  const clearCurrentResume = () => {
    aiRequestId.current += 1;
    setAiLoading(false);
    setAiResult(null);
    setAiError('');
    const freshTemplate = getDefaultResumeTemplate(profile.status);
    const freshResume: ResumeDraft = {
      ...defaultResume,
      templateId: freshTemplate,
      fullName: profile.name || '',
      email: profile.email || '',
      title: '',
      candidateStatus: profile.status || '',
      skills: Array.isArray(profile.skills) ? [...profile.skills] : [],
      education: profile.education
        ? [{
            id: Date.now() + Math.random(),
            degree: profile.education,
            institution: '',
            year: '',
            score: '',
          }]
        : [],
    };

    window.localStorage.removeItem('veloraResumeDraft');
    window.localStorage.removeItem('veloraResumeTemplate');
    window.localStorage.removeItem('veloraActiveResumeVersion');
    // Prevent the old draft from being restored on the next mount. The autosave
    // effect may persist the fresh draft, but this marker keeps it fresh on reload.
    window.localStorage.setItem('veloraResumeStartFresh', 'true');
    setResume(freshResume);
    setActiveVersionId('');
    setActiveSection('Personal');
    setPreviewSection(null);
    setShowPreview(false);
    setShowExport(false);
    setShowClearConfirm(false);
    setAutosaveLabel('New resume');
    setSaveMessage('Current resume cleared. Saved versions are kept.');
    setShowTemplateChooser(true);
    window.setTimeout(() => setSaveMessage(''), 1800);
  };

  const sectionTitle = activeSection === 'Personal' ? 'Personal Details' : activeSection;

  return (
    <div className={`h-screen overflow-hidden p-3 flex gap-3 font-sans ${darkMode ? 'bg-[#071F15] text-white' : 'bg-[#FAF8F2] text-[#0A3323]'}`}>
      <style jsx global>{`
        .velora-scroll::-webkit-scrollbar{width:5px}.velora-scroll::-webkit-scrollbar-thumb{background:${darkMode ? 'rgba(247,244,213,.18)' : 'rgba(10,51,35,.16)'};border-radius:999px}
      `}</style>

      {/* ================= LEFT SIDEBAR ================= */}

      <aside
        className={`w-56 ${
          darkMode
            ? 'bg-[#0D2D22] border-white/15'
            : 'bg-[#F2EDE2] border-[#0A3323]/15'
        } rounded-[24px] p-3 flex flex-col justify-between flex-shrink-0 border mr-3 shadow-xs self-start sticky top-3`}
      >
        <div className="space-y-4 flex-1 flex flex-col">

          <div className="bg-[#0A3323] text-[#F7F4D5] p-3 rounded-2xl flex flex-col items-center text-center shadow-md border border-[#839958]/30">

            <div className="w-8 h-7 mb-1 flex items-center justify-center">
              <img
                src="/logo.png"
                alt="Velora Logo"
                className="w-full h-full object-contain"
                onError={(e) => {
                  e.currentTarget.style.display = 'none';
                }}
              />
            </div>

            <h1 className="text-base font-serif font-bold tracking-widest uppercase leading-none text-[#F7F4D5]">
              Velora
            </h1>

            <p className="text-[8px] font-bold text-[#D3968C] uppercase tracking-[0.2em] mt-1">
              AI CAREER COMPANION
            </p>
          </div>

          <nav className="space-y-1.5 flex-1 flex flex-col justify-between py-1">
            {navItems.map((item, idx) => {
              const Icon = item.icon;
              const active = pathname === item.path;

              return (
                <button
                  key={`${item.label}-${idx}`}
                  onClick={() => router.push(item.path)}
                  className={`w-full flex items-center space-x-3 px-3.5 py-2.5 rounded-xl text-xs font-semibold transition-all cursor-pointer ${
                    active
                      ? darkMode
                        ? 'bg-[#839958] text-white shadow-2xs font-bold'
                        : 'bg-[#F7F4D5] text-[#0A3323] shadow-2xs font-bold'
                      : darkMode
                        ? 'text-white/80 hover:bg-[#163A2E] hover:text-white hover:font-bold'
                        : 'text-[#0A3323]/80 hover:bg-[#0A3323]/10 hover:text-[#0A3323] hover:font-bold'
                  }`}
                >
                  <Icon
                    className={`w-4 h-4 shrink-0 ${
                      active
                        ? darkMode ? 'text-white' : 'text-[#105666]'
                        : item.label === 'ATS Checker'
                          ? 'text-[#D3968C]'
                          : item.label === 'Settings'
                            ? darkMode ? 'text-white/90' : 'text-[#0A3323]'
                            : 'text-[#839958]'
                    }`}
                  />
                  <span className="truncate">{item.label}</span>
                </button>
              );
            })}
          </nav>
        </div>

        <div className="space-y-2 pt-3 border-t border-current/15">

          <button
            onClick={() => router.push('/profile')}
            className="w-full flex items-center justify-between bg-[#105666] text-white p-2.5 rounded-xl cursor-pointer hover:bg-[#105666]/90 transition-all border border-white/15"
          >

            <div className="flex items-center space-x-2.5">

              <div className="w-7 h-7 rounded-lg bg-[#839958] flex items-center justify-center text-xs font-bold overflow-hidden border border-white/20">
                👨‍💻
              </div>

              <div className="flex flex-col text-left">
                <span className="text-xs font-bold leading-none">
                  {firstName}
                </span>
                <span className="text-[9px] text-[#F7F4D5]/90 mt-0.5">
                  View Profile
                </span>
              </div>

            </div>

            <ChevronRight className="w-4 h-4 text-[#F7F4D5]/90" />

          </button>

          <button
            onClick={() => router.push('/login')}
            className={`w-full flex items-center space-x-2 px-3 py-1.5 text-xs font-bold transition-colors cursor-pointer ${
              darkMode
                ? 'text-white/80 hover:text-[#D3968C]'
                : 'text-[#0A3323]/80 hover:text-[#D3968C]'
            }`}
          >
            <LogOut className="w-4 h-4" />
            <span>Sign Out</span>
          </button>

        </div>
      </aside>

      {/* MAIN AREA */}
      <main className="min-w-0 flex-1 flex flex-col overflow-hidden" data-career-context={specialization}>
        {/* HEADER */}
        <header className="h-[34px] shrink-0 flex items-center justify-end px-1 mb-1.5">
          <div className="flex items-center gap-2">
            {saveMessage && (
              <span className="text-[8px] font-bold text-[#839958] flex items-center gap-1">
                <Check className="w-3 h-3" />
                {saveMessage}
              </span>
            )}
            <button
              onClick={toggleTheme}
              aria-label={darkMode ? 'Switch to light mode' : 'Switch to dark mode'}
              title={darkMode ? 'Switch to light mode' : 'Switch to dark mode'}
              className={`w-8 h-8 rounded-full border flex items-center justify-center cursor-pointer transition ${
                darkMode
                  ? 'bg-[#0D2D22] border-white/10 text-[#F7F4D5] hover:bg-[#163A2E]'
                  : 'bg-white border-[#0A3323]/10 text-[#0A3323] hover:bg-[#F7F4D5]'
              }`}
            >
              {darkMode ? <Sun className="w-3.5 h-3.5" /> : <Moon className="w-3.5 h-3.5" />}
            </button>
          </div>
        </header>

        {/* HERO */}
        <section className={`relative shrink-0 rounded-[22px] border-2 overflow-hidden mb-2.5 ${darkMode ? 'bg-[linear-gradient(110deg,#0D2D22,#163A2E,#0D2D22)] border-[#839958]/35' : 'bg-[linear-gradient(110deg,rgba(211,150,140,.16),rgba(247,244,213,.58),rgba(16,86,102,.08))] border-[#D3968C]/20'}`}>
          <div className="pointer-events-none absolute -left-2 -bottom-7 w-44 h-28 opacity-80">
            <svg viewBox="0 0 180 115" className="w-full h-full" aria-hidden="true">
              <path d="M18 111 C42 82 59 58 78 19" fill="none" stroke={darkMode ? '#839958' : '#829A68'} strokeWidth="2.3" strokeLinecap="round" />
              <path d="M52 77 C36 68 27 58 22 46 C39 47 52 54 58 66 Z" fill={darkMode ? '#839958' : '#9BAE7D'} opacity=".72" />
              <path d="M67 53 C83 47 96 34 100 22 C83 27 72 36 67 53 Z" fill={darkMode ? '#6F884C' : '#A8B884'} opacity=".62" />
              <circle cx="94" cy="18" r="7" fill="#D3968C" opacity=".8" />
              <circle cx="105" cy="13" r="5" fill={darkMode ? '#F1B3A7' : '#E0AAA0'} opacity=".75" />
              <circle cx="87" cy="9" r="5" fill={darkMode ? '#F1B3A7' : '#E4B1A8'} opacity=".72" />
              <circle cx="96" cy="25" r="3" fill={darkMode ? '#F7F4D5' : '#C9877D'} opacity=".9" />
            </svg>
          </div>
          <div className="relative z-10 px-4 py-3 flex items-center justify-between gap-4">
            <div className="min-w-0">
              <div className="flex items-center gap-2 flex-wrap">
                <span className={`text-[8px] uppercase tracking-[.2em] font-bold ${darkMode ? 'text-[#B9C98D]' : 'text-[#105666]'}`}>Resume Builder</span>
                <span className={`rounded-full px-2 py-0.5 text-[7px] font-bold ${darkMode ? 'bg-[#D3968C]/20 text-[#F7F4D5]' : 'bg-[#D3968C]/25 text-[#8a4e47]'}`}>AI Powered</span>
              </div>
              <h1 className="text-[22px] font-serif font-bold leading-tight mt-1 whitespace-normal break-words">{(activeVersion?.target?.trim() || profileSpecialization) ? `Build your ${activeVersion?.target?.trim() || profileSpecialization} resume.` : 'Build your resume with 3 simple options.'}</h1>
              <p className={`text-[8.5px] mt-1 truncate ${darkMode ? 'text-[#F7F4D5]/75' : 'text-[#0A3323]/60'}`}>Create, improve, save versions, and export your resume from one workspace.</p>
            </div>
            <div className="flex items-center gap-2 shrink-0 flex-wrap justify-end">
              <button onClick={() => setShowImport(true)} className={`rounded-xl border px-3 py-2 text-[9px] font-bold cursor-pointer flex items-center gap-1.5 ${darkMode ? 'bg-[#163A2E] border-white/15 text-[#F7F4D5] hover:bg-[#105666]' : 'bg-white/85 border-[#105666]/20 text-[#105666] hover:bg-white'}`}><Upload className="w-3.5 h-3.5" />Import Resume</button>
              <button onClick={openGeneralPreview} className={`rounded-xl border px-3 py-2 text-[9px] font-bold cursor-pointer ${darkMode ? 'bg-[#0D2D22] border-white/15 text-[#F7F4D5] hover:bg-[#163A2E]' : 'bg-white/85 border-[#0A3323]/15 text-[#0A3323] hover:bg-white'}`}><Eye className="w-3.5 h-3.5 inline mr-1" />Preview</button>
              <button
                onClick={() => setShowTemplateChooser(true)}
                className={`rounded-xl border px-3 py-2 text-[8px] font-bold cursor-pointer flex items-center gap-1.5 ${
                  darkMode
                    ? 'bg-[#163A2E] border-white/15 text-[#F7F4D5] hover:bg-[#105666]'
                    : 'bg-white/85 border-[#0A3323]/12 text-[#0A3323] hover:bg-[#F7F4D5]'
                }`}
                title="Change resume template"
              >
                <FileText className="w-3.5 h-3.5 text-[#839958]" />
                {selectedTemplate.label}
              </button>
              <button
                type="button"
                onClick={() => setShowClearConfirm(true)}
                className={`rounded-xl px-3 py-2 text-[9px] font-bold cursor-pointer border flex items-center gap-1.5 ${darkMode ? 'bg-[#163A2E] border-[#D3968C]/45 text-[#F1B3A7] hover:bg-[#2B4740]' : 'bg-[#FFF5F2] border-[#D3968C]/45 text-[#8A4E47] hover:bg-[#F7E4DF]'}`}
                title="Clear current resume and start a new one"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                Clear
              </button>
              <button onClick={() => saveCurrentAs('saved')} className={`rounded-xl px-3 py-2 text-[9px] font-bold cursor-pointer border ${darkMode ? 'bg-[#839958] border-[#B9C98D]/40 text-[#071F15] hover:bg-[#95AA68]' : 'bg-[#F7F4D5] border-[#839958]/35 text-[#0A3323] hover:bg-[#f4efbd]'}`}><Save className="w-3.5 h-3.5 inline mr-1" />Save</button>
              <button onClick={() => setShowExport(true)} className={`rounded-xl px-3.5 py-2 text-[9px] font-bold cursor-pointer ${darkMode ? 'bg-[#105666] text-[#F7F4D5] hover:bg-[#176d80]' : 'bg-[#0A3323] text-[#F7F4D5] hover:bg-[#105666]'}`}><Download className="w-3.5 h-3.5 inline mr-1" />Export</button>
            </div>
          </div>
          <div className="relative z-10 px-4 pb-2.5 flex items-center justify-between text-[7.5px]"><span className={`font-bold truncate ${darkMode ? 'text-[#F7F4D5]/80' : 'text-[#0A3323]/65'}`}>{activeVersionId ? `Active version: ${versions.find(v => v.id === activeVersionId)?.name || 'Current Resume'}` : 'Active version: Current Resume'}</span><span className="font-semibold text-[#839958] shrink-0">● {autosaveLabel}</span></div>
        </section>

        {/* 3-COLUMN BODY: Fixed grid columns and min-w-0 applied to prevent cut-offs */}
        <div className="min-w-0 min-h-0 flex-1 grid grid-cols-[210px_minmax(320px,1fr)_320px] gap-3 overflow-hidden">
          {/* LEFT CONTENT COLUMN */}
          <aside className={`min-w-0 min-h-0 overflow-y-auto velora-scroll rounded-[24px] border p-3 ${darkMode ? 'bg-[#0D2D22] border-white/10' : 'bg-white/90 border-[#0A3323]/10'}`}>
            <div className={`rounded-2xl border p-3.5 ${darkMode ? 'bg-[#0A3323] border-[#839958]/35 text-[#F7F4D5]' : 'bg-white border-[#0A3323]/10 text-[#17362B]'}`}>
              <div className="flex items-center justify-between">
                <div>
                  <div className={`text-[9px] uppercase tracking-[.16em] font-bold ${darkMode ? 'text-[#D3968C]' : 'text-[#8A5A54]'}`}>AI Resume Health</div>
                  <div className={`text-4xl font-serif font-bold mt-1 ${darkMode ? 'text-[#F7F4D5]' : 'text-[#0A3323]'}`}>{health.overall}%</div>
                </div>
                <div className={`w-14 h-14 rounded-full border-[7px] flex items-center justify-center shrink-0 ${darkMode ? 'border-[#163A2E]' : 'border-[#E7EEE1]'}`} style={{ background: `conic-gradient(#D3968C ${health.overall * 3.6}deg, ${darkMode ? '#163A2E' : '#E7EEE1'} 0)` }}>
                  <div className={`w-10 h-10 rounded-full flex items-center justify-center text-[10px] font-bold ${darkMode ? 'bg-[#0A3323] text-[#F7F4D5]' : 'bg-white text-[#0A3323] border border-[#839958]/15'}`}>{health.overall}</div>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-2 mt-3">
                {[['Content', health.content, '#839958'], ['Clarity', health.clarity, '#D3968C'], ['Impact', health.impact, '#105666'], ['Complete', health.completeness, '#F7F4D5']].map(([label, value, color]) => (
                  <div key={label as string} className={`rounded-xl border px-2.5 py-2 min-w-0 ${darkMode ? 'bg-white/7 border-white/10' : 'bg-[#F8F6EF] border-[#17362B]/8'}`}>
                    <div className={`flex justify-between text-[8px] font-bold truncate ${darkMode ? 'text-[#F7F4D5]' : 'text-[#17362B]'}`}><span>{label as string}</span><span>{value as number}%</span></div>
                    <div className="h-1 mt-1 rounded-full bg-current/10"><div className="h-full rounded-full" style={{ width: `${value}%`, background: color as string }} /></div>
                  </div>
                ))}
              </div>
              <div className={`mt-3 text-[8px] flex items-center gap-1.5 ${darkMode ? 'text-white/70' : 'text-[#617169]'}`}><ShieldCheck className="w-3 h-3 text-[#839958] shrink-0" /><span className="truncate">Live quality signals update as you edit.</span></div>
            </div>

            <div className={`mt-4 flex items-center justify-between`}><div className={`text-[10.5px] font-bold truncate ${darkMode ? 'text-[#F0F4ED]' : 'text-[#17362B]'}`}>Sections</div><span className="text-[8.5px] font-bold text-[#839958] shrink-0">{completedSections}/{sections.length} completed</span></div>
            <div className="h-1.5 rounded-full bg-current/10 mt-2 mb-2"><div className="h-full rounded-full bg-[#105666]" style={{ width: `${sectionProgress}%` }} /></div>
            <div className="space-y-1.5">
              {sections.map((section, index) => (
                <button key={section} onClick={() => setActiveSection(section)} className={`w-full rounded-xl px-2.5 py-2 flex items-center gap-2 text-left cursor-pointer min-w-0 ${activeSection === section ? 'bg-[#0A3323] text-[#F7F4D5]' : darkMode ? 'hover:bg-[#163A2E]' : 'hover:bg-[#FAF8F2]'}`}>
                  <span className={`w-6 h-6 rounded-full flex items-center justify-center text-[8px] font-bold shrink-0 ${activeSection === section ? 'bg-[#839958] text-white' : 'bg-[#839958]/15 text-[#839958]'}`}>{index + 1}</span>
                  <span className="text-[9px] font-bold flex-1 truncate">{section}</span>
                  {sectionCompletion[section] === 100 ? <CheckCircle2 className="w-3.5 h-3.5 text-[#839958] shrink-0" /> : <span className="text-[8px] opacity-45 shrink-0">{sectionCompletion[section]}%</span>}
                </button>
              ))}
            </div>

          </aside>

          {/* CENTER EDITOR */}
          <section className={`min-w-0 min-h-0 overflow-y-auto velora-scroll rounded-[24px] border p-4 ${darkMode ? 'bg-[#0D2D22] border-white/10' : 'bg-white/90 border-[#0A3323]/10'}`}>
            <div className="flex items-start justify-between gap-3 mb-4">
              <div className="min-w-0">
                <div className="flex items-center gap-2 min-w-0">
                  <span className="w-8 h-8 rounded-full bg-[#839958] text-white flex items-center justify-center text-[10px] font-bold shrink-0">{sections.indexOf(activeSection) + 1}</span>
                  <div className="min-w-0">
                    <h2 className={`text-lg font-serif font-bold truncate ${darkMode ? 'text-[#F7F4D5]' : 'text-[#0A3323]'}`}>{sectionTitle}</h2>
                    <p className={`text-[9px] mt-0.5 leading-relaxed whitespace-normal break-words ${darkMode ? 'text-[#CBD7D1]' : 'text-[#5B6E66]'}`}>{activeSection === 'Personal' ? 'These details appear at the top of your resume.' : `Build a stronger ${specialization} story in this section.`}</p>
                  </div>
                </div>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <span className="rounded-full bg-[#D3968C]/15 text-[#8a4e47] text-[8px] font-bold px-2 py-1">Section {sections.indexOf(activeSection) + 1} of {sections.length}</span>
                {activeSection === 'Summary' && <button onClick={generateSummary} className="rounded-xl bg-[#105666] text-white px-2.5 py-2 text-[8px] font-bold cursor-pointer shrink-0"><Sparkles className="w-3.5 h-3.5 inline mr-1" />AI Draft</button>}
              </div>
            </div>

            {activeSection === 'Personal' && <SectionCard darkMode={darkMode}>
              <div className="grid grid-cols-2 gap-3">
                <Input label="Full Name *" value={resume.fullName} onChange={v => updateResume('fullName', v)} placeholder="Your full name" darkMode={darkMode} icon={<User className="w-3.5 h-3.5" />} />
                <Input label="Email *" value={resume.email} onChange={v => updateResume('email', v)} placeholder="you@example.com" darkMode={darkMode} icon={<Mail className="w-3.5 h-3.5" />} />
                <Input label="Phone" value={resume.phone} onChange={v => updateResume('phone', v)} placeholder="+91 XXXXX XXXXX" darkMode={darkMode} icon={<Phone className="w-3.5 h-3.5" />} />
                <Input label="Location" value={resume.location} onChange={v => updateResume('location', v)} placeholder="City, Country" darkMode={darkMode} icon={<MapPin className="w-3.5 h-3.5" />} />
                <Input label="LinkedIn" value={resume.linkedin} onChange={v => updateResume('linkedin', v)} placeholder="linkedin.com/in/yourname" darkMode={darkMode} icon={<span className="font-black text-[7px]">in</span>} />
                <Input label="GitHub" value={resume.github} onChange={v => updateResume('github', v)} placeholder="github.com/yourusername" darkMode={darkMode} icon={<span className="font-black text-[7px]">GH</span>} />
                <Input label="Portfolio" value={resume.portfolio} onChange={v => updateResume('portfolio', v)} placeholder="yourportfolio.com" darkMode={darkMode} icon={<Globe className="w-3.5 h-3.5" />} />
                <Input label="Resume Title (Optional)" value={resume.title} onChange={v => updateResume('title', v)} placeholder={specialization} darkMode={darkMode} icon={<BriefcaseBusiness className="w-3.5 h-3.5" />} />
              </div>
              <div className={`mt-4 rounded-2xl border p-3.5 ${darkMode ? 'bg-[#163A2E] border-[#839958]/35' : 'bg-[#F7F4D5] border-[#839958]/35'}`}>
                <div className="flex gap-2.5">
                  <div className={`w-8 h-8 rounded-xl flex items-center justify-center shrink-0 ${darkMode ? 'bg-[#D3968C]/22' : 'bg-[#D3968C]/25'}`}><Lightbulb className="w-4 h-4 text-[#D3968C]" /></div>
                  <div className="min-w-0 flex-1">
                    <div className={`text-[9px] font-bold ${darkMode ? 'text-[#F7F4D5]' : 'text-[#0A3323]'}`}>AI Suggestion</div>
                    <div className={`text-[8.5px] mt-1 leading-[1.55] font-medium ${darkMode ? 'text-[#F7F4D5]/90' : 'text-[#0A3323]/90'}`}>Use clean, clickable links for LinkedIn, GitHub and your portfolio. Keep the target title aligned with the role you want.</div>
                    <button onClick={() => setShowWhy(true)} className={`mt-2 text-[8.5px] font-bold cursor-pointer ${darkMode ? 'text-[#B9C98D] hover:text-[#F7F4D5]' : 'text-[#105666] hover:text-[#0A3323]'}`}>Show me why →</button>
                  </div>
                </div>
              </div>
            </SectionCard>}

            {activeSection === 'Summary' && <SectionCard darkMode={darkMode}><TextArea label="Professional Summary" value={resume.summary} onChange={v => updateResume('summary', v)} placeholder="Write a concise 3–4 line summary focused on role, strengths and impact..." rows={10} darkMode={darkMode} /><div className={`mt-3 rounded-xl p-3 border text-[9px] ${darkMode ? 'bg-[#105666]/20 border-[#9EC6CC]/20 text-[#D7E1DB]' : 'bg-[#105666]/8 border-[#105666]/14 text-[#40594F]'}`}><span className={`font-bold ${darkMode ? 'text-[#B9C98D]' : 'text-[#105666]'}`}>Role focus:</span> {roleData.focus.join(' · ')}</div></SectionCard>}

            {activeSection === 'Education' && <CollectionSection darkMode={darkMode} title="Education" helper="Add degrees, institutions, dates and scores." button="Add Education" onAdd={() => setResume(prev => ({ ...prev, education: [...prev.education, newEducation()] }))} empty="No education added yet.">{resume.education.map(item => <Card key={item.id} darkMode={darkMode}><div className="flex gap-3 min-w-0"><div className="grid grid-cols-2 gap-3 flex-1 min-w-0"><Input label="Degree / Program" value={item.degree} onChange={v => setResume(p => ({ ...p, education: p.education.map(x => x.id === item.id ? { ...x, degree: v } : x) }))} placeholder="B.E. Computer Science" darkMode={darkMode} icon={<GraduationCap className="w-3.5 h-3.5" />} /><Input label="Institution" value={item.institution} onChange={v => setResume(p => ({ ...p, education: p.education.map(x => x.id === item.id ? { ...x, institution: v } : x) }))} placeholder="College / University" darkMode={darkMode} /><Input label="Year" value={item.year} onChange={v => setResume(p => ({ ...p, education: p.education.map(x => x.id === item.id ? { ...x, year: v } : x) }))} placeholder="2023 – 2027" darkMode={darkMode} /><Input label="CGPA / Score" value={item.score} onChange={v => setResume(p => ({ ...p, education: p.education.map(x => x.id === item.id ? { ...x, score: v } : x) }))} placeholder="8.60 / 10" darkMode={darkMode} /></div><IconButton onClick={() => setResume(p => ({ ...p, education: p.education.filter(x => x.id !== item.id) }))}><Trash2 className="w-3.5 h-3.5" /></IconButton></div></Card>)}</CollectionSection>}

            {activeSection === 'Experience' && <CollectionSection darkMode={darkMode} title="Experience" helper="Internships, jobs, freelance and relevant practical roles." button="Add Experience" onAdd={() => setResume(prev => ({ ...prev, experience: [...prev.experience, newExperience()] }))} empty="No experience added yet.">{resume.experience.map(item => <Card key={item.id} darkMode={darkMode}><div className="flex gap-3 min-w-0"><div className="flex-1 space-y-3 min-w-0"><div className="grid grid-cols-2 gap-3"><Input label="Role" value={item.role} onChange={v => setResume(p => ({ ...p, experience: p.experience.map(x => x.id === item.id ? { ...x, role: v } : x) }))} placeholder="Frontend Intern" darkMode={darkMode} /><Input label="Company" value={item.company} onChange={v => setResume(p => ({ ...p, experience: p.experience.map(x => x.id === item.id ? { ...x, company: v } : x) }))} placeholder="Company name" darkMode={darkMode} /><Input label="Duration" value={item.duration} onChange={v => setResume(p => ({ ...p, experience: p.experience.map(x => x.id === item.id ? { ...x, duration: v } : x) }))} placeholder="Jun 2026 – Aug 2026" darkMode={darkMode} /></div><div><div className="flex items-center justify-between mb-2"><span className="text-[8px] uppercase tracking-[.12em] font-bold opacity-45">Achievement bullets</span><button onClick={() => setResume(p => ({ ...p, experience: p.experience.map(x => x.id === item.id ? { ...x, points: [...x.points, ''] } : x) }))} className="text-[8px] text-[#105666] font-bold cursor-pointer">+ Add bullet</button></div>{item.points.map((point,index)=><div key={index} className="flex gap-2 mb-2"><span className="w-1.5 h-1.5 rounded-full bg-[#D3968C] mt-2.5 shrink-0"/><input value={point} onChange={e => setResume(p => ({ ...p, experience: p.experience.map(x => x.id === item.id ? { ...x, points: x.points.map((pt,i) => i===index ? e.target.value : pt) } : x) }))} placeholder="Built a responsive dashboard used by..." className={`flex-1 rounded-xl border px-3 py-2 text-[9px] outline-none ${darkMode ? 'bg-[#0D2D22] border-white/10 text-white' : 'bg-white border-[#0A3323]/10'}`} /></div>)}</div></div><IconButton onClick={() => setResume(p => ({ ...p, experience: p.experience.filter(x => x.id !== item.id) }))}><Trash2 className="w-3.5 h-3.5" /></IconButton></div></Card>)}</CollectionSection>}

            {activeSection === 'Projects' && <CollectionSection darkMode={darkMode} title="Projects" helper={`Highlight projects relevant to ${roleData.roles[0] || specialization}. Imported resume project bullets are placed here automatically so you can edit them individually.`} button="Add Project" onAdd={() => setResume(prev => ({ ...prev, projects: [...prev.projects, newProject()] }))} empty="No projects added yet.">
              {resume.projects.map(item => {
                const points = item.points?.length ? item.points : [''];
                return (
                  <Card key={item.id} darkMode={darkMode}>
                    <div className="flex gap-3 min-w-0">
                      <div className="flex-1 space-y-3 min-w-0">
                        <div className="grid grid-cols-2 gap-3 min-w-0">
                          <Input label="Project name" value={item.name} onChange={v => setResume(p => ({ ...p, projects: p.projects.map(x => x.id === item.id ? { ...x, name: v } : x) }))} placeholder="Project title" darkMode={darkMode} />
                          <Input label="Technologies" value={item.tech} onChange={v => setResume(p => ({ ...p, projects: p.projects.map(x => x.id === item.id ? { ...x, tech: v } : x) }))} placeholder="React, TypeScript, Next.js" darkMode={darkMode} />
                        </div>

                        <div>
                          <div className="flex items-center justify-between mb-2">
                            <span className="text-[8px] uppercase tracking-[.12em] font-bold opacity-55">Project bullets</span>
                            <button
                              type="button"
                              onClick={() => setResume(p => ({
                                ...p,
                                projects: p.projects.map(x => x.id === item.id ? { ...x, points: [...(x.points?.length ? x.points : ['']), ''] } : x),
                              }))}
                              className="text-[8px] text-[#105666] font-bold cursor-pointer"
                            >
                              + Add bullet
                            </button>
                          </div>

                          {points.map((point, index) => (
                            <div key={`${item.id}-point-${index}`} className="flex gap-2 mb-2">
                              <span className="w-1.5 h-1.5 rounded-full bg-[#D3968C] mt-2.5 shrink-0" />
                              <input
                                value={point}
                                onChange={e => setResume(p => ({
                                  ...p,
                                  projects: p.projects.map(x => {
                                    if (x.id !== item.id) return x;
                                    const nextPoints = [...(x.points?.length ? x.points : [''])];
                                    nextPoints[index] = e.target.value;
                                    return { ...x, points: nextPoints, description: nextPoints.filter(Boolean).join('\n') };
                                  }),
                                }))}
                                placeholder={index === 0 ? 'Built a location-aware journaling platform...' : 'Describe what you built, implemented, or improved...'}
                                className={`flex-1 rounded-xl border px-3 py-2 text-[9px] outline-none ${darkMode ? 'bg-[#0D2D22] border-white/10 text-white placeholder:text-white/30' : 'bg-white border-[#0A3323]/10 text-[#17362B] placeholder:text-[#17362B]/35'}`}
                              />
                              {points.length > 1 && (
                                <button
                                  type="button"
                                  onClick={() => setResume(p => ({
                                    ...p,
                                    projects: p.projects.map(x => x.id === item.id ? {
                                      ...x,
                                      points: x.points.filter((_, pointIndex) => pointIndex !== index),
                                      description: x.points.filter((_, pointIndex) => pointIndex !== index).filter(Boolean).join('\n'),
                                    } : x),
                                  }))}
                                  className={`w-8 h-8 rounded-xl border flex items-center justify-center cursor-pointer shrink-0 ${darkMode ? 'border-white/10 text-white/65 hover:bg-white/5' : 'border-[#0A3323]/10 text-[#17362B]/55 hover:bg-[#FAF8F2]'}`}
                                  aria-label="Remove project bullet"
                                >
                                  <X className="w-3.5 h-3.5" />
                                </button>
                              )}
                            </div>
                          ))}
                        </div>

                        <TextArea
                          label="Impact / result (optional)"
                          value={item.impact}
                          onChange={v => setResume(p => ({ ...p, projects: p.projects.map(x => x.id === item.id ? { ...x, impact: v } : x) }))}
                          placeholder="Add a measurable outcome only if your resume states one..."
                          rows={3}
                          darkMode={darkMode}
                        />
                      </div>
                      <IconButton onClick={() => setResume(p => ({ ...p, projects: p.projects.filter(x => x.id !== item.id) }))}>
                        <Trash2 className="w-3.5 h-3.5" />
                      </IconButton>
                    </div>
                  </Card>
                );
              })}
            </CollectionSection>}

            {activeSection === 'Skills' && (
              <SectionCard darkMode={darkMode}>
                <div className="flex items-center justify-between gap-3 mb-3">
                  <div className="min-w-0">
                    <h3 className={`text-sm font-bold ${darkMode ? 'text-[#F7F4D5]' : 'text-[#17362B]'}`}>Skills</h3>
                    <p className={`text-[8px] mt-1 leading-relaxed ${darkMode ? 'text-[#CBD7D1]' : 'text-[#5B6E66]'}`}>
                      Profile skills are imported automatically. Add role-specific skills without duplicating existing ones.
                    </p>
                  </div>
                  <PrimaryButton
                    label="Add Skill"
                    onClick={() => setResume(p => ({ ...p, skills: [...p.skills, ''] }))}
                    icon={<Plus className="w-3.5 h-3.5" />}
                    darkMode={darkMode}
                  />
                </div>

                {resume.skills.length > 0 ? (
                  <div className="space-y-3">
                    {SKILL_GROUP_ORDER.map(groupLabel => {
                      const entries = resume.skills
                        .map((skill, index) => ({ skill, index }))
                        .filter(entry => entry.skill.trim() && getSkillCategory(entry.skill) === groupLabel);
                      if (!entries.length) return null;
                      return (
                        <div key={groupLabel} className={`rounded-2xl border p-3 min-w-0 ${darkMode ? 'bg-[#0D2D22] border-white/10' : 'bg-white border-[#17362B]/10'}`}>
                          <div className="flex items-center gap-2 min-w-0">
                            {editingSkillGroup === groupLabel ? (
                              <>
                                <input
                                  autoFocus
                                  value={skillGroupLabelDraft}
                                  onChange={event => setSkillGroupLabelDraft(event.target.value)}
                                  onKeyDown={event => {
                                    if (event.key === 'Enter') saveSkillGroupLabel(groupLabel);
                                    if (event.key === 'Escape') setEditingSkillGroup(null);
                                  }}
                                  aria-label={`Rename ${groupLabel} skill group`}
                                  className={`min-w-0 flex-1 rounded-lg border px-2 py-1 text-[8.5px] font-bold outline-none ${darkMode ? 'bg-[#0D2D22] border-white/15 text-[#F7F4D5]' : 'bg-white border-[#105666]/20 text-[#105666]'}`}
                                />
                                <button type="button" onClick={() => saveSkillGroupLabel(groupLabel)} aria-label="Save skill group name" className="text-[#78945A] p-1 cursor-pointer"><Check className="w-3.5 h-3.5" /></button>
                                <button type="button" onClick={() => setEditingSkillGroup(null)} aria-label="Cancel skill group rename" className="text-[#B96F67] p-1 cursor-pointer"><X className="w-3.5 h-3.5" /></button>
                              </>
                            ) : (
                              <>
                                <div className={`text-[8.5px] font-extrabold uppercase tracking-[.08em] min-w-0 break-words ${darkMode ? 'text-[#B9C98D]' : 'text-[#105666]'}`}>{resume.skillGroupLabels?.[groupLabel]?.trim() || groupLabel}</div>
                                <button type="button" onClick={() => { setEditingSkillGroup(groupLabel); setSkillGroupLabelDraft(resume.skillGroupLabels?.[groupLabel] || groupLabel); }} aria-label={`Edit ${groupLabel} caption`} title="Rename this skill group" className={`p-1 rounded-md cursor-pointer shrink-0 ${darkMode ? 'text-[#B9C98D] hover:bg-white/5' : 'text-[#105666] hover:bg-[#EEF3F0]'}`}><Pencil className="w-3 h-3" /></button>
                              </>
                            )}
                          </div>
                          <div className="mt-2 grid grid-cols-1 md:grid-cols-2 gap-2">
                            {entries.map(({ skill, index }) => (
                              <div key={index} className={`min-w-0 flex items-center gap-2 rounded-xl border p-1.5 ${darkMode ? 'bg-[#163A2E] border-white/10' : 'bg-[#FAF8F2] border-[#17362B]/10'}`}>
                                <input value={skill} onChange={e => setResume(p => ({ ...p, skills: p.skills.map((x, i) => i === index ? e.target.value : x) }))} className={`min-w-0 flex-1 rounded-lg bg-transparent px-2.5 py-2 text-[10px] outline-none ${darkMode ? 'text-[#F7F4D5] placeholder:text-[#B8C5BD]/65' : 'text-[#17362B] placeholder:text-[#718078]'}`} placeholder="e.g. React" />
                                <button type="button" aria-label={`Remove skill ${skill || index + 1}`} onClick={() => setResume(p => ({ ...p, skills: p.skills.filter((_, i) => i !== index) }))} className={`w-8 h-8 shrink-0 rounded-lg flex items-center justify-center border cursor-pointer ${darkMode ? 'border-[#D3968C]/35 text-[#F1B3A7]' : 'border-[#D3968C]/30 text-[#B96F67]'}`}><X className="w-3.5 h-3.5" /></button>
                              </div>
                            ))}
                          </div>
                        </div>
                      );
                    })}
                    {resume.skills.some(skill => !skill.trim()) && (
                      <div className={`rounded-2xl border p-3 ${darkMode ? 'bg-[#0D2D22] border-white/10' : 'bg-white border-[#17362B]/10'}`}>
                        <div className={`text-[8.5px] font-extrabold uppercase tracking-[.08em] ${darkMode ? 'text-[#B9C98D]' : 'text-[#105666]'}`}>New Skills</div>
                        {resume.skills.map((skill, index) => !skill.trim() ? (
                          <input key={index} value={skill} onChange={e => setResume(p => ({ ...p, skills: p.skills.map((x, i) => i === index ? e.target.value : x) }))} placeholder="e.g. React" className={`mt-2 w-full rounded-xl border px-3 py-2.5 text-[10px] outline-none ${darkMode ? 'bg-[#163A2E] border-white/10 text-[#F7F4D5]' : 'bg-[#FAF8F2] border-[#17362B]/10 text-[#17362B]'}`} />
                        ) : null)}
                      </div>
                    )}
                  </div>
                ) : (
                  <div className={`rounded-xl border border-dashed p-6 text-center ${
                    darkMode
                      ? 'border-white/12 bg-[#0D2D22] text-[#CBD7D1]'
                      : 'border-[#17362B]/12 bg-white text-[#5B6E66]'
                  }`}>
                    <div className="text-[9px] font-bold">No skills added yet.</div>
                    <div className="text-[8px] mt-1">Use “Add Skill” to add one.</div>
                  </div>
                )}
              </SectionCard>
            )}

            {activeSection === 'Certifications' && <CollectionSection darkMode={darkMode} title="Certifications" helper="Add certification name, issuer and completion date." button="Add Certification" onAdd={() => setResume(p => ({ ...p, certifications:[...p.certifications, newCertification()] }))} empty="No certifications added yet.">{resume.certifications.map(item=><div key={item.id} className="flex gap-3 min-w-0"><div className="grid grid-cols-3 gap-3 flex-1 min-w-0"><Input label="Certification" value={item.name} onChange={v => setResume(p => ({ ...p, certifications:p.certifications.map(x => x.id === item.id ? { ...x, name: v } : x) }))} placeholder="Certification name" darkMode={darkMode} icon={<Award className="w-3.5 h-3.5" />} /><Input label="Issuer" value={item.issuer} onChange={v => setResume(p => ({ ...p, certifications:p.certifications.map(x => x.id === item.id ? { ...x, issuer: v } : x) }))} placeholder="Issuer / Organization" darkMode={darkMode} /><Input label="Completed" value={item.date} onChange={v => setResume(p => ({ ...p, certifications:p.certifications.map(x => x.id === item.id ? { ...x, date: v } : x) }))} placeholder="2025 or Dec 2025" darkMode={darkMode} /></div><IconButton onClick={() => setResume(p => ({ ...p, certifications:p.certifications.filter(x => x.id !== item.id) }))}><X className="w-3.5 h-3.5" /></IconButton></div>)}</CollectionSection>}

            {activeSection === 'Additional' && <CollectionSection darkMode={darkMode} title="Achievements & Additional" helper="Add achievements, awards, leadership, links, or other relevant proof." button="Add Achievement" onAdd={() => setResume(p => ({ ...p, achievements:[...p.achievements,''] }))} empty="No additional achievements yet.">{resume.achievements.map((item,index)=><div key={index} className="flex gap-2 min-w-0"><input value={item} onChange={e => setResume(p => ({ ...p, achievements:p.achievements.map((x,i)=>i===index?e.target.value:x) }))} placeholder="Award, leadership, achievement..." className={`flex-1 rounded-xl border px-3 py-2.5 text-[9px] outline-none ${darkMode ? 'bg-[#0D2D22] border-white/10' : 'bg-white border-[#0A3323]/10'}`} /><IconButton onClick={() => setResume(p => ({ ...p, achievements:p.achievements.filter((_,i)=>i!==index) }))}><X className="w-3.5 h-3.5" /></IconButton></div>)}</CollectionSection>}

            <div className="mt-5 flex items-center justify-between border-t border-current/10 pt-3"><button onClick={() => setActiveSection(sections[Math.max(0, sections.indexOf(activeSection)-1)])} className={`text-[9px] font-bold flex items-center gap-1 cursor-pointer ${darkMode ? 'text-[#F7F4D5]/75 hover:text-[#F7F4D5]' : 'text-[#0A3323]/65 hover:text-[#0A3323]'}`}><ChevronLeft className="w-3.5 h-3.5" />Previous</button><button onClick={openSectionPreview} className={`rounded-full px-4 py-2 text-[9px] font-bold cursor-pointer flex items-center gap-1 ${darkMode ? 'bg-[#839958] text-[#071F15] hover:bg-[#95AA68]' : 'bg-[#105666] text-white hover:bg-[#0d4a59]'}`}><Eye className="w-3.5 h-3.5" />Review & Continue<ArrowRight className="w-3.5 h-3.5" /></button></div>
          </section>

          {/* RIGHT INTELLIGENCE COLUMN: Strict width and min-w-0 safety to stop cut-offs */}
          <aside className="min-w-0 min-h-0 overflow-y-auto velora-scroll space-y-3 pr-1 pb-1">
            <section
              className={`w-full rounded-[22px] border p-4 overflow-hidden min-w-0 ${
                darkMode
                  ? 'bg-[#0D2D22] border-white/12'
                  : 'bg-[#FFFDF8] border-[#0A3323]/12'
              }`}
            >
              <div className="flex items-center justify-between gap-3">
                <div className={`text-[13px] font-bold flex items-center gap-2 ${darkMode ? 'text-[#F7F4D5]' : 'text-[#17362B]'}`}>
                  <WandSparkles className="w-4 h-4 text-[#D3968C] shrink-0" />
                  <span>AI Career Recommendations</span>
                </div>
                <span className={`text-[8px] rounded-full px-2 py-1 font-bold ${darkMode ? 'bg-[#D3968C]/20 text-[#F7F4D5]' : 'bg-[#D3968C]/18 text-[#7D453F]'}`}>GEMINI</span>
              </div>

              {!aiResult && !aiLoading && !aiError && (
                <div className={`mt-3 rounded-2xl border p-4 ${darkMode ? 'bg-[#163A2E] border-white/10' : 'bg-[#F7F4D5] border-[#839958]/25'}`}>
                  <div className={`text-[10px] leading-relaxed ${darkMode ? 'text-[#D7E1DB]' : 'text-[#40594F]'}`}>
                    Click analyze to compare your profile, current resume and selected role.
                  </div>
                  <button
                    onClick={analyzeWithAI}
                    className="mt-3 rounded-xl bg-[#D3968C] hover:bg-[#c9877d] text-[#17362B] px-3.5 py-2.5 text-[9px] font-bold cursor-pointer flex items-center gap-1.5"
                  >
                    <Sparkles className="w-3.5 h-3.5" />
                    Analyze my resume
                  </button>
                </div>
              )}

              {aiLoading && (
                <div className={`mt-3 rounded-2xl border p-5 text-center ${darkMode ? 'bg-[#163A2E] border-white/10' : 'bg-[#F7F4D5] border-[#839958]/25'}`}>
                  <RefreshCw className="w-5 h-5 mx-auto text-[#D3968C] animate-spin" />
                  <div className={`text-[10px] font-bold mt-2 ${darkMode ? 'text-[#F7F4D5]' : 'text-[#17362B]'}`}>Analyzing your resume...</div>
                  <div className={`text-[9px] mt-1 ${darkMode ? 'text-[#D7E1DB]' : 'text-[#52665D]'}`}>Matching only the skills and keywords you still need.</div>
                </div>
              )}

              {aiError && (
                <div className={`mt-3 rounded-2xl border p-3 ${darkMode ? 'bg-[#3A2424] border-[#D3968C]/30' : 'bg-[#FFF3EF] border-[#D3968C]/35'}`}>
                  <div className="flex items-start gap-2">
                    <AlertCircle className="w-4 h-4 text-[#D3968C] shrink-0" />
                    <div className="min-w-0">
                      <div className={`text-[9px] font-bold ${darkMode ? 'text-white' : 'text-[#17362B]'}`}>AI analysis could not be completed</div>
                      <div className={`text-[8.5px] mt-1 leading-relaxed break-words ${darkMode ? 'text-[#D7E1DB]' : 'text-[#52665D]'}`}>{aiError}</div>
                      <button onClick={analyzeWithAI} className={`mt-2 text-[8.5px] font-bold cursor-pointer ${darkMode ? 'text-[#B9C98D]' : 'text-[#105666]'}`}>Try again →</button>
                    </div>
                  </div>
                </div>
              )}

              {aiResult && !aiLoading && (
                <div className="mt-4 space-y-4">
                  {aiResult.summarySuggestion && (
                    <div className={`rounded-2xl border p-3 min-w-0 ${darkMode ? 'bg-[#163A2E] border-[#B9C98D]/20' : 'bg-[#F7F4D5] border-[#839958]/25'}`}>
                      <div className={`text-[9px] font-extrabold uppercase tracking-[.09em] ${darkMode ? 'text-[#B9C98D]' : 'text-[#105666]'}`}>AI Summary Suggestion</div>
                      <p className={`mt-2 text-[8.5px] leading-[1.65] break-words ${darkMode ? 'text-[#F7F4D5]/90' : 'text-[#17362B]'}`}>{aiResult.summarySuggestion}</p>
                      <button type="button" onClick={() => { updateResume('summary', aiResult.summarySuggestion || ''); setActiveSection('Summary'); setSaveMessage('AI summary added to Resume Builder'); window.setTimeout(() => setSaveMessage(''), 1600); }} className={`mt-2 rounded-xl px-3 py-2 text-[8px] font-bold cursor-pointer ${darkMode ? 'bg-[#839958] text-[#071F15]' : 'bg-[#0A3323] text-[#F7F4D5]'}`}>Use this summary</button>
                    </div>
                  )}
                  <div>
                    <div className={`text-[10px] font-extrabold uppercase tracking-[.09em] ${darkMode ? 'text-[#B9C98D]' : 'text-[#105666]'}`}>Skills to Consider</div>
                    <div className="grid grid-cols-2 gap-2 mt-2">
                      {[
                        {
                          title: 'Technical Skills',
                          items: aiResult.technicalSkills,
                          tone: darkMode ? 'bg-[#163A2E] border-[#9EC6CC]/20' : 'bg-[#EEF3F0] border-[#105666]/18',
                          titleTone: darkMode ? 'text-[#B9C98D]' : 'text-[#105666]',
                        },
                        {
                          title: 'Professional Skills',
                          items: aiResult.professionalSkills,
                          tone: darkMode ? 'bg-[#2A2221] border-[#D3968C]/25' : 'bg-[#FFF3EF] border-[#D3968C]/30',
                          titleTone: darkMode ? 'text-[#F0B4A8]' : 'text-[#8A4E47]',
                        },
                      ].map(group => (
                        <div key={group.title} className={`rounded-2xl border p-3 min-w-0 ${group.tone}`}>
                          <div className={`text-[9px] font-extrabold ${group.titleTone}`}>{group.title}</div>
                          <div className="mt-2 space-y-1.5">
                            {group.items.length > 0 ? group.items.map(skill => (
                              <button
                                key={skill}
                                onClick={() => addRecommendedSkill(skill)}
                                className={`w-full rounded-xl border px-2.5 py-2.5 text-[9px] font-bold cursor-pointer transition text-left min-w-0 ${
                                  darkMode
                                    ? 'bg-[#0D2D22] border-white/10 text-[#F7F4D5] hover:border-[#B9C98D]/45 hover:bg-[#105666]/35'
                                    : 'bg-white border-[#17362B]/10 text-[#17362B] hover:border-[#839958]/45 hover:bg-[#F7F4D5]'
                                }`}
                                title={`Add ${skill} to Resume Builder Skills`}
                              >
                                <span className="flex items-center justify-between gap-2">
                                  <span className="truncate">{skill}</span>
                                  <Plus className="w-3.5 h-3.5 shrink-0" />
                                </span>
                              </button>
                            )) : (
                              <div className={`text-[8.5px] font-medium py-1 ${darkMode ? 'text-[#D7E1DB]/75' : 'text-[#52665D]'}`}>No new suggestions.</div>
                            )}
                          </div>
                        </div>
                      ))}
                    </div>
                    <div className={`mt-2 text-[8.5px] font-medium ${darkMode ? 'text-[#D7E1DB]/80' : 'text-[#52665D]'}`}>Click a skill to add it to your editable Skills section.</div>
                  </div>

                  {aiResult.recommendedTools.length > 0 && (
                    <div>
                      <div className={`text-[10px] font-extrabold uppercase tracking-[.09em] ${darkMode ? 'text-[#B9C98D]' : 'text-[#105666]'}`}>Recommended Tools</div>
                      <div className="flex flex-wrap gap-2 mt-2">
                        {aiResult.recommendedTools.map(tool => (
                          <span key={tool} className={`rounded-full px-2.5 py-1.5 border text-[8.5px] font-bold ${darkMode ? 'bg-[#105666]/25 border-[#9EC6CC]/20 text-[#F7F4D5]' : 'bg-[#105666]/8 border-[#105666]/18 text-[#105666]'}`}>{tool}</span>
                        ))}
                      </div>
                    </div>
                  )}

                  <div>
                    <div className={`text-[10px] font-extrabold uppercase tracking-[.09em] ${darkMode ? 'text-[#B9C98D]' : 'text-[#105666]'}`}>Missed Resume Keywords</div>
                    <div className="grid grid-cols-2 gap-2 mt-2">
                      {(Object.keys(aiResult.missedResumeKeywords) as (keyof MissedResumeKeywords)[]).map(section => {
                        const keywords = aiResult.missedResumeKeywords[section] ?? [];
                        if (!keywords.length) return null;
                        return (
                          <div key={section} className={`rounded-xl border p-2.5 min-w-0 ${darkMode ? 'bg-[#163A2E] border-white/10' : 'bg-[#F8F6EF] border-[#17362B]/10'}`}>
                            <div className={`text-[8.5px] font-bold ${darkMode ? 'text-[#F0F4ED]' : 'text-[#17362B]'}`}>{section}</div>
                            <div className="flex flex-wrap gap-1.5 mt-2">
                              {keywords.map(keyword => (
                                <span key={keyword} className={`rounded-full px-2 py-1 border text-[7.8px] font-semibold ${darkMode ? 'bg-[#0D2D22] border-white/10 text-[#D7E1DB]' : 'bg-white border-[#17362B]/10 text-[#40594F]'}`}>{keyword}</span>
                              ))}
                            </div>
                          </div>
                        );
                      })}
                    </div>
                    {!(['Personal', 'Summary', 'Education', 'Experience', 'Projects', 'Skills', 'Certifications', 'Additional'] as (keyof MissedResumeKeywords)[]).some(section => (aiResult.missedResumeKeywords[section] ?? []).length > 0) && (
                      <div className={`mt-2 text-[8.5px] leading-relaxed ${darkMode ? 'text-[#D7E1DB]/75' : 'text-[#52665D]'}`}>
                        {hasUserEnteredResumeContent(resume)
                          ? 'No missed keywords detected in the current sections. You can re-analyze after updating your resume or target role.'
                          : 'Add your summary, skills, education, projects or experience to discover missing keywords for your selected role.'}
                      </div>
                    )}
                  </div>

                  <button
                    onClick={analyzeWithAI}
                    className={`w-full rounded-xl border py-2.5 text-[8.5px] font-bold cursor-pointer ${darkMode ? 'border-white/15 text-[#B9C98D] hover:bg-white/5' : 'border-[#105666]/20 text-[#105666] hover:bg-[#F7F4D5]'}`}
                  >
                    <RefreshCw className="w-3.5 h-3.5 inline mr-1" />
                    Re-analyze with AI
                  </button>
                </div>
              )}
            </section>

            <section className={`w-full rounded-[22px] border p-3.5 overflow-hidden min-w-0 ${darkMode ? 'bg-[#0D2D22] border-white/10' : 'bg-[#FFFDF8] border-[#0A3323]/10'}`}>
              <div className="flex items-center justify-between gap-3 min-w-0">
                <div className={`text-[10.5px] font-bold flex items-center gap-1.5 min-w-0 ${darkMode ? 'text-[#F7F4D5]' : 'text-[#0A3323]'}`}>
                  <WandSparkles className="w-4 h-4 text-[#D3968C] shrink-0" />
                  <span className="truncate">AI Impact Rewrite</span>
                </div>
                <span className={`text-[7.5px] rounded-full px-2 py-1 font-bold shrink-0 ${darkMode ? 'bg-[#D3968C]/20 text-[#F7F4D5]' : 'bg-[#D3968C]/20 text-[#8a4e47]'}`}>AI</span>
              </div>
              <div className={`rounded-2xl border mt-3 p-3.5 min-w-0 ${darkMode ? 'bg-[#163A2E] border-white/10' : 'bg-[#F7F4D5] border-[#839958]/25'}`}>
                <div className={`text-[8.5px] leading-[1.55] font-medium ${darkMode ? 'text-[#F7F4D5]/90' : 'text-[#0A3323]/90'}`}>Turn a weak bullet, project description, or summary into clearer, impact-focused writing.</div>
                {rewrite ? (
                  <div className="mt-3 space-y-2 min-w-0">
                    <div className={`text-[7.5px] font-bold uppercase tracking-[.08em] ${darkMode ? 'text-[#F7F4D5]/70' : 'text-[#0A3323]/55'}`}>Current</div>
                    <div className={`text-[8.5px] p-2.5 rounded-xl border break-words leading-relaxed min-w-0 ${darkMode ? 'bg-[#0D2D22] border-white/10 text-[#F7F4D5]' : 'bg-white border-[#0A3323]/10 text-[#0A3323]'}`}>{rewrite.source}</div>
                    <div className={`text-[7.5px] font-bold uppercase tracking-[.08em] ${darkMode ? 'text-[#B9C98D]' : 'text-[#105666]'}`}>Velora upgrade</div>
                    <div className={`text-[8.5px] p-2.5 rounded-xl border leading-relaxed break-words min-w-0 ${darkMode ? 'bg-[#F7F4D5] text-[#071F15] border-[#B9C98D]/30' : 'bg-[#F7F4D5] text-[#0A3323] border-[#839958]/25'}`}>{rewrite.improved}</div>
                    <div className="grid grid-cols-[1fr_auto_auto] gap-2 mt-2 min-w-0">
                      <button onClick={applyRewrite} className={`min-w-0 rounded-xl py-2 text-[8px] font-bold cursor-pointer flex items-center justify-center gap-1 px-2 ${darkMode ? 'bg-[#839958] text-[#071F15] hover:bg-[#95AA68]' : 'bg-[#0A3323] text-[#F7F4D5] hover:bg-[#105666]'}`}><Check className="w-3 h-3 shrink-0" /><span className="truncate">Accept</span></button>
                      <button onClick={() => setShowWhy(true)} className={`rounded-xl border px-2 py-2 text-[8px] font-bold cursor-pointer shrink-0 ${darkMode ? 'border-white/15 text-[#F7F4D5] hover:bg-white/5' : 'border-[#0A3323]/12 text-[#0A3323] hover:bg-[#FAF8F2]'}`}><CircleHelp className="w-3 h-3 inline mr-1" />Why?</button>
                      <button onClick={undoRewrite} className={`rounded-xl border px-2 py-2 text-[8px] font-bold cursor-pointer shrink-0 ${darkMode ? 'border-white/15 text-[#F7F4D5] hover:bg-white/5' : 'border-[#0A3323]/12 text-[#0A3323] hover:bg-[#FAF8F2]'}`}><RotateCcw className="w-3 h-3 inline mr-1" />Undo</button>
                    </div>
                  </div>
                ) : (
                  <button onClick={runRewrite} className="mt-3 rounded-xl bg-[#D3968C] hover:bg-[#c9877d] text-[#0A3323] px-3 py-2 text-[8px] font-bold cursor-pointer transition flex items-center gap-1.5"><Sparkles className="w-3.5 h-3.5 shrink-0" /><span>Generate upgrade</span></button>
                )}
              </div>
            </section>

            <section className={`w-full rounded-[22px] border p-3.5 overflow-hidden min-w-0 ${darkMode ? 'bg-[#0D2D22] border-white/10' : 'bg-[#F6F2E8] border-[#839958]/25'}`}>
              <div className="flex items-start justify-between gap-3 min-w-0">
                <div className="min-w-0 flex-1">
                  <div className={`text-[10.5px] font-bold flex items-center gap-1.5 min-w-0 ${darkMode ? 'text-[#F7F4D5]' : 'text-[#0A3323]'}`}><FileText className={`w-4 h-4 shrink-0 ${darkMode ? 'text-[#9EC6CC]' : 'text-[#105666]'}`} /><span className="truncate">Resume Versions</span></div>
                  <p className={`text-[8px] mt-1.5 leading-relaxed font-medium truncate ${darkMode ? 'text-[#F7F4D5]/80' : 'text-[#0A3323]/80'}`}>Keep different copies for different target roles.</p>
                </div>
                <button onClick={openNewVersionDialog} aria-label="Create resume version" className={`w-8 h-8 rounded-lg flex items-center justify-center cursor-pointer shrink-0 ${darkMode ? 'bg-[#105666] text-[#F7F4D5] hover:bg-[#176d80]' : 'bg-[#105666] text-white hover:bg-[#0d4a59]'}`}><Plus className="w-4 h-4" /></button>
              </div>

              <div className="mt-3 space-y-2 min-w-0">
                {versions.length ? versions.slice(0, 4).map((version, index) => (
                  <div key={version.id} className={`w-full min-w-0 rounded-2xl p-2.5 flex items-center gap-2 text-left border transition ${version.id === activeVersionId ? (darkMode ? 'border-[#B9C98D]/45 bg-[#839958] text-[#071F15] shadow-sm' : 'border-[#839958]/45 bg-[#E8EED7] text-[#0A3323] shadow-sm') : darkMode ? 'border-white/10 bg-[#163A2E] text-[#F7F4D5] hover:border-[#B9C98D]/35 hover:bg-[#1B4537]' : 'border-[#0A3323]/10 bg-white/85 text-[#0A3323] hover:bg-[#FFFDF8] hover:border-[#839958]/30'}`}>
                    <button type="button" onClick={() => switchVersion(version.id)} className="flex flex-1 min-w-0 items-center gap-2.5 text-left cursor-pointer">
                      <div className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ${index === 0 ? (darkMode ? 'bg-[#105666] text-[#F7F4D5]' : 'bg-[#0A3323] text-[#F7F4D5]') : index === 1 ? (darkMode ? 'bg-[#D3968C]/25 text-[#F7F4D5]' : 'bg-[#D3968C]/20 text-[#8a4e47]') : (darkMode ? 'bg-[#839958]/20 text-[#B9C98D]' : 'bg-[#105666]/12 text-[#105666]')}`}><FileText className="w-3.5 h-3.5" /></div>
                      <div className="min-w-0 flex-1">
                        <div className="text-[8.8px] font-bold truncate leading-tight">{version.name}</div>
                        <div className={`text-[7.8px] mt-0.5 truncate leading-relaxed font-medium ${darkMode ? 'text-[#F7F4D5]/75' : 'text-[#0A3323]/65'}`}>{version.target} · {version.updatedAt}</div>{version.status === 'draft' && <span className="text-[7px] font-bold text-[#D3968C]">Draft</span>}
                      </div>
                      {version.id === activeVersionId && <span className={`text-[7px] rounded-full px-2 py-0.5 font-bold shrink-0 ${darkMode ? 'bg-[#071F15]/15 text-[#071F15]' : 'bg-[#839958]/20 text-[#607b31]'}`}>Current</span>}
                    </button>
                    <button type="button" aria-label={`Delete ${version.name}`} title="Delete this resume version" onClick={() => deleteVersion(version.id)} className={`w-7 h-7 rounded-lg border flex items-center justify-center shrink-0 cursor-pointer ${darkMode ? 'border-white/15 text-[#F1B3A7] hover:bg-[#D3968C]/15' : 'border-[#D3968C]/30 text-[#9B5149] hover:bg-[#FFF0EC]'}`}><Trash2 className="w-3.5 h-3.5" /></button>
                  </div>
                )) : (
                  <div className={`rounded-2xl border border-dashed border-[#839958]/35 p-3 min-w-0 text-center ${darkMode ? 'bg-[#163A2E] text-[#F7F4D5]/70' : 'bg-[#FFFDF8] text-[#0A3323]/65'}`}>
                    <p className="text-[8px] leading-relaxed">No versions yet. Create one to tailor your resume to a target role.</p>
                    <button onClick={openNewVersionDialog} className={`w-full mt-2.5 rounded-xl border py-2 text-[8px] font-bold cursor-pointer truncate ${darkMode ? 'border-[#9EC6CC]/25 bg-[#0D2D22] text-[#B9C98D] hover:bg-[#105666]/20' : 'border-[#105666]/22 bg-white text-[#105666] hover:bg-[#F7F4D5]'}`}>+ Create version</button>
                  </div>
                )}
              </div>

              {versions.length > 0 && <button onClick={() => setShowVersions(true)} className={`w-full mt-2.5 rounded-xl border py-2 text-[8.5px] font-bold cursor-pointer truncate ${darkMode ? 'border-[#9EC6CC]/25 bg-[#0D2D22] text-[#B9C98D] hover:bg-[#105666]/20' : 'border-[#105666]/20 bg-white text-[#105666] hover:bg-[#F7F4D5]'}`}>Manage all versions</button>}
            </section>

            <section className={`w-full rounded-[22px] border p-3.5 overflow-hidden min-w-0 ${darkMode ? 'bg-[#0D2D22] border-white/10' : 'bg-[#FFFDF8] border-[#0A3323]/10'}`}>
              <div className="flex items-start justify-between gap-3 min-w-0">
                <div className={`text-[10.5px] font-bold flex items-center gap-1.5 min-w-0 ${darkMode ? 'text-[#F7F4D5]' : 'text-[#0A3323]'}`}><Lightbulb className="w-4 h-4 text-[#D3968C] shrink-0" /><span className="truncate">Quick Tips</span></div>
                <button onClick={() => setShowWhy(true)} className={`text-[8px] font-bold cursor-pointer shrink-0 whitespace-nowrap ${darkMode ? 'text-[#B9C98D] hover:text-[#F7F4D5]' : 'text-[#105666] hover:text-[#0A3323]'}`}>Why this tip?</button>
              </div>
              <div className="mt-2.5 grid gap-2 min-w-0">
                <div className={`rounded-xl p-3 border-l-2 border-[#D3968C] min-w-0 ${darkMode ? 'bg-[#163A2E]' : 'bg-[#FFF3EF]'}`}>
                  <div className={`text-[8.8px] font-bold truncate ${darkMode ? 'text-[#F7F4D5]' : 'text-[#0A3323]'}`}>Use action verbs</div>
                  <div className={`text-[7.8px] mt-1 leading-[1.55] font-medium ${darkMode ? 'text-[#F7F4D5]/82' : 'text-[#0A3323]/78'}`}>Start bullets with words such as Built, Designed, Improved, or Led.</div>
                </div>
                <div className={`rounded-xl p-3 border-l-2 border-[#839958] min-w-0 ${darkMode ? 'bg-[#163A2E]' : 'bg-[#F7F4D5]'}`}>
                  <div className={`text-[8.8px] font-bold truncate ${darkMode ? 'text-[#F7F4D5]' : 'text-[#0A3323]'}`}>Show measurable impact</div>
                  <div className={`text-[7.8px] mt-1 leading-[1.55] font-medium ${darkMode ? 'text-[#F7F4D5]/82' : 'text-[#0A3323]/78'}`}>Add numbers, time saved, users reached, or performance improved when available.</div>
                </div>
              </div>
            </section>

            
          </aside>
        </div>
      </main>

      {/* CLEAR CONFIRMATION */}
      {showClearConfirm && (
        <Overlay darkMode={darkMode} onClose={() => setShowClearConfirm(false)}>
          <div className={`w-full max-w-md rounded-[24px] border p-5 shadow-[0_30px_90px_rgba(0,0,0,.22)] ${darkMode ? 'bg-[#0D2D22] border-white/10 text-[#F7F4D5]' : 'bg-white border-[#17362B]/10 text-[#17362B]'}`}>
            <div className="flex items-start gap-3">
              <div className={`w-11 h-11 rounded-2xl flex items-center justify-center shrink-0 ${darkMode ? 'bg-[#D3968C]/20 text-[#F1B3A7]' : 'bg-[#F7E4DF] text-[#8A4E47]'}`}>
                <RotateCcw className="w-5 h-5" />
              </div>
              <div className="min-w-0">
                <h2 className="text-[18px] font-serif font-bold">Start a new resume?</h2>
                <p className={`text-[9px] mt-1.5 leading-[1.65] ${darkMode ? 'text-[#CBD7D1]' : 'text-[#687A72]'}`}>
                  Your current resume content will be cleared. Your Velora Profile and saved resume versions will stay safe.
                </p>
              </div>
            </div>

            <div className={`mt-4 rounded-2xl border p-3 ${darkMode ? 'bg-[#163A2E] border-white/10' : 'bg-[#FAF8F2] border-[#17362B]/10'}`}>
              <div className={`text-[8px] uppercase tracking-[.12em] font-bold ${darkMode ? 'text-[#B9C98D]' : 'text-[#718078]'}`}>What happens next</div>
              <div className="mt-2 space-y-1.5 text-[9px]">
                <div className="flex items-center gap-2"><CheckCircle2 className="w-3.5 h-3.5 text-[#839958]" />Profile details stay available automatically.</div>
                <div className="flex items-center gap-2"><CheckCircle2 className="w-3.5 h-3.5 text-[#839958]" />Resume-specific content is cleared.</div>
                <div className="flex items-center gap-2"><CheckCircle2 className="w-3.5 h-3.5 text-[#839958]" />The correct templates for your profile appear immediately.</div>
              </div>
            </div>

            <div className="flex gap-2 mt-4">
              <button type="button" onClick={() => setShowClearConfirm(false)} className={`flex-1 rounded-xl border py-2.5 text-[9px] font-bold cursor-pointer ${darkMode ? 'border-white/15 text-[#F7F4D5] hover:bg-white/5' : 'border-[#17362B]/12 text-[#17362B] hover:bg-[#FAF8F2]'}`}>
                Keep current resume
              </button>
              <button type="button" onClick={clearCurrentResume} className="flex-1 rounded-xl bg-[#D3968C] text-[#17362B] py-2.5 text-[9px] font-bold cursor-pointer hover:bg-[#C9877D]">
                Clear & Choose Template
              </button>
            </div>
          </div>
        </Overlay>
      )}

      {/* RESUME TEMPLATE CHOOSER */}
      {showTemplateChooser && (
        <Overlay darkMode={darkMode} onClose={() => setShowTemplateChooser(false)}>
          <div
            className={`w-full max-w-5xl max-h-[92vh] overflow-y-auto rounded-[30px] border shadow-[0_30px_90px_rgba(0,0,0,.22)] ${
              darkMode
                ? 'bg-[#0A2118] border-white/10 text-[#F7F4D5]'
                : 'bg-[#FBFAF6] border-[#17362B]/10 text-[#17362B]'
            }`}
          >
            <div className="p-6 sm:p-7">
              <div className="flex items-start justify-between gap-4">
                <div className="min-w-0">
                  <div className={`inline-flex items-center gap-2 rounded-full px-3 py-1.5 text-[8px] uppercase tracking-[.18em] font-bold ${
                    darkMode
                      ? 'bg-[#D3968C]/15 text-[#F1B3A7] border border-[#D3968C]/20'
                      : 'bg-[#105666]/10 text-[#105666] border border-[#105666]/15'
                  }`}>
                    <Sparkles className="w-3.5 h-3.5" />
                    Resume setup
                  </div>
                  <h2 className="text-[30px] sm:text-[34px] font-serif font-bold tracking-[-.03em] mt-3">
                    Choose your resume style
                  </h2>
                  <p className={`text-[10px] sm:text-[10.5px] mt-2 max-w-2xl leading-[1.7] ${darkMode ? 'text-[#CBD7D1]' : 'text-[#65766E]'}`}>
                    Velora already knows your profile. Choose the visual style that fits you — your name, education, specialization and skills are pulled from your profile automatically.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setShowTemplateChooser(false)}
                  className={`w-10 h-10 rounded-full border flex items-center justify-center cursor-pointer shrink-0 transition ${
                    darkMode
                      ? 'border-white/12 text-[#F7F4D5] hover:bg-white/5'
                      : 'border-[#17362B]/12 text-[#17362B] hover:bg-[#F1EEE6]'
                  }`}
                  aria-label="Close template chooser"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className={`mt-6 rounded-[22px] border p-4 sm:p-5 ${
                darkMode
                  ? 'bg-[linear-gradient(110deg,#12372A,#0E2C22_55%,#163A2E)] border-[#839958]/30'
                  : 'bg-[linear-gradient(110deg,#E5F0E9,#F7F0D7_55%,#F8E8E4)] border-[#839958]/20'
              }`}>
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="w-11 h-11 rounded-2xl bg-[#0A3323] text-[#F7F4D5] flex items-center justify-center shrink-0 shadow-md">
                      <User className="w-5 h-5" />
                    </div>
                    <div className="min-w-0">
                      <div className={`text-[8px] uppercase tracking-[.16em] font-bold ${darkMode ? 'text-[#B9C98D]' : 'text-[#6B7F72]'}`}>Profile detected</div>
                      <div className={`text-[13px] font-bold mt-1 truncate ${darkMode ? 'text-[#F7F4D5]' : 'text-[#17362B]'}`}>
                        {profile.status || 'Professional'} <span className="opacity-40">•</span> {specialization}
                      </div>
                    </div>
                  </div>

                  <div className={`sm:text-right rounded-2xl px-4 py-3 ${darkMode ? 'bg-white/5 border border-white/8' : 'bg-white/65 border border-white/80'}`}>
                    <div className={`text-[8px] uppercase tracking-[.15em] font-bold ${darkMode ? 'text-[#CBD7D1]' : 'text-[#7A8982]'}`}>Velora recommends</div>
                    <div className="text-[11px] font-bold mt-1 text-[#839958]">
                      {isFresherStatus(profile.status) ? 'ATS Academic / Fresher' : 'ATS Executive'}
                    </div>
                  </div>
                </div>
              </div>

              <div className="mt-7">
                <div className="flex items-end justify-between gap-3">
                  <div>
                    <div className="text-[12px] font-bold">ATS Resume</div>
                    <div className={`text-[8.5px] mt-1 ${darkMode ? 'text-[#B9C6BF]' : 'text-[#697A72]'}`}>No photo • Single-column • Professional font • ATS-friendly</div>
                  </div>
                  <span className={`hidden sm:inline-flex items-center gap-1.5 rounded-full px-2.5 py-1.5 text-[7.5px] font-bold ${darkMode ? 'bg-[#839958]/15 text-[#B9C98D]' : 'bg-[#839958]/12 text-[#6B824A]'}`}>
                    <ShieldCheck className="w-3.5 h-3.5" />
                    ATS-first
                  </span>
                </div>

                <div className={`grid gap-4 mt-4 ${templateOptions.filter(option => option.badge === 'ATS Resume').length === 3 ? 'grid-cols-1 md:grid-cols-3' : 'grid-cols-1 md:grid-cols-2 xl:grid-cols-3'}`}>
                  {templateOptions
                    .filter(option => option.badge === 'ATS Resume')
                    .map(option => {
                      const selected = resume.templateId === option.id;
                      return (
                        <button
                          key={option.id}
                          type="button"
                          onClick={() => selectTemplate(option.id)}
                          className={`group text-left rounded-[22px] border p-3.5 transition-all cursor-pointer ${
                            selected
                              ? darkMode
                                ? 'border-[#B9C98D] bg-[linear-gradient(145deg,#183B2F,#0E2A20)] shadow-[0_16px_45px_rgba(0,0,0,.22)] -translate-y-0.5'
                                : 'border-[#839958] bg-[linear-gradient(145deg,#F4F0DA,#FFFFFF)] shadow-[0_16px_45px_rgba(36,62,50,.10)] -translate-y-0.5'
                              : darkMode
                                ? 'border-white/8 bg-[#0E2D22] hover:border-[#839958]/45 hover:bg-[#14382B] hover:-translate-y-0.5'
                                : 'border-[#17362B]/10 bg-white hover:border-[#839958]/45 hover:bg-[#FBFCF8] hover:-translate-y-0.5'
                          }`}
                        >
                          <div className="relative">
                            <div className="h-[170px] rounded-[18px] overflow-hidden border border-black/5 shadow-inner bg-[#F1EEE8]">
                              <TemplateMiniPreview templateId={option.id} />
                            </div>
                            {selected && (
                              <span className="absolute top-2.5 right-2.5 inline-flex items-center gap-1 rounded-full bg-[#839958] text-white px-2.5 py-1 text-[7px] font-bold shadow-md">
                                <Check className="w-3 h-3" />
                                Selected
                              </span>
                            )}
                          </div>

                          <div className="flex items-start justify-between gap-2 mt-3">
                            <div className="min-w-0">
                              <div className="text-[11px] font-bold truncate">{option.label}</div>
                              <div className={`text-[8px] leading-[1.55] mt-1.5 ${darkMode ? 'text-[#C8D4CE]' : 'text-[#617169]'}`}>
                                {option.description}
                              </div>
                            </div>
                            <ArrowRight className={`w-4 h-4 shrink-0 mt-0.5 transition-transform group-hover:translate-x-0.5 ${darkMode ? 'text-[#B9C98D]' : 'text-[#839958]'}`} />
                          </div>
                        </button>
                      );
                    })}
                </div>
              </div>

              <div className="mt-7">
                <div className="flex items-end justify-between gap-3">
                  <div>
                    <div className="text-[12px] font-bold">Photo Resume</div>
                    <div className={`text-[8.5px] mt-1 ${darkMode ? 'text-[#B9C6BF]' : 'text-[#697A72]'}`}>Professional visual layout • Photo included</div>
                  </div>
                  <span className={`hidden sm:inline-flex items-center gap-1.5 rounded-full px-2.5 py-1.5 text-[7.5px] font-bold ${darkMode ? 'bg-[#D3968C]/15 text-[#F1B3A7]' : 'bg-[#D3968C]/15 text-[#9B5D54]'}`}>
                    Photo option
                  </span>
                </div>

                <div
                  className={`mt-4 w-full rounded-[22px] border p-3.5 transition-all ${
                    resume.templateId === 'photo'
                      ? darkMode
                        ? 'border-[#D3968C] bg-[linear-gradient(145deg,#3B2422,#1B2E25)] shadow-[0_16px_45px_rgba(0,0,0,.22)]'
                        : 'border-[#D3968C] bg-[linear-gradient(145deg,#F7E4DF,#FFFFFF)] shadow-[0_16px_45px_rgba(111,67,60,.10)]'
                      : darkMode
                        ? 'border-white/8 bg-[#0E2D22]'
                        : 'border-[#17362B]/10 bg-white'
                  }`}
                >
                  <button
                    type="button"
                    onClick={() => selectTemplate('photo')}
                    className="group w-full text-left cursor-pointer"
                    aria-label="Select Photo Resume"
                  >
                    <div className="grid grid-cols-1 lg:grid-cols-[220px_1fr] gap-4 items-center">
                      <div className="h-[150px] rounded-[18px] overflow-hidden border border-black/5 shadow-inner bg-[#F1EEE8]">
                        <TemplateMiniPreview templateId="photo" />
                      </div>

                      <div className="min-w-0">
                        <div className="flex items-center justify-between gap-3">
                          <div className="text-[11px] font-bold">Photo Resume</div>
                          <ArrowRight className={`w-4 h-4 shrink-0 transition-transform group-hover:translate-x-0.5 ${darkMode ? 'text-[#F1B3A7]' : 'text-[#D3968C]'}`} />
                        </div>
                        <div className={`text-[8px] leading-[1.6] mt-1.5 max-w-xl ${darkMode ? 'text-[#C8D4CE]' : 'text-[#617169]'}`}>
                          Visual • Professional • Photo included
                        </div>
                      </div>
                    </div>
                  </button>

                  <div className="mt-4 flex flex-wrap items-center gap-2.5">
                        <label
                          onClick={e => e.stopPropagation()}
                          className={`inline-flex items-center gap-1.5 rounded-xl px-3 py-2.5 text-[8px] font-bold cursor-pointer ${
                            darkMode
                              ? 'bg-[#D3968C] text-[#071F15] hover:bg-[#E0A49B]'
                              : 'bg-[#D3968C] text-[#17362B] hover:bg-[#C9877D]'
                          }`}
                        >
                          <Upload className="w-3.5 h-3.5" />
                          {resume.photoDataUrl ? 'Change photo' : 'Upload photo'}
                          <input
                            type="file"
                            accept="image/*"
                            className="hidden"
                            onChange={e => {
                              const file = e.target.files?.[0];
                              if (file) handlePhotoUpload(file);
                            }}
                          />
                        </label>

                        {resume.photoDataUrl && (
                          <button
                            type="button"
                            onClick={e => {
                              e.stopPropagation();
                              removePhoto();
                            }}
                            className={`inline-flex items-center gap-1.5 rounded-xl border px-3 py-2.5 text-[8px] font-bold cursor-pointer ${
                              darkMode
                                ? 'border-white/12 text-[#F7F4D5] hover:bg-white/5'
                                : 'border-[#0A3323]/10 text-[#17362B] hover:bg-[#FAF8F2]'
                            }`}
                          >
                            <X className="w-3.5 h-3.5" />
                            Remove photo
                          </button>
                        )}

                        {resume.photoDataUrl && (
                          <span className="text-[7.5px] font-bold text-[#839958] flex items-center gap-1">
                            <CheckCircle2 className="w-3.5 h-3.5" />
                            Photo ready
                          </span>
                        )}
                      </div>
                    </div>
                  </div>

              <div className={`mt-7 rounded-[20px] border p-4 ${
                darkMode
                  ? 'bg-[#0D2D22] border-white/8'
                  : 'bg-[#F2F6F0] border-[#839958]/12'
              }`}>
                <div className="grid grid-cols-1 md:grid-cols-[auto_1fr] gap-3 items-start">
                  <div className="w-9 h-9 rounded-xl bg-[#839958]/15 flex items-center justify-center">
                    <ShieldCheck className="w-4 h-4 text-[#839958]" />
                  </div>
                  <div>
                    <div className="text-[9px] font-bold">ATS templates stay professional and controlled</div>
                    <p className={`text-[8px] mt-1.5 leading-[1.65] ${darkMode ? 'text-[#C4D0CA]' : 'text-[#65766E]'}`}>
                      Velora keeps ATS styles single-column, text-focused and restrained, using a professional Arial/Helvetica font system. The role changes the content and keywords — not the readability or ATS structure.
                    </p>
                  </div>
                </div>
              </div>

              <div className="flex items-center justify-between gap-3 mt-5">
                <div className={`text-[8px] ${darkMode ? 'text-[#AEBBB3]' : 'text-[#798880]'}`}>
                  You can change the template later from Resume Builder.
                </div>
                <button
                  type="button"
                  onClick={() => setShowTemplateChooser(false)}
                  className={`rounded-xl px-5 py-2.5 text-[9px] font-bold cursor-pointer transition ${
                    darkMode
                      ? 'bg-[#839958] text-[#071F15] hover:bg-[#96AA69]'
                      : 'bg-[#0A3323] text-[#F7F4D5] hover:bg-[#105666]'
                  }`}
                >
                  Continue with {selectedTemplate.label}
                </button>
              </div>
            </div>
          </div>
        </Overlay>
      )}

      {/* IMPORT MODAL */}
      {showImport && <Overlay darkMode={darkMode} onClose={() => { setShowImport(false); setImportMode('choose'); setSelectedPicture(null); setSelectedPicturePreview(''); }}>
        <div className={`w-full max-w-lg rounded-[24px] p-5 border ${darkMode ? 'bg-[#0D2D22] border-white/10 text-[#F7F4D5]' : 'bg-white border-[#0A3323]/10 text-[#0A3323]'}`}>
          <div className="flex items-center justify-between">
            <div><div className="text-[12px] font-bold flex items-center gap-2"><FileUp className="w-5 h-5 text-[#105666]" />Import Existing Resume</div><div className={`text-[8px] mt-1 ${darkMode ? 'text-[#F7F4D5]/65' : 'text-[#0A3323]/55'}`}>Choose how your existing resume is stored.</div></div>
            <button onClick={() => { setShowImport(false); setImportMode('choose'); setSelectedPicture(null); setSelectedPicturePreview(''); }} className={`w-8 h-8 rounded-full flex items-center justify-center cursor-pointer ${darkMode ? 'bg-[#163A2E] text-[#F7F4D5] hover:bg-[#105666]' : 'bg-[#FAF8F2] text-[#0A3323] hover:bg-[#F7F4D5]'}`}><X className="w-4 h-4" /></button>
          </div>
          {importMode === 'choose' ? <div className="grid grid-cols-2 gap-3 mt-5">
            <button onClick={() => setImportMode('ats')} className={`rounded-2xl border p-5 text-left cursor-pointer ${darkMode ? 'border-white/15 bg-[#163A2E] hover:bg-[#1B4537]' : 'border-[#105666]/20 bg-[#F7F4D5]/40 hover:bg-[#F7F4D5]/75'}`}><FileText className="w-7 h-7 text-[#105666]"/><div className="text-[11px] font-bold mt-3">ATS Resume</div><div className="text-[8px] mt-1 opacity-65">PDF, DOCX, TXT, MD or JSON</div></button>
            <button onClick={() => { setImportMode('picture'); setSelectedPicture(null); setSelectedPicturePreview(''); }} className={`rounded-2xl border p-5 text-left cursor-pointer ${darkMode ? 'border-white/15 bg-[#163A2E] hover:bg-[#1B4537]' : 'border-[#105666]/20 bg-[#F7F4D5]/40 hover:bg-[#F7F4D5]/75'}`}><ImageIcon className="w-7 h-7 text-[#B45B83]"/><div className="text-[11px] font-bold mt-3">Picture</div><div className="text-[8px] mt-1 opacity-65">Add your photo to a resume</div></button>
          </div> : <div className="mt-4">
            <button onClick={() => { setImportMode('choose'); setSelectedPicture(null); setSelectedPicturePreview(''); }} className="text-[9px] font-semibold opacity-70">← Back to ATS / Picture</button>
            {importMode === 'ats' ? <label className={`mt-3 rounded-2xl border-2 border-dashed border-[#839958]/35 p-6 block text-center cursor-pointer ${darkMode ? 'bg-[#163A2E] text-[#F7F4D5] hover:bg-[#1B4537]' : 'bg-[#F7F4D5]/50 text-[#0A3323] hover:bg-[#F7F4D5]/75'}`}><Upload className="w-8 h-8 mx-auto text-[#105666]"/><div className="text-[10px] font-bold mt-2">Choose your existing resume</div><div className={`text-[8px] mt-1 ${darkMode ? 'text-[#F7F4D5]/60' : 'text-[#0A3323]/50'}`}>PDF, DOCX, TXT, MD or JSON</div><input type="file" accept=".pdf,.docx,.txt,.md,.json" className="hidden" onChange={e => { const file = e.target.files?.[0]; if (file) void handleImport(file, 'ats'); e.currentTarget.value = ''; }}/></label> : importMode === 'picture' ? <div className={`mt-3 rounded-2xl border p-4 ${darkMode ? 'border-white/10 bg-[#163A2E]' : 'border-[#0A3323]/10 bg-[#FAF8F2]'}`}>
              {selectedPicturePreview ? <div className="space-y-3"><img src={selectedPicturePreview} alt="Selected resume preview" className="max-h-64 max-w-full mx-auto rounded-lg object-contain"/><div className="text-[9px] font-semibold text-center break-all">{selectedPicture?.name}</div><div className="flex gap-2"><label className="flex-1 text-center rounded-xl border py-2 text-[9px] font-bold cursor-pointer">Change picture<input type="file" accept="image/png,image/jpeg,image/webp" className="hidden" onChange={e => { const file = e.target.files?.[0]; if (file) { setSelectedPicture(file); setSelectedPicturePreview(URL.createObjectURL(file)); setImportFileName(''); setImportStatus('idle'); setImportReport([]); setImportSourceText(''); } e.currentTarget.value = ''; }}/></label><button onClick={() => { setSelectedPicture(null); setSelectedPicturePreview(''); setImportFileName(''); setImportStatus('idle'); setImportReport([]); setImportSourceText(''); }} className="flex-1 rounded-xl border border-red-400/40 py-2 text-[9px] font-bold text-red-500">Delete picture</button></div><button disabled={importStatus === 'analyzing'} onClick={() => { void useSelectedPicture(); }} className="w-full rounded-xl py-2.5 text-[9px] font-bold disabled:opacity-50 bg-[#0A3323] text-white">{importStatus === 'analyzing' ? 'Preparing photo…' : 'Use this photo'}</button></div> : <label className="block text-center cursor-pointer p-4"><Upload className="w-8 h-8 mx-auto text-[#B45B83]"/><div className="text-[10px] font-bold mt-2">Choose your profile photo</div><div className={`text-[8px] mt-1 ${darkMode ? 'text-[#F7F4D5]/60' : 'text-[#0A3323]/50'}`}>A photo to place on your resume · JPG, PNG or WEBP · up to 8 MB</div><input type="file" accept="image/png,image/jpeg,image/webp" className="hidden" onChange={e => { const file = e.target.files?.[0]; if (file) { setSelectedPicture(file); setSelectedPicturePreview(URL.createObjectURL(file)); setImportFileName(''); setImportStatus('idle'); setImportReport([]); setImportSourceText(''); } e.currentTarget.value = ''; }}/></label>}
            </div> : <div className={`mt-3 rounded-2xl border p-4 space-y-3 ${darkMode ? 'border-white/10 bg-[#163A2E]' : 'border-[#0A3323]/10 bg-[#FAF8F2]'}`}><div className="text-[11px] font-bold">Your photo is ready. What would you like to do next?</div><div className="text-[9px] opacity-70">If you already have a resume, import it now. Velora will keep this photo and combine it with the imported resume content.</div><label className="block w-full rounded-xl py-3 px-3 text-center text-[9px] font-bold cursor-pointer bg-[#0A3323] text-white"><span>Import my existing resume (PDF / DOCX)</span><input type="file" accept=".pdf,.docx,.txt,.md,.json" className="hidden" onChange={e => { const file = e.target.files?.[0]; if (file) void handleImport(file, 'ats'); e.currentTarget.value = ''; }}/></label><button onClick={() => { setShowImport(false); setImportMode('choose'); setSelectedPicture(null); setSelectedPicturePreview(''); setActiveSection('Personal'); setSaveMessage('Photo resume ready — add your details and content.'); window.setTimeout(() => setSaveMessage(''), 2200); }} className={`w-full rounded-xl py-3 text-[9px] font-bold ${darkMode ? 'bg-[#839958] text-[#071F15]' : 'bg-[#F7F4D5] text-[#0A3323] border border-[#839958]/40'}`}>Create a new photo resume from scratch</button></div>}
          </div>}
          {importMode === 'choose' && previousImportedResume && <button type="button" onClick={() => {
            window.localStorage.removeItem('veloraResumeStartFresh');
            setResume({ ...previousImportedResume.resume });
            setImportFileName(previousImportedResume.fileName);
            setImportReport(previousImportedResume.report || []);
            setImportSourceText(previousImportedResume.sourceText || '');
            setImportStatus('ready');
            setActiveSection((previousImportedResume.resume.projects || []).length > 0 ? 'Projects' : 'Personal');
            setAutosaveLabel('Loaded previous imported resume');
            setShowImport(false);
            setImportMode('choose');
            setSelectedPicture(null);
            setSelectedPicturePreview('');
            setSaveMessage('Previous resume loaded');
            window.setTimeout(() => setSaveMessage(''), 1800);
          }} className={`mt-3 w-full rounded-xl border p-3 flex items-center gap-3 text-left cursor-pointer transition ${darkMode ? 'border-white/10 bg-[#163A2E] hover:border-[#839958]' : 'border-[#0A3323]/10 bg-white hover:border-[#105666]/50'}`} aria-label={`Reuse previous resume ${previousImportedResume.fileName}`}><FileText className="w-5 h-5 shrink-0 text-[#105666]"/><span className="min-w-0 flex-1"><span className="block text-[9px] font-bold truncate">{previousImportedResume.fileName}</span><span className="block text-[8px] mt-1 opacity-65">Previously imported resume · Select to reuse</span></span><span className={`w-5 h-5 rounded-full border-2 shrink-0 flex items-center justify-center ${darkMode ? 'border-[#AEBBB3]' : 'border-[#83958C]'}`}><span className="w-2.5 h-2.5 rounded-full bg-transparent"/></span></button>}
          {importFileName && importMode !== 'choose' && <div className={`mt-3 rounded-xl border p-3 ${darkMode ? 'border-white/10 bg-[#163A2E]' : 'border-[#0A3323]/10 bg-white'}`}><div className="text-[8px] font-bold">{importFileName}</div><div className="text-[7.5px] mt-1 text-[#839958]">{importStatus === 'analyzing' ? 'Analyzing…' : importStatus === 'ready' ? 'Imported and ready' : 'Ready'}</div></div>}
          {importReport.length > 0 && <div className="mt-3 space-y-1.5">{importReport.map(item => <div key={item} className="flex items-center gap-2 text-[8px]"><CheckCircle2 className="w-3.5 h-3.5 text-[#839958]" />{item}</div>)}</div>}
          {importSourceText && <div className={`mt-3 rounded-xl p-3 max-h-28 overflow-auto text-[7.5px] whitespace-pre-wrap ${darkMode ? 'bg-[#163A2E] text-[#F7F4D5]/80' : 'bg-[#FAF8F2] text-[#0A3323]/75'}`}>{importSourceText.slice(0, 1600)}</div>}
          {importMode !== 'picture' && importMode !== 'picture-next' && <button onClick={() => { if (importStatus === 'ready' && importMode === 'ats') { setShowImport(false); setImportMode('choose'); setSelectedPicture(null); setSelectedPicturePreview(''); setImportStatus('idle'); } else if (importMode === 'choose') { setShowImport(false); } }} disabled={importMode === 'ats' && importStatus !== 'ready'} className={`mt-4 w-full rounded-xl py-2.5 text-[9px] font-bold cursor-pointer disabled:opacity-40 ${darkMode ? 'bg-[#839958] text-[#071F15] hover:bg-[#95AA68]' : 'bg-[#0A3323] text-white hover:bg-[#105666]'}`}>{importMode === 'ats' && importStatus === 'ready' ? 'Continue with Imported Resume' : 'Close'}</button>}
        </div>
      </Overlay>}

      {/* EXPORT MODAL */}
      {showExport && <div className="fixed inset-0 z-[100] bg-black/55 backdrop-blur-sm p-4 flex items-center justify-center" onMouseDown={e => { if (e.target === e.currentTarget) setShowExport(false); }}><div className={`w-full max-w-md rounded-[24px] p-4 border ${darkMode ? 'bg-[#0D2D22] border-white/10 text-white' : 'bg-white border-[#0A3323]/10 text-[#0A3323]'}`}><div className="flex items-center justify-between"><div><div className="text-[12px] font-bold">Export your preference</div><div className="text-[8px] opacity-50 mt-1">Current version: {versions.find(v => v.id === activeVersionId)?.name || 'Current Resume'}</div></div><button onClick={() => setShowExport(false)} className="w-8 h-8 rounded-full border flex items-center justify-center cursor-pointer"><X className="w-4 h-4" /></button></div><div className="space-y-1.5 mt-4">{[['PDF','Print-ready / recommended',FileText],['DOCX','Editable Word document',FileText],['TXT','Plain text / ATS-friendly',FileText],['HTML','Web-ready resume',Globe],['Markdown','Developer-friendly',Code2],['JSON','Structured backup',FileJson]].map(([label,meta,Icon]) => { const I=Icon as React.ComponentType<{className?:string}>; return <button key={label as string} onClick={() => exportResume(label as string)} className={`w-full rounded-2xl border p-3 flex items-center gap-3 text-left cursor-pointer ${darkMode ? 'border-white/10 hover:bg-[#163A2E]' : 'border-[#0A3323]/8 hover:bg-[#F7F4D5]'}`}><div className={`w-9 h-9 rounded-xl flex items-center justify-center ${label==='PDF'?'bg-[#0A3323] text-[#F7F4D5]':label==='DOCX'?'bg-[#105666]/12 text-[#105666]':label==='JSON'?'bg-[#D3968C]/18 text-[#D3968C]':'bg-[#839958]/12 text-[#839958]'}`}><I className="w-4 h-4" /></div><div><div className="text-[9px] font-bold">{label as string}</div><div className="text-[7.5px] opacity-50 mt-0.5">{meta as string}</div></div></button>; })}</div></div></div>}

      {/* VERSION MODALS */}
      {showNewVersion && <Overlay darkMode={darkMode} onClose={() => setShowNewVersion(false)}><div className={`w-full max-w-md rounded-[24px] p-5 border ${darkMode ? 'bg-[#0D2D22] border-white/10 text-white' : 'bg-white border-[#0A3323]/10 text-[#0A3323]'}`}><div className="text-[12px] font-bold">Create Resume Version</div><div className="text-[8px] opacity-55 mt-1">Choose the version name and target role. Velora will analyze the target after the new blank workspace opens.</div><div className="space-y-3 mt-4"><Input label="Version name" value={newVersionName} onChange={setNewVersionName} placeholder="UI/UX Designer Resume" darkMode={darkMode} /><Input label="Target role / domain *" value={newVersionTarget} onChange={setNewVersionTarget} placeholder="UI/UX Designer" darkMode={darkMode} /></div><div className={`mt-3 rounded-xl p-3 text-[8px] leading-relaxed ${darkMode ? 'bg-[#163A2E] text-[#D7E1DB]' : 'bg-[#F7F4D5] text-[#40594F]'}`}><strong>What will carry over:</strong> basic identity details and education. Skills, summary, projects and experience for this target start blank.</div><div className="flex gap-2 mt-4"><button onClick={() => setShowNewVersion(false)} className={`flex-1 rounded-xl border py-2 text-[9px] font-bold cursor-pointer ${darkMode ? 'border-white/15 text-[#F7F4D5]' : 'border-[#0A3323]/12 text-[#0A3323]'}`}>Cancel</button><button onClick={createVersion} className={`flex-1 rounded-xl py-2 text-[9px] font-bold cursor-pointer ${darkMode ? 'bg-[#839958] text-[#071F15]' : 'bg-[#0A3323] text-white'}`}>Create Version</button></div></div></Overlay>}

      {showNewVersionSaveChoice && <Overlay darkMode={darkMode} onClose={() => setShowNewVersionSaveChoice(false)}><div className={`w-full max-w-md rounded-[24px] p-5 border ${darkMode ? 'bg-[#0D2D22] border-white/10 text-[#F7F4D5]' : 'bg-white border-[#17362B]/10 text-[#17362B]'}`}><div className="text-[12px] font-bold">Save your current resume first?</div><div className="text-[8.5px] mt-1.5 leading-relaxed opacity-70">Starting a new version clears the current workspace. Choose what should happen to the resume you are currently editing.</div><div className="mt-4 space-y-2"><button onClick={() => void finalizeNewVersion('saved')} className={`w-full rounded-xl px-3 py-2.5 text-[8.5px] font-bold text-left cursor-pointer ${darkMode ? 'bg-[#839958] text-[#071F15]' : 'bg-[#0A3323] text-[#F7F4D5]'}`}>Save current resume & create new version</button><button onClick={() => void finalizeNewVersion('draft')} className={`w-full rounded-xl border px-3 py-2.5 text-[8.5px] font-bold text-left cursor-pointer ${darkMode ? 'border-white/15 text-[#F7F4D5]' : 'border-[#0A3323]/12 text-[#0A3323]'}`}>Save current resume as Draft & create new version</button><button onClick={() => void finalizeNewVersion()} className={`w-full rounded-xl border px-3 py-2.5 text-[8.5px] font-bold text-left cursor-pointer ${darkMode ? 'border-[#D3968C]/25 text-[#F1B3A7]' : 'border-[#D3968C]/35 text-[#8A4E47]'}`}>Create new version without saving current resume</button><button onClick={() => setShowNewVersionSaveChoice(false)} className="w-full rounded-xl py-2.5 text-[8.5px] font-bold cursor-pointer opacity-65">Cancel</button></div></div></Overlay>}

      {versionPendingDelete && (
        <Overlay darkMode={darkMode} onClose={() => setVersionPendingDelete(null)}>
          <div className={`w-full max-w-sm rounded-[24px] p-5 border shadow-2xl ${darkMode ? 'bg-[#0D2D22] border-white/10 text-[#F7F4D5]' : 'bg-[#FFFDF8] border-[#0A3323]/10 text-[#0A3323]'}`} role="dialog" aria-modal="true" aria-labelledby="delete-version-title">
            <div className="flex items-start gap-3">
              <div className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${darkMode ? 'bg-[#D3968C]/15 text-[#F1B3A7]' : 'bg-[#FFF0EC] text-[#99564C]'}`}><Trash2 className="w-5 h-5" /></div>
              <div className="min-w-0 flex-1">
                <h2 id="delete-version-title" className="text-[12px] font-bold">Delete resume version?</h2>
                <p className={`text-[9px] leading-relaxed mt-2 break-words ${darkMode ? 'text-[#D7E1DB]' : 'text-[#52665D]'}`}>Are you sure you want to delete “{versionPendingDelete.name}”? This action cannot be undone.</p>
              </div>
            </div>
            <div className="flex justify-end gap-2 mt-5">
              <button type="button" onClick={() => setVersionPendingDelete(null)} className={`rounded-xl border px-4 py-2 text-[9px] font-bold cursor-pointer ${darkMode ? 'border-white/15 text-[#F7F4D5] hover:bg-white/5' : 'border-[#0A3323]/15 text-[#0A3323] hover:bg-[#FAF8F2]'}`}>Cancel</button>
              <button type="button" onClick={confirmDeleteVersion} className="rounded-xl bg-[#B96F67] hover:bg-[#A85F57] text-white px-4 py-2 text-[9px] font-bold cursor-pointer">Delete version</button>
            </div>
          </div>
        </Overlay>
      )}

      {showVersions && <Overlay darkMode={darkMode} onClose={() => setShowVersions(false)}><div className={`w-full max-w-lg rounded-[24px] p-5 border ${darkMode ? 'bg-[#0D2D22] border-white/10 text-white' : 'bg-white border-[#0A3323]/10 text-[#0A3323]'}`}><div className="flex items-center justify-between"><div><div className="text-[12px] font-bold">Resume Versions</div><div className="text-[8px] opacity-50 mt-1">Switch, review or create targeted versions.</div></div><button onClick={() => setShowVersions(false)} className={`w-8 h-8 rounded-full border flex items-center justify-center cursor-pointer ${darkMode ? 'border-white/15 text-[#F7F4D5] hover:bg-white/5' : 'border-[#0A3323]/10 text-[#0A3323] hover:bg-[#FAF8F2]'}`}><X className="w-4 h-4" /></button></div><div className="mt-4 space-y-2">{versions.map(version => <div key={version.id} className={`w-full rounded-2xl border p-3 flex items-center gap-3 ${version.id===activeVersionId?'border-[#839958]/35 bg-[#839958]/8':darkMode?'border-white/10':'border-[#0A3323]/8'}`}><button type="button" onClick={() => switchVersion(version.id)} className="flex-1 min-w-0 flex items-center gap-3 text-left cursor-pointer"><div className="w-9 h-9 rounded-xl bg-[#105666]/10 text-[#105666] flex items-center justify-center shrink-0"><FileText className="w-4 h-4" /></div><div className="flex-1 min-w-0"><div className="text-[9px] font-bold truncate">{version.name}</div><div className="text-[8px] opacity-50 mt-0.5 truncate">{version.target} · Updated {version.updatedAt}</div></div>{version.status === 'draft' && <span className="text-[7px] rounded-full bg-[#D3968C]/15 text-[#8A4E47] px-2 py-1 font-bold shrink-0">Draft</span>}{version.id===activeVersionId && <span className="text-[7px] rounded-full bg-[#839958]/15 text-[#839958] px-2 py-1 font-bold shrink-0">Active</span>}</button><button type="button" aria-label={`Delete ${version.name}`} title="Delete resume version" onClick={() => deleteVersion(version.id)} className={`w-8 h-8 rounded-lg border flex items-center justify-center shrink-0 cursor-pointer ${darkMode?'border-white/10 text-[#F1B3A7] hover:bg-[#D3968C]/15':'border-[#D3968C]/30 text-[#9B5149] hover:bg-[#FFF0EC]'}`}><Trash2 className="w-3.5 h-3.5" /></button></div>)}</div><button onClick={() => { setShowVersions(false); openNewVersionDialog(); }} className={`w-full mt-4 rounded-xl py-2.5 text-[9px] font-bold cursor-pointer ${darkMode ? 'bg-[#839958] text-[#071F15] hover:bg-[#95AA68]' : 'bg-[#0A3323] text-white hover:bg-[#105666]'}`}><Plus className="w-3.5 h-3.5 inline mr-1" />New Version</button></div></Overlay>}

      {/* WHY MODAL */}
      {showWhy && <Overlay darkMode={darkMode} onClose={() => setShowWhy(false)}><div className={`w-full max-w-md rounded-[24px] p-5 border ${darkMode ? 'bg-[#0D2D22] border-white/10 text-white' : 'bg-white border-[#0A3323]/10 text-[#0A3323]'}`}><div className="text-[12px] font-bold flex items-center gap-2"><Info className={`w-5 h-5 ${darkMode ? 'text-[#9EC6CC]' : 'text-[#105666]'}`} />Why Velora recommends this</div><div className="text-[9px] opacity-65 mt-2 leading-relaxed">Velora uses your target role, profile skills, resume completeness and the content already present in your resume to suggest changes. The goal is to make the resume clearer, more role-relevant and more evidence-based without silently replacing your original content.</div><div className={`mt-4 rounded-2xl p-3 text-[8px] leading-relaxed ${darkMode ? 'bg-[#163A2E] text-[#F7F4D5]' : 'bg-[#F7F4D5] text-[#0A3323]'}`}><strong>Current focus:</strong> {specialization}. Suggestions are designed around your current resume context.</div><button onClick={() => setShowWhy(false)} className={`mt-4 w-full rounded-xl py-2.5 text-[9px] font-bold cursor-pointer ${darkMode ? 'bg-[#839958] text-[#071F15] hover:bg-[#95AA68]' : 'bg-[#0A3323] text-white hover:bg-[#105666]'}`}>Got it</button></div></Overlay>}

      {/* PREVIEW */}
      {showPreview && (
        <ResumePreviewModal
          resume={resume}
          darkMode={darkMode}
          onClose={closePreview}
          onExport={openExport}
          reviewingSection={previewSection}
          nextSectionLabel={
            sections[sections.indexOf(activeSection) + 1] || 'Finish Resume'
          }
          onEdit={handlePreviewEdit}
          onContinue={handlePreviewContinue}
        />
      )}
    </div>
  );
}


function TemplateMiniPreview({ templateId }: { templateId: ResumeTemplateId }) {
  const isPhoto = templateId === 'photo';
  const isExecutive = templateId === 'ats-executive';
  const isModern = templateId === 'ats-modern';
  const isAcademic = templateId === 'ats-academic';

  const theme = isExecutive
    ? {
        page: 'bg-[#F5F1EC]',
        accent: 'bg-[#213448]',
        accentText: 'text-[#213448]',
        soft: 'bg-[#DDE5EC]',
        line: 'bg-[#CBD2D6]',
      }
    : isModern
      ? {
          page: 'bg-[#F4F8F7]',
          accent: 'bg-[#0E6B72]',
          accentText: 'text-[#0E6B72]',
          soft: 'bg-[#D8EEEE]',
          line: 'bg-[#C8D8D8]',
        }
      : isAcademic
        ? {
            page: 'bg-[#F8F5FB]',
            accent: 'bg-[#76639B]',
            accentText: 'text-[#76639B]',
            soft: 'bg-[#E9E0F3]',
            line: 'bg-[#D8CFDF]',
          }
        : isPhoto
          ? {
              page: 'bg-[#FFF6F3]',
              accent: 'bg-[#B96F67]',
              accentText: 'text-[#9E5A52]',
              soft: 'bg-[#F3D8D2]',
              line: 'bg-[#DEC7C2]',
            }
          : {
              page: 'bg-[#F7FAF5]',
              accent: 'bg-[#0A3323]',
              accentText: 'text-[#0A3323]',
              soft: 'bg-[#E2EBD8]',
              line: 'bg-[#CCD8C9]',
            };

  const headings = isExecutive
    ? ['SUMMARY', 'EXPERIENCE', 'PROJECTS', 'EDUCATION']
    : isAcademic
      ? ['EDUCATION', 'PROJECTS', 'SKILLS', 'EXPERIENCE']
      : ['SUMMARY', 'SKILLS', 'EXPERIENCE', 'PROJECTS'];

  return (
    <div className={`h-full w-full ${theme.page} p-4 font-sans`}>
      <div className={`h-1.5 w-full rounded-full ${theme.accent}`} />

      <div className={`mt-4 ${isExecutive ? 'text-center' : ''}`}>
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0 flex-1">
            <div className={`text-[11px] font-bold tracking-tight ${theme.accentText} ${isExecutive ? 'uppercase tracking-[.08em]' : ''}`}>
              YOUR NAME
            </div>
            <div className="text-[5px] text-[#7B837F] mt-1">
              email • phone • portfolio
            </div>
          </div>

          {isPhoto && (
            <div className="w-11 h-13 rounded-xl border border-[#B96F67]/25 bg-[#F4DDD8] flex items-center justify-center shrink-0">
              <User className="w-5 h-5 text-[#B96F67]/70" />
            </div>
          )}
        </div>

        <div className={`mt-3 h-px w-full ${theme.line}`} />

        <div className="mt-3 space-y-3">
          {headings.map((heading, index) => (
            <div key={heading}>
              <div className={`text-[5px] font-bold tracking-[.14em] ${theme.accentText} ${isExecutive ? 'border-b border-[#9FAAB1]/50 pb-1' : ''}`}>
                {heading}
              </div>
              <div className="mt-1.5 space-y-1">
                <div className={`h-1.5 rounded-full ${theme.soft} w-full`} />
                <div className={`h-1.5 rounded-full ${theme.line} ${index % 2 === 0 ? 'w-11/12' : 'w-4/5'}`} />
                <div className={`h-1.5 rounded-full ${theme.line} ${index % 3 === 0 ? 'w-2/3' : 'w-3/4'}`} />
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

function isClassicMini(templateId: ResumeTemplateId) {
  return templateId === 'ats-classic';
}

function ResumePreviewModal({
  resume,
  darkMode,
  onClose,
  onExport,
  reviewingSection,
  nextSectionLabel,
  onEdit,
  onContinue,
}: {
  resume: ResumeDraft;
  darkMode: boolean;
  onClose: () => void;
  onExport: () => void;
  reviewingSection: string | null;
  nextSectionLabel: string;
  onEdit: () => void;
  onContinue: () => void;
}) {
  const templateId = resume.templateId || 'ats-classic';
  const isAcademic = templateId === 'ats-academic';
  const isExecutive = templateId === 'ats-executive';
  const isModern = templateId === 'ats-modern';
  const isPhoto = templateId === 'photo';
  const template = getTemplateOption(templateId);

  const section = (
    title: string,
    children: React.ReactNode,
    extraClass = '',
  ) => (
    <section className={`mt-5 ${extraClass}`}>
      <h2 className={`text-[11px] font-bold uppercase tracking-[.12em] text-[#0A3323] mb-2.5 ${
        isExecutive
          ? 'border-b border-[#0A3323]/25 pb-1.5'
          : 'border-b border-[#0A3323]/15 pb-1.5'
      }`}>
        {title}
      </h2>
      {children}
    </section>
  );

  const headerClass = isModern
    ? 'border-b-2 border-[#0A3323] pb-5 pt-1'
    : isExecutive
      ? 'border-y border-[#0A3323]/25 py-5 text-center'
      : 'border-b-2 border-[#0A3323] pb-5';

  const content = (
    <>
      {isFresherResumeOrder(resume.candidateStatus)
        ? (
          <>
            {resume.summary && section(
              'Professional Summary',
              <p className="text-[10px] leading-[1.55] text-[#252525]">{resume.summary}</p>,
            )}

            {resume.education.length > 0 && section(
              'Education',
              <div className="space-y-3">
                {resume.education.map(item => (
                  <div key={item.id} className="grid grid-cols-[minmax(0,1fr)_auto] gap-4 items-start">
                    <div className="min-w-0">
                      <p className="text-[10.5px] font-bold text-[#222]">{item.degree || 'Degree'}</p>
                      <p className="text-[9.5px] text-[#4F5954]">{item.institution}</p>
                    </div>
                    <div className="min-w-[110px] max-w-[34%] text-[9px] text-[#4F5954] text-right break-words">
                      <div>{item.year}</div>
                      <div>{item.score}</div>
                    </div>
                  </div>
                ))}
              </div>,
            )}

            {resume.skills.filter(Boolean).length > 0 && section(
              'Skills',
              <div className="space-y-1.5">
                {getSkillGroups(resume.skills, resume.skillGroupLabels).map(group => (
                  <p key={group.label} className="text-[10px] leading-[1.55] text-[#252525] break-words"><strong>{group.label}:</strong> {group.items.join(', ')}</p>
                ))}
              </div>,
            )}

            {resume.projects.length > 0 && section(
              'Projects',
              <div className="space-y-4">
                {resume.projects.map(item => (
                  <div key={item.id}>
                    <div className="grid grid-cols-[minmax(0,1fr)_minmax(150px,40%)] gap-4 items-start">
                      <p className="min-w-0 break-words text-[10.5px] font-bold text-[#222]">{item.name || 'Project'}</p>
                      <p className="min-w-0 break-words text-[9px] text-[#555] text-right">{item.tech}</p>
                    </div>
                    {(item.points?.filter(Boolean).length ? item.points.filter(Boolean) : toBulletItems(item.description)).map((point, index) => (
                      <p key={`description-${index}`} className="text-[10px] leading-relaxed mt-1 text-[#252525]">• {point}</p>
                    ))}
                    {toBulletItems(item.impact).map((point, index) => (
                      <p key={`impact-${index}`} className="text-[10px] leading-relaxed mt-1 text-[#252525]"><strong>• Impact:</strong> {point}</p>
                    ))}
                  </div>
                ))}
              </div>,
            )}

            {resume.experience.length > 0 && section(
              'Experience',
              <div className="space-y-4">
                {resume.experience.map(item => (
                  <div key={item.id}>
                    <div className="flex justify-between gap-4">
                      <div>
                        <p className="text-[10.5px] font-bold text-[#222]">{item.role || 'Role'}</p>
                        <p className="text-[9.5px] text-[#4F5954]">{item.company}</p>
                      </div>
                      <p className="min-w-[110px] max-w-[34%] text-[9px] text-[#555] text-right break-words">{item.duration}</p>
                    </div>
                    <ul className="list-disc pl-4 mt-1 space-y-0.5">
                      {item.points.filter(Boolean).map((point, index) => (
                        <li key={index} className="text-[10px] leading-relaxed text-[#252525]">{point}</li>
                      ))}
                    </ul>
                  </div>
                ))}
              </div>,
            )}
          </>
        )
        : (
          <>
            {resume.summary && section(
              'Professional Summary',
              <p className="text-[10px] leading-[1.55] text-[#252525]">{resume.summary}</p>,
            )}

            {resume.skills.filter(Boolean).length > 0 && section(
              'Skills',
              <div className="space-y-1.5">
                {getSkillGroups(resume.skills, resume.skillGroupLabels).map(group => (
                  <p key={group.label} className="text-[10px] leading-[1.55] text-[#252525] break-words"><strong>{group.label}:</strong> {group.items.join(', ')}</p>
                ))}
              </div>,
            )}

            {resume.experience.length > 0 && section(
              'Experience',
              <div className="space-y-4">
                {resume.experience.map(item => (
                  <div key={item.id}>
                    <div className="flex justify-between gap-4">
                      <div>
                        <p className="text-[10.5px] font-bold text-[#222]">{item.role || 'Role'}</p>
                        <p className="text-[9.5px] text-[#4F5954]">{item.company}</p>
                      </div>
                      <p className="min-w-[110px] max-w-[34%] text-[9px] text-[#555] text-right break-words">{item.duration}</p>
                    </div>
                    <ul className="list-disc pl-4 mt-1 space-y-0.5">
                      {item.points.filter(Boolean).map((point, index) => (
                        <li key={index} className="text-[10px] leading-relaxed text-[#252525]">{point}</li>
                      ))}
                    </ul>
                  </div>
                ))}
              </div>,
            )}

            {resume.projects.length > 0 && section(
              'Projects',
              <div className="space-y-4">
                {resume.projects.map(item => (
                  <div key={item.id}>
                    <div className="grid grid-cols-[minmax(0,1fr)_minmax(150px,40%)] gap-4 items-start">
                      <p className="min-w-0 break-words text-[10.5px] font-bold text-[#222]">{item.name || 'Project'}</p>
                      <p className="min-w-0 break-words text-[9px] text-[#555] text-right">{item.tech}</p>
                    </div>
                    {(item.points?.filter(Boolean).length ? item.points.filter(Boolean) : toBulletItems(item.description)).map((point, index) => (
                      <p key={`description-${index}`} className="text-[10px] leading-relaxed mt-1 text-[#252525]">• {point}</p>
                    ))}
                    {toBulletItems(item.impact).map((point, index) => (
                      <p key={`impact-${index}`} className="text-[10px] leading-relaxed mt-1 text-[#252525]">• <strong>Impact:</strong> {point}</p>
                    ))}
                  </div>
                ))}
              </div>,
            )}

            {resume.education.length > 0 && section(
              'Education',
              <div className="space-y-3">
                {resume.education.map(item => (
                  <div key={item.id} className="flex justify-between gap-4">
                    <div>
                      <p className="text-[10.5px] font-bold text-[#222]">{item.degree}</p>
                      <p className="text-[9.5px] text-[#4F5954]">{item.institution}</p>
                    </div>
                    <div className="text-[9px] text-[#555] text-right">
                      <div>{item.year}</div>
                      <div>{item.score}</div>
                    </div>
                  </div>
                ))}
              </div>,
            )}
          </>
        )}

      {resume.certifications.some(certificationHasContent) && section(
        'Certifications',
        <ul className="space-y-1.5">
          {resume.certifications.filter(certificationHasContent).map(item => (
            <li key={item.id} className="flex justify-between gap-4 text-[10px] leading-relaxed text-[#252525]"><span>• {certificationLabel(item)}</span><span className="text-[#555] shrink-0">{item.date}</span></li>
          ))}
        </ul>,
      )}

      {resume.achievements.filter(Boolean).length > 0 && section(
        'Achievements & Additional',
        <ul className="list-disc pl-4 space-y-0.5">
          {resume.achievements.filter(Boolean).map((item, index) => (
            <li key={index} className="text-[10px] leading-relaxed text-[#252525]">{item}</li>
          ))}
        </ul>,
      )}
    </>
  );

  return (
    <Overlay darkMode={darkMode} onClose={onClose}>
      <div className="w-full max-w-6xl h-[94vh] rounded-[24px] bg-[#EDE9E2] p-4 flex flex-col overflow-hidden">
        <div className="flex items-center justify-between pb-3">
          <div>
            <div className="text-[11px] font-bold text-[#0A3323]">Resume Preview</div>
            <div className="text-[8px] text-[#0A3323]/55">
              {reviewingSection
                ? `Reviewing ${reviewingSection === 'Personal' ? 'Personal Details' : reviewingSection}`
                : `${template.label} · ${template.description}`}
            </div>
          </div>

          <div className="flex gap-2">
            <button
              onClick={onExport}
              className="rounded-xl bg-[#0A3323] text-[#F7F4D5] px-3 py-2 text-[8px] font-bold cursor-pointer"
            >
              <Download className="w-3.5 h-3.5 inline mr-1" />
              Export
            </button>
            <button
              onClick={onClose}
              className="w-8 h-8 rounded-full bg-white flex items-center justify-center cursor-pointer"
              aria-label="Close preview"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        <div className="flex-1 overflow-auto velora-scroll flex justify-center">
          <div style={{ fontFamily: 'Arial, Helvetica, sans-serif' }} className={`w-[820px] min-h-[1120px] bg-white shadow-2xl text-[#181818] px-12 py-11 my-2 font-sans break-words [overflow-wrap:anywhere] ${
            isModern ? 'border-t-[5px] border-[#0A3323]' : ''
          }`}>
            <div className={headerClass}>
              <div className={`${isExecutive ? 'text-center' : 'flex items-start justify-between gap-5'}`}>
                <div className="min-w-0 flex-1">
                  <h1 className={`font-sans font-bold text-[#0A3323] leading-tight ${
                    isExecutive
                      ? 'text-[25px] tracking-[.03em] uppercase'
                      : isModern
                        ? 'text-[27px] tracking-[-.01em]'
                        : 'text-[28px] tracking-[-.01em]'
                  }`}>
                    {resume.fullName || 'Your Name'}
                  </h1>

                  {resume.title.trim() && (
                    <div className="text-[12px] font-semibold text-[#0A3323] mt-1.5">
                      {resume.title.trim()}
                    </div>
                  )}

                  <div className={`text-[9px] text-[#555] mt-3 leading-relaxed ${
                    isExecutive ? 'justify-center' : ''
                  }`}>
                    {[resume.email, resume.phone, resume.location, resume.linkedin, resume.github, resume.portfolio]
                      .filter(Boolean)
                      .join('  •  ')}
                  </div>
                </div>

                {isPhoto && (
                  <div className="w-20 h-24 shrink-0">
                    {resume.photoDataUrl ? (
                      <img
                        src={resume.photoDataUrl}
                        alt="Resume profile"
                        className="w-full h-full object-cover rounded-lg border border-[#0A3323]/20"
                      />
                    ) : (
                      <div className="w-full h-full rounded-lg border-2 border-dashed border-[#0A3323]/20 bg-[#F5F3EE] flex flex-col items-center justify-center text-[#0A3323]/45">
                        <User className="w-7 h-7" />
                        <span className="text-[6px] font-bold mt-1">Add photo</span>
                      </div>
                    )}
                  </div>
                )}
              </div>
            </div>

            <div className={isAcademic ? 'pt-1' : ''}>
              {content}
            </div>
          </div>
        </div>

        <div className="mt-3 flex items-center justify-between gap-3 border-t border-[#0A3323]/10 pt-3">
          <div className="min-w-0">
            {reviewingSection ? (
              <>
                <div className="text-[9px] font-bold text-[#0A3323]">Does this section look right?</div>
                <div className="text-[7.5px] text-[#0A3323]/55 mt-0.5">You can edit it now or continue to the next section.</div>
              </>
            ) : (
              <div className="text-[7.5px] text-[#0A3323]/55">Preview your current resume before exporting.</div>
            )}
          </div>
          {reviewingSection && (
            <div className="flex gap-2 shrink-0">
              <button onClick={onEdit} className="rounded-xl border border-[#0A3323]/15 bg-white px-3 py-2 text-[8px] font-bold text-[#0A3323] cursor-pointer hover:bg-[#F7F4D5]">Edit {reviewingSection === 'Personal' ? 'Personal Details' : reviewingSection}</button>
              <button onClick={onContinue} className="rounded-xl bg-[#0A3323] text-[#F7F4D5] px-3 py-2 text-[8px] font-bold cursor-pointer hover:bg-[#105666]">{nextSectionLabel}</button>
            </div>
          )}
        </div>
      </div>
    </Overlay>
  );
}

function SectionCard({ children, darkMode }: { children: React.ReactNode; darkMode: boolean }) {
  return <div className={`rounded-[20px] border p-4 ${darkMode ? 'bg-[#163A2E] border-white/12 text-[#F7F4D5]' : 'bg-[#FAF8F2] border-[#17362B]/12 text-[#17362B]'}`}>{children}</div>;
}

function Card({ children, darkMode }: { children: React.ReactNode; darkMode: boolean }) {
  return <div className={`rounded-2xl border p-3.5 ${darkMode ? 'bg-[#163A2E] border-white/12 text-[#F7F4D5]' : 'bg-white border-[#17362B]/12 text-[#17362B]'}`}>{children}</div>;
}

function Input({ label, value, onChange, placeholder, darkMode, icon }: { label: string; value: string; onChange: (value: string) => void; placeholder?: string; darkMode: boolean; icon?: React.ReactNode }) {
  return <label className="space-y-1.5 block min-w-0"><span className={`text-[9px] uppercase tracking-[.11em] font-bold flex items-center gap-1 truncate ${darkMode ? 'text-[#D7E1DB]' : 'text-[#40594F]'}`}>{icon}{label}</span><input value={value} onChange={e => onChange(e.target.value)} placeholder={placeholder} className={`w-full rounded-xl border px-3 py-2.5 text-[10px] outline-none focus:ring-1 focus:ring-[#105666] ${darkMode ? 'bg-[#0D2D22] border-white/14 text-[#F7F4D5] placeholder:text-[#B8C5BD]/65' : 'bg-white border-[#17362B]/14 text-[#17362B] placeholder:text-[#718078]'}`} /></label>;
}

function TextArea({ label, value, onChange, placeholder, rows, darkMode }: { label: string; value: string; onChange: (value: string) => void; placeholder?: string; rows: number; darkMode: boolean }) {
  return <label className="space-y-1.5 block min-w-0"><span className={`text-[9px] uppercase tracking-[.11em] font-bold truncate ${darkMode ? 'text-[#D7E1DB]' : 'text-[#40594F]'}`}>{label}</span><textarea value={value} onChange={e => onChange(e.target.value)} placeholder={placeholder} rows={rows} className={`w-full rounded-xl border px-3 py-3 text-[10px] leading-relaxed outline-none resize-none focus:ring-1 focus:ring-[#105666] ${darkMode ? 'bg-[#0D2D22] border-white/14 text-[#F7F4D5] placeholder:text-[#B8C5BD]/65' : 'bg-white border-[#17362B]/14 text-[#17362B] placeholder:text-[#718078]'}`} /></label>;
}

function IconButton({ onClick, children }: { onClick: () => void; children: React.ReactNode }) {
  return <button onClick={onClick} className="w-8 h-8 rounded-xl border border-[#D3968C]/20 text-[#D3968C] flex items-center justify-center cursor-pointer hover:bg-[#D3968C]/10 shrink-0">{children}</button>;
}

function PrimaryButton({ onClick, label, icon, darkMode = false }: { onClick: () => void; label: string; icon: React.ReactNode; darkMode?: boolean }) {
  return <button onClick={onClick} className={`rounded-xl px-3 py-2 text-[8px] font-bold flex items-center gap-1.5 cursor-pointer shrink-0 ${darkMode ? 'bg-[#839958] text-[#071F15] hover:bg-[#95AA68]' : 'bg-[#0A3323] text-white hover:bg-[#105666]'}`}>{icon}{label}</button>;
}

function CollectionSection({ darkMode, title, helper, button, onAdd, empty, children }: { darkMode: boolean; title: string; helper: string; button: string; onAdd: () => void; empty: string; children: React.ReactNode }) {
  const hasChildren = React.Children.count(children) > 0;
  return <div className="space-y-4"><div className="flex items-center justify-between min-w-0 gap-2"><div className="min-w-0"><h3 className={`text-[15px] font-bold truncate ${darkMode ? 'text-[#F0F4ED]' : 'text-[#17362B]'}`}>{title}</h3><p className={`text-[9px] mt-1 truncate ${darkMode ? 'text-[#CBD7D1]' : 'text-[#5B6E66]'}`}>{helper}</p></div><PrimaryButton onClick={onAdd} label={button} icon={<Plus className="w-3.5 h-3.5" />} darkMode={darkMode} /></div>{hasChildren ? <div className="space-y-3">{children}</div> : <div className={`rounded-2xl border-2 border-dashed border-[#839958]/25 p-8 text-center ${darkMode ? 'bg-[#163A2E] text-[#F0F4ED]' : 'bg-[#F7F4D5]/45 text-[#17362B]'}`}><FileText className="w-6 h-6 mx-auto text-[#839958]" /><div className="text-[10px] font-bold mt-2">{empty}</div><div className={`text-[9px] mt-1 ${darkMode ? 'text-[#CBD7D1]' : 'text-[#5B6E66]'}`}>Use the action above to add your first item.</div></div>}</div>;
}

function Overlay({ children, onClose }: { children: React.ReactNode; onClose: () => void; darkMode?: boolean }) {
  return <div className="fixed inset-0 z-[70] bg-black/55 backdrop-blur-sm p-4 flex items-center justify-center" onMouseDown={e => { if (e.target === e.currentTarget) onClose(); }}>{children}</div>;
}

function PreviewSection({ title, children }: { title: string; children: React.ReactNode }) {
  return <section className="mt-6"><h2 className="text-[12px] font-bold uppercase tracking-[.12em] text-[#0A3323] border-b border-[#0A3323]/15 pb-1.5 mb-2.5">{title}</h2>{children}</section>;
}
