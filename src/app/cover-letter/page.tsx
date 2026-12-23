'use client';

import React, { useMemo, useRef, useState } from 'react';

type Template = 'Classic' | 'Modern' | 'Minimal' | 'Creative' | 'Professional';

const templates: { name: Template; tone: string; accent: string }[] = [
  { name: 'Classic', tone: 'Traditional', accent: '#315b45' },
  { name: 'Modern', tone: 'Contemporary', accent: '#d98f91' },
  { name: 'Minimal', tone: 'Clean', accent: '#b9a58a' },
  { name: 'Creative', tone: 'Expressive', accent: '#e5a84d' },
  { name: 'Professional', tone: 'Corporate', accent: '#286b70' },
];

function Icon({ name, size = 20 }: { name: string; size?: number }) {
  const common = { width: size, height: size, viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', strokeWidth: 1.7, strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const };
  const paths: Record<string, React.ReactNode> = {
    dashboard: <><rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/></>,
    resume: <><path d="M6 2.8h8l4 4V21H6z"/><path d="M14 3v5h5M9 12h6M9 16h6"/></>,
    ats: <><circle cx="11" cy="11" r="7.5"/><path d="m16.5 16.5 4 4M8.5 11l1.7 1.7 3.5-3.7"/></>,
    letter: <><path d="M5 3h10l4 4v14H5z"/><path d="M15 3v5h4M8 12h8M8 16h8"/></>,
    skill: <><path d="M12 3 14 5.2l3-.2.8 2.8 2.5 1.7-1 2.8 1 2.8-2.5 1.7-.8 2.8-3-.2L12 22l-2-2.2-3 .2-.8-2.8-2.5-1.7 1-2.8-1-2.8 2.5-1.7L7 5l3 .2z"/><circle cx="12" cy="12" r="3"/></>,
    portfolio: <><rect x="3" y="7" width="18" height="14" rx="2"/><path d="M8 7V4h8v3M3 12h18M10 12v2h4v-2"/></>,
    interview: <><rect x="4" y="5" width="16" height="14" rx="3"/><path d="M8 10h8M8 14h5M12 2v3"/></>,
    documents: <><path d="M6 3h9l4 4v14H6z"/><path d="M15 3v5h4M9 12h7M9 16h7"/></>,
    settings: <><circle cx="12" cy="12" r="3"/><path d="m19 13.5 1.2 1-.9 1.8-1.6-.2-1.1 1.2.2 1.6-1.8.9-1-1.2h-1.8l-1 1.2-1.8-.9.2-1.6-1.1-1.2-1.6.2-.9-1.8 1.2-1v-1.8l-1.2-1 .9-1.8 1.6.2 1.1-1.2-.2-1.6 1.8-.9 1 1.2h1.8l1-1.2 1.8.9-.2 1.6 1.1 1.2 1.6-.2.9 1.8-1.2 1z"/></>,
    eye: <><path d="M2 12s3.5-6 10-6 10 6 10 6-3.5 6-10 6S2 12 2 12Z"/><circle cx="12" cy="12" r="2.5"/></>,
    edit: <><path d="m4 16.5-.8 4.3 4.3-.8L19 8.5 15.5 5z"/><path d="m13.8 6.7 3.5 3.5"/></>,
    download: <><path d="M12 3v12m-4-4 4 4 4-4M4 17v4h16v-4"/></>,
    upload: <><path d="M12 16V4m-4 4 4-4 4 4M4 17v3h16v-3"/></>,
    sparkle: <><path d="m12 2 1.8 6.2L20 10l-6.2 1.8L12 18l-1.8-6.2L4 10l6.2-1.8z"/><path d="m19 15 .9 2.1L22 18l-2.1.9L19 21l-.9-2.1L16 18l2.1-.9z"/></>,
    palette: <><path d="M12 3a9 9 0 1 0 0 18h1.2a2 2 0 0 0 1.5-3.3 1.8 1.8 0 0 1 1.4-3h1A4.9 4.9 0 0 0 22 9.8C22 6 17.5 3 12 3Z"/><circle cx="7.5" cy="10" r=".8"/><circle cx="10" cy="6.8" r=".8"/><circle cx="15" cy="7" r=".8"/></>,
    file: <><path d="M5 3h10l4 4v14H5z"/><path d="M15 3v5h4"/><path d="M8 13h8M8 17h6"/></>,
    arrow: <><path d="M5 12h14m-6-6 6 6-6 6"/></>,
    chevron: <path d="m9 18 6-6-6-6"/>,
    signout: <><path d="M10 17l5-5-5-5M15 12H3"/><path d="M13 3h6a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-6"/></>,
  };
  return <svg {...common}>{paths[name] || paths.file}</svg>;
}

function LotusMark({ small = false }: { small?: boolean }) {
  return <svg width={small ? 30 : 76} height={small ? 30 : 76} viewBox="0 0 80 80" fill="none" aria-hidden="true">
    <path d="M40 55C21 55 12 44 11 32c13 1 24 8 29 23Z" fill="#8DA77D"/>
    <path d="M40 55c19 0 28-11 29-23-13 1-24 8-29 23Z" fill="#8DA77D"/>
    <path d="M40 52C26 42 26 25 40 12c14 13 14 30 0 40Z" fill="#DDA4A0"/>
    <path d="M40 51C31 38 34 23 40 15c6 8 9 23 0 36Z" fill="#F2D8C9"/>
    <path d="M20 59c11 6 29 6 40 0" stroke="#D8B77C" strokeWidth="2.5" strokeLinecap="round"/>
  </svg>;
}

export default function CoverLetterBuilderPage() {
  const [jobDescription, setJobDescription] = useState('');
  const [personalTouch, setPersonalTouch] = useState('');
  const [selectedTemplate, setSelectedTemplate] = useState<Template>('Classic');
  const [company, setCompany] = useState('Northstar Digital');
  const [role, setRole] = useState('Frontend Developer');
  const [isEditing, setIsEditing] = useState(false);
  const [generated, setGenerated] = useState(false);
  const [darkMode, setDarkMode] = useState(false);
  const [letter, setLetter] = useState(`Dear Hiring Manager,\n\nI am writing to express my interest in the Frontend Developer position at ABC Technologies. With a background in Information Technology, I have developed practical skills in responsive web development, accessibility and collaborative problem-solving. I enjoy turning complex requirements into clear, reliable digital experiences.\n\nIn recent projects, I built a volunteer coordination portal and redesigned an online learning interface, strengthening my ability to work with feedback, communicate ideas and deliver polished solutions.\n\nI am excited about the opportunity to contribute to your team and grow as a professional in web development.\n\nThank you for considering my application.\n\nBest regards,\nAlex Morgan`);
  const fileRef = useRef<HTMLInputElement>(null);
  const template = templates.find((item) => item.name === selectedTemplate)!;

  const previewLetter = useMemo(() => letter.replaceAll('Frontend Developer', role).replaceAll('ABC Technologies', company || 'your organization'), [letter, role, company]);

  function generateLetter() {
    const extra = personalTouch.trim() ? `\n\nI would also like to highlight ${personalTouch.trim()}.` : '';
    const jdLine = jobDescription.trim() ? `\n\nI have reviewed the role requirements and am particularly interested in contributing to the responsibilities outlined for this position.` : '';
    setLetter(`Dear Hiring Manager,\n\nI am writing to express my interest in the ${role} position at ${company || 'your organization'}. With a background in Information Technology, I have developed practical skills relevant to this role and enjoy building thoughtful, user-focused solutions.\n\nThrough a volunteer coordination portal and an online learning interface project, I have strengthened my problem-solving, collaboration and development skills. I am eager to bring this practical mindset to your team.${jdLine}${extra}\n\nThank you for considering my application. I would welcome the opportunity to discuss how my interests and skills align with your team.\n\nBest regards,\nAlex Morgan`);
    setGenerated(true);
    setIsEditing(false);
  }

  function downloadLetter() {
    const blob = new Blob([previewLetter], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a'); a.href = url; a.download = 'Velora-Cover-Letter.txt'; a.click(); URL.revokeObjectURL(url);
  }

  return (
    <main className={`velora-cover ${darkMode ? 'dark-mode' : ''}`}>
      <style jsx global>{`
        @import url('https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;600;700&family=Playfair+Display:wght@600;700&display=swap');
        *{box-sizing:border-box} body{margin:0;background:#f7f4eb;color:#153d30;font-family:'DM Sans',sans-serif}
        .velora-cover{width:100%;max-width:100vw;min-height:100vh;background:radial-gradient(ellipse at 85% 12%,#f8e8e1 0,transparent 28%),linear-gradient(115deg,#f5f0e4,#fbf8f0 58%,#f6f0e5);padding:clamp(10px,1.2vw,18px);display:grid;grid-template-columns:clamp(184px,17vw,224px) minmax(0,1fr);gap:clamp(10px,1.2vw,18px);position:relative;overflow-x:hidden;overflow-y:visible}
        .velora-cover:before{content:'';position:absolute;right:-70px;top:80px;width:340px;height:340px;border-radius:50%;background:radial-gradient(circle,#e3eadb 0,rgba(227,234,219,0) 70%);pointer-events:none}
        .vc-sidebar{position:relative;z-index:1;background:rgba(242,236,222,.92);border:1px solid #e4ddcc;border-radius:22px;padding:12px 10px;display:flex;flex-direction:column;min-height:calc(100vh - 2.4vw);box-shadow:0 8px 24px rgba(38,59,43,.06);min-width:0}
        .vc-brand{height:94px;flex:none;border-radius:16px;background:#0A3323;display:flex;flex-direction:column;align-items:center;justify-content:center;color:#F7F4D5;box-shadow:0 5px 12px #123c2c24;margin-bottom:0;border:1px solid #83995855}.vc-brand strong{font-family:'Playfair Display',serif;font-size:18px;letter-spacing:2px;margin-top:0}.vc-brand span{font-size:8px;letter-spacing:2px;color:#D3968C;margin-top:4px}
        .vc-sidebar-inner{display:flex;flex-direction:column;gap:14px;flex:1}.vc-nav{display:flex;flex-direction:column;gap:3px;flex:1}.vc-nav a{height:39px;display:flex;align-items:center;gap:11px;padding:0 12px;border-radius:12px;text-decoration:none;color:#0A3323cc;font-size:12px;font-weight:600}.vc-nav a svg{color:#688b72}.vc-nav a.active{background:#F7F4D5;color:#0A3323;font-weight:700}.vc-nav a.active svg{color:#174c3b}.vc-side-bottom{margin-top:auto}.vc-profile{background:#105666;color:white;border-radius:13px;padding:9px;display:flex;align-items:center;gap:9px;margin-top:12px}.vc-avatar{width:31px;height:31px;border-radius:9px;background:#839958;color:#fff;display:grid;place-items:center;font-weight:700;overflow:hidden}.vc-profile b{font-size:13px}.vc-profile small{display:block;color:#d6e6dc;font-size:11px;margin-top:2px}.vc-signout{display:flex;align-items:center;gap:9px;padding:10px 9px 2px;color:#0A3323cc;font-size:12px;font-weight:700;text-decoration:none}
        .vc-brand-mark{width:34px;height:29px;display:grid;place-items:center;position:relative;margin-bottom:3px}.vc-brand-mark img{width:100%;height:100%;object-fit:contain;position:absolute;inset:0}.vc-brand-mark svg{width:100%;height:100%}.vc-theme-toggle{flex:none;border:1px solid #d9dfd2;background:#fffdf6;color:#174331;border-radius:999px;padding:9px 15px;font:600 12px 'DM Sans',sans-serif;cursor:pointer}.vc-theme-toggle:hover{background:#edf2e7}.velora-cover.dark-mode{background:linear-gradient(115deg,#14271f,#1b3027 58%,#182a23);color:#f5f2e8}.velora-cover.dark-mode .vc-sidebar,.velora-cover.dark-mode .vc-builder,.velora-cover.dark-mode .vc-preview{background:#20372d;border-color:#385044}.velora-cover.dark-mode .vc-title h1,.velora-cover.dark-mode .vc-title p,.velora-cover.dark-mode .vc-step,.velora-cover.dark-mode .vc-label strong,.velora-cover.dark-mode .vc-preview-title{color:#f3f0e5}.velora-cover.dark-mode .vc-form,.velora-cover.dark-mode .vc-steps{border-color:#40574a}.velora-cover.dark-mode .vc-theme-toggle{background:#29483a;color:#fff;border-color:#56705d}.velora-cover.dark-mode .vc-paper{background:#fdfcf8;color:#20283a}.velora-cover.dark-mode .vc-nav a{color:#e7eee6}.velora-cover.dark-mode .vc-nav a.active{background:#839958;color:#fff}.velora-cover.dark-mode .vc-signout{color:#e7eee6}.vc-main{position:relative;z-index:1;min-width:0;width:100%;max-width:100%;}.vc-header{display:flex;align-items:center;justify-content:space-between;gap:16px;padding:4px 6px 14px;min-width:0}.vc-title{display:flex;align-items:center;gap:14px;min-width:0}.vc-lotus{width:68px;height:68px;border-radius:50%;background:#fff9f1;border:1px solid #eadbc9;display:grid;place-items:center;flex:none}.vc-title h1{font-family:'Playfair Display',serif;font-size:clamp(27px,2.5vw,36px);line-height:1.1;margin:0;color:#102f28}.vc-title p{margin:6px 0 0;font-size:clamp(12px,1.1vw,15px);font-style:italic;color:#466c59}
        .vc-workspace{display:grid;width:100%;min-width:0;grid-template-columns:minmax(0,.94fr) minmax(0,1.06fr);gap:12px;align-items:stretch}.vc-builder,.vc-preview{background:rgba(255,255,255,.88);width:100%;border:1px solid #e7e1d5;border-radius:24px;box-shadow:0 8px 24px rgba(39,59,46,.07);min-width:0}.vc-builder{overflow:hidden;display:flex;flex-direction:column}.vc-steps{height:64px;display:flex;align-items:center;justify-content:center;gap:17px;border-bottom:1px solid #eee8dc;padding:0 16px}.vc-step{display:flex;align-items:center;gap:10px;white-space:nowrap;font-size:14px;color:#263e35}.vc-step .num{width:34px;height:34px;border-radius:50%;border:1.5px solid #c8d3bd;display:grid;place-items:center;font-weight:600;color:#355b48;background:#f9faf5}.vc-step.active .num{background:#104331;color:#fff;border-color:#104331}.vc-step-line{height:1px;width:34px;background:#9bb29b}.vc-form{padding:19px 20px 15px;display:flex;flex-direction:column;gap:17px;flex:1;min-height:0;overflow-y:auto;overflow-x:hidden}.vc-label{display:flex;align-items:flex-start;gap:13px;margin-bottom:10px}.vc-label svg{color:#1b4a39;margin-top:2px;flex:none}.vc-label strong{display:block;font-size:15px;color:#173d30}.vc-label small{display:block;color:#788079;font-size:13px;margin-top:3px}.vc-textarea-wrap{position:relative}.vc-textarea{width:100%;height:104px;resize:vertical;border:1px solid #d9d9ce;border-radius:17px;background:#fffefa;padding:17px 18px;color:#203b31;font:14px 'DM Sans',sans-serif;outline:none}.vc-textarea:focus,.vc-input:focus{border-color:#78977b;box-shadow:0 0 0 3px #dfe9dc}.vc-upload{position:absolute;right:10px;bottom:10px;border:1px solid #e5e2d5;background:#f8f7ef;border-radius:22px;padding:8px 13px;display:flex;align-items:center;gap:7px;color:#345543;font-size:12px;cursor:pointer}.vc-upload input{display:none}.vc-template-grid{display:grid;grid-template-columns:repeat(5,minmax(0,1fr));gap:8px}.vc-template{border:1px solid #dedbd0;border-radius:13px;background:#fffdfa;padding:7px 7px 8px;cursor:pointer;min-width:0;color:#193c30}.vc-template.selected{border:2px solid #214f3c;padding:6px;box-shadow:0 0 0 2px #e3eadc}.vc-template-name{font-size:12px;font-weight:600;text-align:center;margin-top:7px}.vc-mini-page{height:82px;border-radius:8px;background:#fff;box-shadow:0 1px 5px #263d2b14;padding:9px 8px;position:relative;overflow:hidden;border-top:5px solid var(--template-accent)}.vc-mini-page:before{content:'';display:block;width:33%;height:5px;border-radius:4px;background:var(--template-accent);opacity:.7;margin-bottom:9px}.vc-mini-page i{display:block;height:3px;border-radius:4px;background:#d7d9d2;margin:5px 0;width:90%}.vc-mini-page i:nth-child(3){width:70%}.vc-mini-page i:nth-child(4){width:82%}.vc-mini-page i:nth-child(5){width:58%;margin-top:11px}.vc-mini-page i:nth-child(6){width:92%}.vc-mini-page i:nth-child(7){width:75%}.vc-check{position:absolute;right:5px;top:5px;width:19px;height:19px;border-radius:50%;background:#164a36;color:white;display:grid;place-items:center;font-size:11px}.vc-input{width:100%;height:48px;border:1px solid #dedbd0;border-radius:15px;padding:0 16px;background:#fffefa;font:14px 'DM Sans',sans-serif;color:#1b3d31;outline:none}.vc-personal{position:relative}.vc-personal .vc-spark{position:absolute;right:16px;top:14px;color:#df9e9c}.vc-generate-wrap{padding:0 20px 16px;background:linear-gradient(180deg,transparent,#fff 20%)}.vc-generate{height:48px;width:100%;border:0;border-radius:30px;background:linear-gradient(100deg,#15523b,#0e3e2e);color:white;font:700 15px 'DM Sans',sans-serif;cursor:pointer;display:flex;align-items:center;justify-content:center;gap:11px;box-shadow:0 5px 12px #174a3420}.vc-generate:hover{filter:brightness(1.08)}
        .vc-preview{padding:15px;display:flex;flex-direction:column;min-height:650px;background:linear-gradient(145deg,#fffefa,#f8f7ef)}.vc-preview-head{display:flex;align-items:center;justify-content:space-between;gap:12px;margin-bottom:16px}.vc-preview-title{display:flex;align-items:center;gap:12px;font-size:18px;font-weight:700;color:#173a30}.vc-preview-actions{display:flex;gap:10px}.vc-btn{height:42px;padding:0 17px;border-radius:25px;border:1px solid #ddd8c8;background:#fffdf6;color:#254c3b;display:flex;align-items:center;gap:8px;font:600 13px 'DM Sans',sans-serif;cursor:pointer}.vc-btn.primary{background:#104531;border-color:#104531;color:white}.vc-paper{background:#fff;border:1px solid #eee9df;border-radius:16px;box-shadow:0 3px 12px #2c45300c;padding:25px 28px 22px;flex:1;position:relative;overflow:hidden;color:#17243a}.vc-paper:before{content:'';position:absolute;right:-55px;top:-65px;width:210px;height:210px;border-radius:50%;background:radial-gradient(circle,#e6eddf 0,rgba(230,237,223,0) 70%);pointer-events:none}.vc-paper-head{position:relative;border-bottom:1px solid #a9b99e;padding-bottom:17px;margin-bottom:26px}.vc-paper-head h2{font-family:'Playfair Display',serif;font-size:25px;margin:0 0 5px;color:#182235}.vc-paper-head p{margin:3px 0;font-size:13px;color:#293348}.vc-paper-body{white-space:pre-wrap;font:14px/1.8 'DM Sans',sans-serif;position:relative;z-index:1;color:#20283a}.vc-paper-edit{width:100%;min-height:420px;border:1px solid #d9dfd2;border-radius:10px;padding:12px;font:14px/1.8 'DM Sans',sans-serif;color:#20283a;resize:vertical}.vc-paper-lotus{position:absolute;right:22px;bottom:18px;color:#92a77d;opacity:.8}.vc-edit-note{font-size:12px;color:#6d7b70;margin-top:8px}
        @media(max-width:1100px){.velora-cover{grid-template-columns:190px minmax(0,1fr);gap:12px}.vc-workspace{grid-template-columns:minmax(0,1fr)}.vc-preview{min-height:620px}.vc-tip{max-width:280px}.vc-title h1{font-size:30px}}
        @media(max-width:760px){.velora-cover{display:block;width:100%;padding:10px}.vc-sidebar{min-height:auto;margin-bottom:14px}.vc-brand{height:80px;flex-direction:row;gap:10px}.vc-brand strong{font-size:19px}.vc-brand span{display:none}.vc-nav{grid-template-columns:repeat(2,minmax(0,1fr))}.vc-nav a{height:40px;font-size:12px;padding:0 8px;gap:7px}.vc-profile,.vc-signout{display:none}.vc-header{padding:8px 2px 16px;align-items:flex-start;flex-direction:column}.vc-lotus{width:58px;height:58px}.vc-title h1{font-size:27px}.vc-title p{font-size:13px}.vc-tip{max-width:none;width:100%}.vc-steps{gap:7px;height:64px}.vc-step{gap:5px;font-size:11px}.vc-step .num{width:27px;height:27px}.vc-step-line{width:14px}.vc-form{padding:18px 15px;gap:18px}.vc-template-grid{gap:6px}.vc-mini-page{height:76px;padding:6px}.vc-template-name{font-size:10px}.vc-generate-wrap{padding:0 15px 16px}.vc-preview{padding:12px;min-height:600px}.vc-preview-head{align-items:flex-start;flex-direction:column}.vc-paper{padding:22px 18px}.vc-paper-head h2{font-size:21px}}

        /* Desktop: fit the complete builder and preview inside one viewport */
        @media (min-width: 1101px) {
          html, body { height:100%; overflow:hidden; }
          .velora-cover {
            height:100dvh; min-height:0; max-height:100dvh; overflow:hidden;
            padding:10px 12px; gap:12px;
            grid-template-columns:190px minmax(0,1fr);
          }
          .vc-sidebar { height:calc(100dvh - 20px); min-height:0; padding:10px 9px; border-radius:20px; }
          .vc-brand { height:94px; margin-bottom:12px; border-radius:15px; }
          .vc-brand svg { width:48px; height:48px; }
          .vc-brand strong { font-size:20px; letter-spacing:2px; }
          .vc-brand span { font-size:9px; margin-top:2px; }
          .vc-nav { gap:2px; }
          .vc-nav a { height:37px; padding:0 10px; gap:9px; font-size:12px; border-radius:10px; }
          .vc-nav a svg { width:17px; height:17px; }
          .vc-profile { padding:8px; margin-top:10px; }
          .vc-avatar { width:31px; height:31px; }
          .vc-signout { padding:10px 9px 2px; font-size:12px; }
          .vc-main { height:calc(100dvh - 20px); min-height:0; display:flex; flex-direction:column; overflow:hidden; }
          .vc-header { flex:0 0 86px; min-height:0; padding:2px 4px 10px; gap:12px; }
          .vc-title { gap:10px; }
          .vc-lotus { width:54px; height:54px; }
          .vc-lotus svg { width:46px; height:46px; }
          .vc-title h1 { font-size:clamp(24px,2vw,30px); font-weight:700; }
          .vc-title p { font-size:12px; margin-top:3px; }
          .vc-tip { max-width:300px; padding:9px 14px; font-size:11px; }
          .vc-tip .star { font-size:20px; }
          .vc-workspace { flex:1 1 auto; min-height:0; grid-template-columns:minmax(0,.92fr) minmax(0,1.08fr); gap:10px; }
          .vc-builder, .vc-preview { min-height:0; height:100%; border-radius:18px; }
          .vc-builder { overflow:hidden; }
          .vc-steps { height:48px; flex:0 0 48px; gap:12px; padding:0 10px; }
          .vc-step { gap:7px; font-size:12px; }
          .vc-step .num { width:27px; height:27px; font-size:12px; }
          .vc-step-line { width:22px; }
          .vc-form { min-height:0; padding:11px 14px 8px; gap:10px; overflow-y:auto; overflow-x:hidden; scrollbar-width:thin; scrollbar-color:#9caf83 transparent; }
          .vc-label { gap:9px; margin-bottom:5px; }
          .vc-label svg { width:21px; height:21px; }
          .vc-label strong { font-size:13px; }
          .vc-label small { font-size:10px; margin-top:1px; }
          .vc-textarea { height:70px; min-height:70px; resize:none; padding:10px 12px; font-size:12px; border-radius:12px; }
          .vc-upload { right:7px; bottom:7px; padding:6px 9px; font-size:10px; }
          .vc-template-grid { gap:6px; }
          .vc-template { padding:5px 5px 6px; border-radius:10px; }
          .vc-template.selected { padding:4px; }
          .vc-mini-page { height:62px; padding:6px; border-top-width:4px; }
          .vc-mini-page:before { height:4px; margin-bottom:6px; }
          .vc-mini-page i { height:2px; margin:4px 0; }
          .vc-template-name { font-size:10px; margin-top:4px; }
          .vc-check { width:15px; height:15px; font-size:9px; }
          .vc-input { height:36px; border-radius:11px; padding:0 11px; font-size:11px; }
          .vc-personal .vc-spark { top:9px; right:11px; }
          .vc-generate-wrap { flex:0 0 54px; padding:5px 14px 9px; }
          .vc-generate { height:38px; font-size:12px; }
          .vc-preview { padding:11px; overflow:hidden; min-height:0; }
          .vc-preview-head { flex:0 0 40px; margin-bottom:8px; gap:8px; }
          .vc-preview-title { gap:8px; font-size:14px; }
          .vc-preview-title svg { width:21px; height:21px; }
          .vc-preview-actions { gap:6px; }
          .vc-btn { height:33px; padding:0 11px; gap:6px; font-size:11px; }
          .vc-paper { min-height:0; padding:17px 20px; border-radius:12px; }
          .vc-paper-head { padding-bottom:10px; margin-bottom:13px; }
          .vc-paper-head h2 { font-size:20px; }
          .vc-paper-head p { font-size:10px; }
          .vc-paper-body { font-size:11px; line-height:1.45; overflow-wrap:anywhere; }
          .vc-paper-edit { min-height:0; height:calc(100% - 90px); font-size:11px; line-height:1.45; overflow-y:auto; }
          .vc-paper-lotus { right:12px; bottom:10px; }
          .vc-paper-lotus svg { width:24px; height:24px; }
        }
        @media (min-width:761px) and (max-width:1100px) {
          .velora-cover { min-height:100dvh; }
          .vc-workspace { grid-template-columns:minmax(0,1fr); }
          .vc-preview { min-height:560px; }
        }
        /* Final viewport and dashboard alignment fixes */
        @media (min-width: 1101px) {
          html, body { width:100%; height:100%; margin:0; overflow:hidden; }
          .velora-cover { height:100dvh; min-height:0; max-height:100dvh; overflow:hidden; padding:12px 14px; gap:14px; grid-template-columns:224px minmax(0,1fr); }
          .vc-sidebar { height:calc(100dvh - 24px); min-height:0; padding:13px 12px; border-radius:24px; }
          .vc-brand { height:108px; flex:none; margin:0 0 10px; }
          .vc-brand-mark { width:32px; height:30px; margin-bottom:2px; }
          .vc-brand-mark img { width:100%; height:100%; object-fit:contain; }
          .vc-brand strong { font-size:18px; }
          .vc-brand span { font-size:9px; }
          .vc-sidebar-inner { gap:8px; }
          .vc-nav { gap:2px; }
          .vc-nav a { height:42px; padding:0 13px; gap:12px; font-size:13px; border-radius:12px; }
          .vc-nav a svg { width:18px; height:18px; }
          .vc-profile { min-height:56px; padding:9px; margin-top:8px; }
          .vc-main { height:calc(100dvh - 24px); min-height:0; display:flex; flex-direction:column; overflow:hidden; }
          .vc-header { flex:0 0 66px; min-height:66px; padding:2px 5px 10px; align-items:center; }
          .vc-title { gap:0; }
          .vc-title h1 { font-size:clamp(24px,2vw,30px); font-weight:700; }
          .vc-title p { font-size:12px; margin-top:3px; }
          .vc-theme-toggle { width:42px; height:42px; padding:0; display:grid; place-items:center; border-radius:50%; font-size:0; box-shadow:0 2px 7px rgba(20,50,35,.08); }
          .vc-theme-toggle::before { content:'☾'; font-size:21px; line-height:1; }
          .velora-cover.dark-mode .vc-theme-toggle::before { content:'☀'; font-size:19px; }
          .vc-workspace { flex:1 1 auto; min-height:0; grid-template-columns:minmax(0,.96fr) minmax(0,1.04fr); gap:12px; }
          .vc-builder, .vc-preview { height:100%; min-height:0; border-radius:20px; }
          .vc-builder { overflow:hidden; }
          .vc-steps { height:52px; flex:0 0 52px; gap:13px; }
          .vc-form { flex:1 1 auto; min-height:0; overflow-y:auto; overscroll-behavior:contain; padding:13px 16px 12px; gap:12px; }
          .vc-generate-wrap { flex:0 0 58px; min-height:58px; display:flex; align-items:center; padding:7px 16px 10px; background:linear-gradient(180deg,rgba(255,255,255,0),#fff 24%); }
          .vc-generate { height:40px; flex:1; font-size:13px; }
          .vc-preview { display:flex; flex-direction:column; overflow:hidden; padding:13px; }
          .vc-preview-head { flex:0 0 42px; min-height:42px; margin-bottom:9px; }
          .vc-paper { flex:1 1 auto; min-height:0; overflow:hidden; padding:22px 25px; }
          .vc-paper-head { margin-bottom:18px; padding-bottom:12px; }
          .vc-paper-head h2 { font-size:23px; }
          .vc-paper-head p { font-size:11px; }
          .vc-paper-body { font-size:12px; line-height:1.65; }
          .vc-paper-edit { min-height:300px; height:calc(100% - 25px); resize:none; overflow:hidden; }
        }
        @media (min-width:761px) and (max-width:1100px) {
          .velora-cover { height:auto; min-height:100dvh; overflow:visible; grid-template-columns:190px minmax(0,1fr); }
          .vc-main { min-height:0; }
          .vc-workspace { grid-template-columns:minmax(0,1fr); }
          .vc-preview { min-height:560px; }
        }
      `}</style>

      {/* ================= LEFT SIDEBAR ================= */}
      <aside className="vc-sidebar">
        <div className="vc-sidebar-inner">
          <div className="vc-brand">
            <div className="vc-brand-mark"><img src="/logo.png" alt="Velora Lotus Logo" /></div>
            <strong>VELORA</strong>
            <span>AI CAREER COMPANION</span>
          </div>
          <nav className="vc-nav">
            <a href="/dashboard" className="active"><Icon name="dashboard"/>Dashboard</a>
            <a href="/resume-builder"><Icon name="resume"/>Resume Builder</a>
            <a href="/ats-checker"><Icon name="ats"/>ATS Checker</a>
            <a href="/cover-letter"><Icon name="letter"/>Cover Letter Builder</a>
            <a href="/skill-gap"><Icon name="skill"/>Skill Gap Analysis</a>
            <a href="/portfolio"><Icon name="portfolio"/>Portfolio Builder</a>
            <a href="/interview-prep"><Icon name="interview"/>Interview Prep</a>
            <a href="/document"><Icon name="documents"/>My Documents</a>
            <a href="/setting"><Icon name="settings"/>Settings</a>
          </nav>
        </div>
        <div className="vc-side-bottom">
          <div className="vc-profile">
            <div className="vc-avatar">👨‍💻</div>
            <div><b>My Profile</b><small>View Profile</small></div>
            <span style={{ marginLeft: 'auto' }}>›</span>
          </div>
          <a className="vc-signout" href="/login"><Icon name="signout" size={18}/>Sign Out</a>
        </div>
      </aside>

      <section className="vc-main">
        <header className="vc-header">
          <div className="vc-title"><div><h1>Cover Letter Builder</h1><p>Create a focused, professional cover letter for your next opportunity.</p></div></div>
          <button type="button" className="vc-theme-toggle" onClick={() => setDarkMode((value) => !value)} aria-label={darkMode ? 'Switch to light mode' : 'Switch to dark mode'} title={darkMode ? 'Light mode' : 'Dark mode'} />
        </header>

        <div className="vc-workspace">
          <section className="vc-builder">
            <div className="vc-steps"><div className="vc-step active"><span className="num">1</span>Job Details</div><span className="vc-step-line"/><div className="vc-step"><span className="num">2</span>Personalize</div><span className="vc-step-line"/><div className="vc-step"><span className="num">3</span>Generate</div></div>
            <div className="vc-form">
              <div>
                <div className="vc-label"><Icon name="file" size={27}/><div><strong>Job Description <span style={{ fontWeight: 400 }}>(Optional)</span></strong><small>Paste the job description for a tailored cover letter</small></div></div>
                <div className="vc-textarea-wrap"><textarea className="vc-textarea" value={jobDescription} onChange={(e) => setJobDescription(e.target.value)} placeholder="Paste job description here..."/><label className="vc-upload"><Icon name="upload" size={16}/>Upload File<input ref={fileRef} type="file" accept=".pdf,.doc,.docx,.txt" onChange={(e) => { const f = e.target.files?.[0]; if (f) setJobDescription(`[Uploaded: ${f.name}]\n` + jobDescription); }}/></label></div>
              </div>
              <div>
                <div className="vc-label"><Icon name="palette" size={27}/><div><strong>Choose a Template</strong><small>Select a template that matches your style</small></div></div>
                <div className="vc-template-grid">{templates.map((item) => <button type="button" key={item.name} className={`vc-template ${selectedTemplate === item.name ? 'selected' : ''}`} onClick={() => setSelectedTemplate(item.name)} style={{ ['--template-accent' as string]: item.accent }} aria-pressed={selectedTemplate === item.name}><div className="vc-mini-page">{selectedTemplate === item.name && <span className="vc-check">✓</span>}<i/><i/><i/><i/><i/><i/><i/></div><div className="vc-template-name">{item.name}</div></button>)}</div>
              </div>
              <div>
                <div className="vc-label"><Icon name="sparkle" size={27}/><div><strong>Add Personal Touch <span style={{ fontWeight: 400 }}>(Optional)</span></strong><small>Mention specific details, skills, achievements, etc.</small></div></div>
                <div className="vc-personal"><input className="vc-input" value={personalTouch} onChange={(e) => setPersonalTouch(e.target.value)} placeholder="e.g. Interested in AI, completed a frontend project..."/><span className="vc-spark">✦</span></div>
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
                <label style={{ fontSize: 12, color: '#607467' }}>Target role<input className="vc-input" style={{ marginTop: 6 }} value={role} onChange={(e) => setRole(e.target.value)} /></label>
                <label style={{ fontSize: 12, color: '#607467' }}>Company name<input className="vc-input" style={{ marginTop: 6 }} value={company} onChange={(e) => setCompany(e.target.value)} /></label>
              </div>
            </div>
            <div className="vc-generate-wrap"><button className="vc-generate" type="button" onClick={generateLetter}><Icon name="sparkle" size={18}/> {generated ? 'Regenerate Cover Letter' : 'Generate Cover Letter'} <Icon name="arrow" size={18}/></button></div>
          </section>

          <section className="vc-preview">
            <div className="vc-preview-head"><div className="vc-preview-title"><Icon name="eye" size={28}/>Your Cover Letter Preview</div><div className="vc-preview-actions"><button className="vc-btn" onClick={() => setIsEditing((v) => !v)}><Icon name="edit" size={17}/>{isEditing ? 'Done' : 'Edit'}</button><button className="vc-btn primary" onClick={downloadLetter}><Icon name="download" size={17}/>Download</button></div></div>
            <article className="vc-paper" style={{ borderTop: `4px solid ${template.accent}` }}>
              <div className="vc-paper-head"><h2>Alex Morgan</h2><p>Bachelor of Information Technology</p><p>Portland, OR | alex.morgan@example.com | +1 503 555 0148</p></div>
              {isEditing ? <><textarea className="vc-paper-edit" value={letter} onChange={(e) => setLetter(e.target.value)}/><div className="vc-edit-note">Edit your letter directly. Changes appear in the preview.</div></> : <div className="vc-paper-body">{previewLetter}</div>}
              <div className="vc-paper-lotus"><LotusMark small/></div>
            </article>
          </section>
        </div>
      </section>
    </main>
  );
}
