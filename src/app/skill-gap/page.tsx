'use client';

import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useVeloraTheme } from '@/component/velora-theme-provider';
import { clearVeloraSessionStorage } from '@/lib/auth-cleanup';
import {
  LayoutDashboard,
  FileText,
  Target,
  Briefcase,
  Mic,
  Folder,
  Settings,
  LogOut,
  ChevronRight,
  GraduationCap,
  Code2,
  Star,
  Info,
  Download,
  Upload,
  CheckCircle2,
  AlertCircle,
  XCircle,
  TrendingUp,
  ArrowRight,
  LayoutGrid,
  Sun,
  Moon,
  X,
  Bot,
  Send,
  BookOpen,
  Pencil,
  SlidersHorizontal,
  RotateCcw,
  Loader2,
  RefreshCw
} from 'lucide-react';

type StoredProfile = {
  name?: string;
  email?: string;
  status?: string;
  education?: string;
  stream?: string;
  specialization?: string;
  careerInterest?: string;
  skills?: string[];
  manualSkills?: string[];
  industry?: string;
  toolkit?: string[];
  helpWith?: string[];
  projectsCount?: number;
  experience?: string;
  resumeText?: string;
  resumeFileName?: string;
};

type MastersTrack = {
  badge: string;
  title: string;
  regions: string;
  exams: string;
  focus: string;
  prep: string;
  accent?: string;
};

type AiAnalysisPayload = {
  readinessScore: number;
  careerLevel: 'Beginner' | 'Intermediate' | 'Advanced';
  projectsDetected?: number;
  bars: { label: string; pct: number }[];
  strong: string[];
  improve: string[];
  missing: string[];
  additional: string[];
  priority: { name: string; note: string }[];
  salaryRange: string;
  mastersTracks: MastersTrack[];
  aiReply: string;
};

type ChatMessage = {
  role: 'user' | 'assistant';
  text: string;
};

const streamLabels: Record<string, string> = {
  CSE: 'Computer Science',
  IT: 'Information Technology',
  ECE: 'Electronics & Communication',
  EEE: 'Electrical & Electronics',
  MECH: 'Mechanical Engineering',
  CIVIL: 'Civil Engineering',
  CHEM: 'Chemical Engineering',
  BIOTECH: 'Biotechnology',
  BCA: 'Bachelor of Computer Applications',
  MCA: 'Master of Computer Applications',
  MBA: 'Master of Business Administration',
  BBA: 'Bachelor of Business Administration',
  MTECH: 'M.Tech',
  MSC: 'M.Sc',
  MCOM: 'M.Com',
  OTHER: 'Other'
};

const streamData: Record<string, { roles: string[]; skills: Record<string, string[]> }> = {
  CSE: {
    roles: [
      'Software Developer',
      'Frontend Developer',
      'Backend Developer',
      'Full Stack Developer',
      'AI / ML Engineer',
      'Data Scientist',
      'Data Analyst',
      'Cloud Engineer',
      'DevOps Engineer',
      'Cybersecurity Engineer',
      'Software Tester / QA',
      'UI / UX Designer',
      'Robotics Engineer'
    ],
    skills: {
      'Software Developer': ['Java', 'Python', 'C++', 'DSA', 'Algorithms', 'Git', 'SQL', 'OOP', 'REST APIs'],
      'Frontend Developer': ['HTML', 'CSS', 'JavaScript', 'TypeScript', 'React', 'Next.js', 'Tailwind CSS', 'Git', 'REST APIs'],
      'Backend Developer': ['Node.js', 'Java', 'Python', 'Spring Boot', 'Express.js', 'SQL', 'MongoDB', 'REST APIs', 'Git'],
      'Full Stack Developer': ['HTML', 'CSS', 'JavaScript', 'TypeScript', 'React', 'Next.js', 'Node.js', 'SQL', 'Git'],
      'AI / ML Engineer': ['Python', 'Machine Learning', 'Deep Learning', 'TensorFlow', 'PyTorch', 'NumPy', 'Pandas', 'Scikit-learn'],
      'Data Scientist': ['Python', 'Statistics', 'Pandas', 'NumPy', 'Machine Learning', 'SQL', 'Data Visualization'],
      'Data Analyst': ['SQL', 'Excel', 'Power BI', 'Tableau', 'Python', 'Pandas', 'Statistics'],
      'Cloud Engineer': ['AWS', 'Azure', 'GCP', 'Linux', 'Networking', 'Docker', 'Kubernetes', 'Terraform'],
      'DevOps Engineer': ['Linux', 'Git', 'Docker', 'Kubernetes', 'Jenkins', 'AWS', 'CI/CD'],
      'Cybersecurity Engineer': ['Networking', 'Linux', 'Ethical Hacking', 'Cybersecurity', 'Python', 'Cryptography', 'SIEM'],
      'Software Tester / QA': ['Manual Testing', 'Automation Testing', 'Selenium', 'Java', 'API Testing', 'SQL', 'Jira'],
      'UI / UX Designer': ['Figma', 'Adobe XD', 'Sketch', 'Wireframing', 'Prototyping', 'User Research', 'Visual Design', 'Design Systems', 'Usability Testing'],
      'Robotics Engineer': ['ROS', 'ROS 2', 'Python', 'C++', 'Embedded C', 'Arduino', 'Sensors', 'Computer Vision', 'SLAM']
    }
  },
  IT: {
    roles: ['Software Developer', 'Web Developer', 'Cloud Engineer', 'DevOps Engineer', 'Cybersecurity', 'Data Analyst', 'Database Administrator', 'IT Support Engineer', 'Network Engineer'],
    skills: {
      'Software Developer': ['Java', 'Python', 'JavaScript', 'SQL', 'Git', 'OOP', 'DSA'],
      'Web Developer': ['HTML', 'CSS', 'JavaScript', 'React', 'Next.js', 'Node.js', 'Git'],
      'Cloud Engineer': ['AWS', 'Azure', 'Linux', 'Docker', 'Networking', 'Kubernetes'],
      'DevOps Engineer': ['Linux', 'Docker', 'Kubernetes', 'Git', 'Jenkins', 'CI/CD', 'AWS'],
      Cybersecurity: ['Networking', 'Linux', 'Ethical Hacking', 'Cybersecurity', 'Python', 'Cryptography'],
      'Data Analyst': ['SQL', 'Excel', 'Power BI', 'Python', 'Statistics', 'Tableau'],
      'Database Administrator': ['SQL', 'MySQL', 'PostgreSQL', 'Oracle', 'Database Design', 'Linux'],
      'IT Support Engineer': ['Windows', 'Linux', 'Networking', 'Troubleshooting', 'Hardware', 'IT Support'],
      'Network Engineer': ['CCNA', 'TCP/IP', 'Routing', 'Switching', 'Linux', 'Firewalls']
    }
  },
  ECE: {
    roles: ['Embedded Systems Engineer', 'VLSI Design Engineer', 'IoT Engineer', 'Telecom Engineer', 'RF Engineer', 'FPGA Engineer', 'Hardware Design Engineer', 'Electronics Engineer'],
    skills: {
      'Embedded Systems Engineer': ['C', 'C++', 'Embedded C', 'Microcontrollers', 'Arduino', 'STM32', 'RTOS'],
      'VLSI Design Engineer': ['Verilog', 'VHDL', 'Digital Electronics', 'RTL Design', 'SystemVerilog', 'FPGA'],
      'IoT Engineer': ['IoT', 'Arduino', 'Raspberry Pi', 'Python', 'MQTT', 'Sensors', 'Embedded C'],
      'Telecom Engineer': ['Telecommunications', '5G', 'LTE', 'Networking', 'RF', 'Signal Processing'],
      'RF Engineer': ['RF Design', 'Antennas', 'Microwave', 'MATLAB', 'RF Testing'],
      'FPGA Engineer': ['Verilog', 'VHDL', 'FPGA', 'Digital Electronics', 'SystemVerilog', 'RTL'],
      'Hardware Design Engineer': ['PCB Design', 'Altium', 'KiCad', 'Digital Electronics', 'Analog Electronics', 'Circuit Design'],
      'Electronics Engineer': ['Analog Electronics', 'Digital Electronics', 'Circuit Design', 'Microcontrollers', 'PCB Design', 'MATLAB']
    }
  },
  EEE: {
    roles: ['Electrical Engineer', 'Power Systems Engineer', 'Control Systems Engineer', 'Electrical Design Engineer', 'Renewable Energy Engineer', 'Embedded Engineer', 'Automation Engineer', 'Power Electronics Engineer'],
    skills: {
      'Electrical Engineer': ['Electrical Machines', 'Power Systems', 'Circuit Analysis', 'AutoCAD', 'MATLAB', 'Electrical Design'],
      'Power Systems Engineer': ['Power Systems', 'Electrical Machines', 'ETAP', 'MATLAB', 'Protection Systems', 'High Voltage'],
      'Control Systems Engineer': ['Control Systems', 'MATLAB', 'Simulink', 'PLC', 'Automation', 'Instrumentation'],
      'Electrical Design Engineer': ['AutoCAD Electrical', 'Electrical Design', 'Circuit Design', 'ETAP', 'MATLAB'],
      'Renewable Energy Engineer': ['Solar Energy', 'Wind Energy', 'Power Electronics', 'MATLAB', 'Energy Systems'],
      'Embedded Engineer': ['Embedded C', 'C++', 'Microcontrollers', 'Arduino', 'STM32', 'RTOS'],
      'Automation Engineer': ['PLC', 'SCADA', 'Industrial Automation', 'Instrumentation', 'Control Systems'],
      'Power Electronics Engineer': ['Power Electronics', 'Converters', 'Inverters', 'MATLAB', 'Motor Drives']
    }
  },
  MECH: {
    roles: ['Design Engineer', 'Manufacturing Engineer', 'Production Engineer', 'Automotive Engineer', 'CAD Engineer', 'Quality Engineer', 'Thermal Engineer', 'Maintenance Engineer'],
    skills: {
      'Design Engineer': ['AutoCAD', 'SolidWorks', 'CATIA', 'CREO', 'GD&T', 'Engineering Drawing'],
      'Manufacturing Engineer': ['CNC', 'Manufacturing', 'Lean Manufacturing', 'Production Planning', 'CAD', 'Quality Control'],
      'Production Engineer': ['Production Planning', 'Lean Manufacturing', 'Six Sigma', 'Quality Control', 'CNC'],
      'Automotive Engineer': ['Automotive Design', 'Vehicle Dynamics', 'CAD', 'Automotive Systems', 'MATLAB'],
      'CAD Engineer': ['AutoCAD', 'SolidWorks', 'CATIA', 'CREO', '3D Modeling'],
      'Quality Engineer': ['Quality Control', 'Six Sigma', 'Root Cause Analysis', 'SPC', 'ISO'],
      'Thermal Engineer': ['Thermodynamics', 'Heat Transfer', 'ANSYS', 'CFD', 'MATLAB'],
      'Maintenance Engineer': ['Maintenance Planning', 'Mechanical Systems', 'Preventive Maintenance', 'Reliability']
    }
  },
  CIVIL: {
    roles: ['Structural Engineer', 'Site Engineer', 'Construction Engineer', 'Transportation Engineer', 'Geotechnical Engineer', 'Environmental Engineer', 'Quantity Surveyor'],
    skills: {
      'Structural Engineer': ['Structural Analysis', 'STAAD.Pro', 'ETABS', 'AutoCAD', 'Revit', 'Concrete Design'],
      'Site Engineer': ['Site Management', 'AutoCAD', 'Construction', 'Quantity Estimation', 'Safety'],
      'Construction Engineer': ['Construction Management', 'Project Planning', 'AutoCAD', 'Quantity Surveying', 'Primavera'],
      'Transportation Engineer': ['Transportation Planning', 'Highway Design', 'AutoCAD', 'GIS', 'Traffic Engineering'],
      'Geotechnical Engineer': ['Soil Mechanics', 'Foundation Design', 'Geotechnical Analysis', 'PLAXIS'],
      'Environmental Engineer': ['Environmental Engineering', 'Water Treatment', 'Waste Management', 'EIA'],
      'Quantity Surveyor': ['Quantity Estimation', 'BOQ', 'Cost Estimation', 'AutoCAD', 'Construction Contracts']
    }
  },
  CHEM: {
    roles: ['Process Engineer', 'Chemical Engineer', 'Production Engineer', 'Plant Engineer', 'Quality Engineer', 'Process Safety Engineer'],
    skills: {
      'Process Engineer': ['Process Design', 'Aspen HYSYS', 'Process Simulation', 'Heat Transfer', 'Fluid Mechanics'],
      'Chemical Engineer': ['Chemical Process', 'Thermodynamics', 'Mass Transfer', 'Heat Transfer', 'Process Control'],
      'Production Engineer': ['Production Planning', 'Process Optimization', 'Quality Control', 'Lean Manufacturing'],
      'Plant Engineer': ['Plant Operations', 'Process Safety', 'Maintenance', 'Process Control'],
      'Quality Engineer': ['Quality Control', 'Six Sigma', 'SPC', 'Root Cause Analysis'],
      'Process Safety Engineer': ['Process Safety', 'HAZOP', 'Risk Assessment', 'Industrial Safety']
    }
  },
  BIOTECH: {
    roles: ['Biotechnologist', 'Research Associate', 'Clinical Research', 'Bioinformatics', 'Quality Control', 'Biomedical Research'],
    skills: {
      Biotechnologist: ['Molecular Biology', 'Cell Culture', 'PCR', 'Biochemistry', 'Laboratory Techniques'],
      'Research Associate': ['Research Methods', 'PCR', 'Cell Culture', 'Data Analysis', 'Scientific Writing'],
      'Clinical Research': ['Clinical Trials', 'Clinical Data', 'GCP', 'Research Methods'],
      Bioinformatics: ['Python', 'R', 'Bioinformatics', 'Genomics', 'Data Analysis'],
      'Quality Control': ['Quality Control', 'GLP', 'Laboratory Techniques', 'Documentation'],
      'Biomedical Research': ['Biochemistry', 'Molecular Biology', 'Research Methods', 'Laboratory Techniques']
    }
  },
  BCA: {
    roles: ['Software Developer', 'Web Developer', 'Data Analyst', 'QA Tester', 'UI / UX Designer', 'IT Support'],
    skills: {
      'Software Developer': ['Java', 'Python', 'JavaScript', 'SQL', 'Git', 'DSA'],
      'Web Developer': ['HTML', 'CSS', 'JavaScript', 'React', 'Next.js', 'Node.js', 'Git'],
      'Data Analyst': ['Excel', 'SQL', 'Power BI', 'Python', 'Statistics'],
      'QA Tester': ['Manual Testing', 'Selenium', 'API Testing', 'SQL', 'Jira'],
      'UI / UX Designer': ['Figma', 'Wireframing', 'Prototyping', 'Visual Design', 'User Research'],
      'IT Support': ['Networking', 'Windows', 'Linux', 'Troubleshooting', 'IT Support']
    }
  },
  MCA: {
    roles: ['Software Engineer', 'Full Stack Developer', 'Data Analyst', 'AI / ML Engineer', 'Cloud Engineer', 'Cybersecurity Engineer', 'Software Tester'],
    skills: {
      'Software Engineer': ['Java', 'Python', 'C++', 'DSA', 'Algorithms', 'SQL', 'Git'],
      'Full Stack Developer': ['React', 'Next.js', 'Node.js', 'TypeScript', 'SQL', 'MongoDB', 'Git'],
      'Data Analyst': ['SQL', 'Excel', 'Power BI', 'Python', 'Statistics'],
      'AI / ML Engineer': ['Python', 'Machine Learning', 'Deep Learning', 'TensorFlow', 'PyTorch', 'Pandas'],
      'Cloud Engineer': ['AWS', 'Azure', 'Linux', 'Docker', 'Kubernetes'],
      'Cybersecurity Engineer': ['Networking', 'Linux', 'Cybersecurity', 'Ethical Hacking', 'Python'],
      'Software Tester': ['Manual Testing', 'Selenium', 'API Testing', 'SQL', 'Jira']
    }
  },
  MBA: {
    roles: ['Marketing', 'Finance', 'Human Resources', 'Business Analytics', 'Operations', 'Product Management', 'Consulting'],
    skills: {
      Marketing: ['Digital Marketing', 'SEO', 'Google Analytics', 'Content Marketing', 'Market Research', 'CRM'],
      Finance: ['Financial Analysis', 'Excel', 'Financial Modeling', 'Accounting', 'Investment Analysis'],
      'Human Resources': ['Recruitment', 'Talent Management', 'HR Analytics', 'Employee Relations', 'HR Operations'],
      'Business Analytics': ['Excel', 'SQL', 'Power BI', 'Tableau', 'Business Analytics', 'Statistics'],
      Operations: ['Supply Chain', 'Operations Management', 'Lean Management', 'Project Management'],
      'Product Management': ['Product Strategy', 'Market Research', 'Product Analytics', 'Agile', 'Roadmapping'],
      Consulting: ['Business Analysis', 'Problem Solving', 'Market Research', 'Financial Analysis', 'Presentation']
    }
  },
  BBA: {
    roles: ['Marketing', 'Finance', 'Human Resources', 'Business Development', 'Operations', 'Management'],
    skills: {
      Marketing: ['Digital Marketing', 'SEO', 'Content Marketing', 'Market Research', 'CRM'],
      Finance: ['Excel', 'Financial Analysis', 'Accounting', 'Budgeting'],
      'Human Resources': ['Recruitment', 'HR Operations', 'Employee Relations', 'HR Analytics'],
      'Business Development': ['Sales', 'Lead Generation', 'CRM', 'Negotiation', 'Communication'],
      Operations: ['Operations Management', 'Supply Chain', 'Project Management', 'Process Improvement'],
      Management: ['Leadership', 'Communication', 'Project Management', 'Problem Solving']
    }
  },
  MTECH: {
    roles: ['Advanced Software Engineering', 'AI / ML', 'Data Science', 'VLSI', 'Embedded Systems', 'Cybersecurity', 'Cloud Computing'],
    skills: {
      'Advanced Software Engineering': ['System Design', 'Algorithms', 'Java', 'Python', 'Distributed Systems', 'Git'],
      'AI / ML': ['Python', 'Machine Learning', 'Deep Learning', 'TensorFlow', 'PyTorch', 'Statistics'],
      'Data Science': ['Python', 'Statistics', 'SQL', 'Pandas', 'Machine Learning', 'Data Visualization'],
      VLSI: ['Verilog', 'VHDL', 'RTL Design', 'SystemVerilog', 'FPGA'],
      'Embedded Systems': ['Embedded C', 'C++', 'Microcontrollers', 'RTOS', 'Embedded Linux'],
      Cybersecurity: ['Cybersecurity', 'Ethical Hacking', 'Networking', 'Cryptography', 'Linux'],
      'Cloud Computing': ['AWS', 'Azure', 'Docker', 'Kubernetes', 'Cloud Architecture']
    }
  },
  MSC: {
    roles: ['Data Science', 'Statistics', 'Research', 'Software Development', 'Bioinformatics'],
    skills: {
      'Data Science': ['Python', 'Statistics', 'SQL', 'Pandas', 'Machine Learning', 'Data Visualization'],
      Statistics: ['R', 'Statistics', 'SAS', 'SPSS', 'Data Analysis'],
      Research: ['Research Methods', 'Statistical Analysis', 'Scientific Writing', 'Data Analysis'],
      'Software Development': ['Python', 'Java', 'SQL', 'Git', 'DSA'],
      Bioinformatics: ['Python', 'R', 'Genomics', 'Bioinformatics', 'Data Analysis']
    }
  },
  MCOM: {
    roles: ['Accounting', 'Finance', 'Taxation', 'Financial Analysis', 'Banking'],
    skills: {
      Accounting: ['Accounting', 'Tally', 'Excel', 'Financial Reporting', 'Bookkeeping'],
      Finance: ['Financial Analysis', 'Excel', 'Financial Modeling', 'Investment Analysis'],
      Taxation: ['Taxation', 'GST', 'Income Tax', 'Accounting', 'Excel'],
      'Financial Analysis': ['Financial Analysis', 'Excel', 'Financial Modeling', 'Accounting'],
      Banking: ['Banking Operations', 'Financial Analysis', 'Excel', 'Customer Service']
    }
  },
  OTHER: {
    roles: ['General Professional', 'Research', 'Operations', 'Design', 'Business'],
    skills: {
      'General Professional': ['Communication', 'Problem Solving', 'Microsoft Office', 'Teamwork', 'Project Management'],
      Research: ['Research Methods', 'Data Analysis', 'Scientific Writing', 'Presentation'],
      Operations: ['Operations Management', 'Project Management', 'Process Improvement', 'Excel'],
      Design: ['Figma', 'Visual Design', 'Wireframing', 'Prototyping'],
      Business: ['Communication', 'Business Analysis', 'Excel', 'Presentation', 'Negotiation']
    }
  }
};

const interestToRoleMap: Record<string, string> = {
  'frontend development': 'Frontend Developer',
  'backend development': 'Backend Developer',
  'full stack development': 'Full Stack Developer',
  'ai / ml': 'AI / ML Engineer',
  'data science': 'Data Scientist',
  'data analytics': 'Data Analyst',
  cybersecurity: 'Cybersecurity Engineer',
  'cloud & devops': 'Cloud Engineer',
  'ui / ux design': 'UI / UX Designer',
  'robotics & automation': 'Robotics Engineer',
  'embedded systems': 'Embedded Systems Engineer',
  vlsi: 'VLSI Design Engineer',
  iot: 'IoT Engineer'
};

const streamSalaryRanges: Record<string, string> = {
  CSE: '₹4–15 LPA',
  IT: '₹3.5–13 LPA',
  ECE: '₹3.5–12 LPA',
  EEE: '₹3.5–11 LPA',
  MECH: '₹3–10 LPA',
  CIVIL: '₹3–9 LPA',
  CHEM: '₹3.5–10 LPA',
  BIOTECH: '₹3–9 LPA',
  BCA: '₹3–8 LPA',
  MCA: '₹4–12 LPA',
  MBA: '₹5–18 LPA',
  BBA: '₹3–8 LPA',
  MTECH: '₹5–16 LPA',
  MSC: '₹3.5–10 LPA',
  MCOM: '₹3–8 LPA',
  OTHER: '₹3–10 LPA'
};

const streamMastersMap: Record<string, MastersTrack[]> = {
  CSE: [
    { badge: 'Core CS', title: 'M.S. in Computer Science', regions: 'US · Germany · UK', exams: 'GRE · IELTS/TOEFL', focus: 'Distributed systems, algorithms, compilers, software architecture', prep: 'DSA depth, OS/DBMS fundamentals, research/capstone projects', accent: 'bg-[#E7EFE0] text-[#285A3C] border-[#839958]/40' },
    { badge: 'Applied AI', title: 'M.S. in Artificial Intelligence & ML', regions: 'Canada · US · UK', exams: 'GRE (Optional) · IELTS', focus: 'Deep learning, LLMs, computer vision, ML systems', prep: 'Python, PyTorch, linear algebra, end-to-end ML projects', accent: 'bg-[#E6F1F4] text-[#105666] border-[#105666]/35' },
    { badge: 'Design Tech', title: 'M.S. in Human-Computer Interaction', regions: 'CMU · TU Delft · UK', exams: 'Portfolio · IELTS/TOEFL', focus: 'UX research, interaction design, prototyping, accessibility', prep: 'Case-study portfolio, usability testing, Figma systems', accent: 'bg-[#FBECE7] text-[#7A3F34] border-[#D3968C]/45' }
  ],
  ECE: [
    { badge: 'Silicon & Chips', title: 'M.S. / M.Tech in VLSI & Microelectronics', regions: 'Germany · US · Taiwan', exams: 'GATE / GRE · IELTS', focus: 'RTL design, ASIC/FPGA verification, low-power circuits', prep: 'Verilog/SystemVerilog, digital logic, tapeout/FPGA labs', accent: 'bg-[#E7EFE0] text-[#285A3C] border-[#839958]/40' },
    { badge: 'Edge Hardware', title: 'M.S. in Embedded Systems & IoT', regions: 'US · Netherlands · UK', exams: 'GRE · IELTS/TOEFL', focus: 'RTOS, firmware, sensor fusion, hardware security', prep: 'Embedded C/C++, STM32/ESP32 projects, timing analysis', accent: 'bg-[#E6F1F4] text-[#105666] border-[#105666]/35' },
    { badge: 'Signal & RF', title: 'M.S. in Wireless & RF Engineering', regions: 'Sweden · US · UK', exams: 'GRE · IELTS/TOEFL', focus: '5G/6G antennas, millimeter-wave circuits, DSP', prep: 'MATLAB/HFSS labs, communications fundamentals', accent: 'bg-[#FBECE7] text-[#7A3F34] border-[#D3968C]/45' }
  ],
  MBA: [
    { badge: 'Strategy', title: 'MBA in Strategy & Product Management', regions: 'India · Europe · US', exams: 'CAT / GMAT · IELTS', focus: 'Product roadmaps, GTM, pricing, organizational leadership', prep: 'Case studies, quantitative aptitude, leadership stories', accent: 'bg-[#FBECE7] text-[#7A3F34] border-[#D3968C]/45' },
    { badge: 'Analytics', title: 'Master in Business Analytics', regions: 'US · UK · Singapore', exams: 'GMAT/GRE · IELTS', focus: 'Decision modeling, SQL/BI, experimentation, forecasting', prep: 'SQL, statistics, business case decks', accent: 'bg-[#E6F1F4] text-[#105666] border-[#105666]/35' },
    { badge: 'Finance', title: 'Master in Finance', regions: 'UK · France · Singapore', exams: 'GMAT · IELTS', focus: 'Valuation, capital markets, risk modeling, corporate finance', prep: 'Accounting, Excel modeling, quantitative finance', accent: 'bg-[#E7EFE0] text-[#285A3C] border-[#839958]/40' }
  ]
};

const defaultMasters: MastersTrack[] = [
  { badge: 'Specialization', title: 'M.S. / M.Tech in Domain Specialization', regions: 'India · Europe · US', exams: 'GATE / GRE · IELTS', focus: 'Advanced domain theory, lab research, industry thesis', prep: 'Core fundamentals, faculty/mentor alignment, SOP', accent: 'bg-[#E7EFE0] text-[#285A3C] border-[#839958]/40' },
  { badge: 'Interdisciplinary', title: 'M.S. in Applied Analytics & Systems', regions: 'UK · Canada · Germany', exams: 'IELTS/TOEFL', focus: 'Quantitative methods, automation, domain modeling', prep: 'Capstone project, technical writing, portfolio', accent: 'bg-[#E6F1F4] text-[#105666] border-[#105666]/35' },
  { badge: 'Management', title: 'MBA / Master in Management', regions: 'India · EU · UK', exams: 'CAT / GMAT', focus: 'Operations, consulting, leadership, domain strategy', prep: 'Case prep, internships, SOP & interviews', accent: 'bg-[#FBECE7] text-[#7A3F34] border-[#D3968C]/45' }
];

const mastersAccents = [
  'bg-[#E7EFE0] text-[#285A3C] border-[#839958]/40',
  'bg-[#E6F1F4] text-[#105666] border-[#105666]/35',
  'bg-[#FBECE7] text-[#7A3F34] border-[#D3968C]/45'
];

const careerLevels: ('Beginner' | 'Intermediate' | 'Advanced')[] = ['Beginner', 'Intermediate', 'Advanced'];
const CACHE_STORAGE_KEY = 'veloraSkillGapCacheV3';
const MAX_CACHE_ENTRIES = 12;

const deriveCareerLevel = (score: number): 'Beginner' | 'Intermediate' | 'Advanced' => {
  if (score >= 85) return 'Advanced';
  if (score >= 45) return 'Intermediate';
  return 'Beginner';
};

const normalizeStream = (value?: string) => {
  const upper = (value || 'CSE').trim().toUpperCase();
  return streamData[upper] ? upper : 'CSE';
};

const resolveRoleForStream = (streamKey: string, parsed: StoredProfile): string => {
  const rolesForStream = streamData[streamKey].roles;
  const interestKey = (parsed.careerInterest || '').trim().toLowerCase();
  const mappedInterest = interestToRoleMap[interestKey];
  if (mappedInterest && rolesForStream.includes(mappedInterest)) return mappedInterest;

  const candidate = parsed.specialization?.trim() || '';
  if (candidate && rolesForStream.includes(candidate)) return candidate;
  if (candidate) return candidate;
  return rolesForStream[0];
};

const extractProjectsCountFromText = (text: string): number | null => {
  const explicitMatch = text.match(
    /(?:total\s+of\s+|completed\s+|built\s+|developed\s+)?(\d+)\s*\+?\s*(?:academic\s+|personal\s+|major\s+|mini\s+|capstone\s+)?projects?\b/i
  );
  if (explicitMatch) {
    const count = Number(explicitMatch[1]);
    if (count > 0 && count <= 30) return count;
  }

  const normalized = text.replace(/\r\n/g, '\n');
  const sectionMatch = normalized.match(
    /(?:^|\n)\s*(?:academic\s+|personal\s+|key\s+|selected\s+)?projects?\s*:?\s*\n([\s\S]{0,2500}?)(?=\n\s*(?:education|skills|technical\s+skills|experience|work\s+experience|internships?|certifications?|achievements?|publications?|extracurricular|references|soft\s+skills)\b|$)/i
  );

  if (!sectionMatch) return null;

  const lines = sectionMatch[1]
    .split('\n')
    .map((line) => line.trim())
    .filter(Boolean);

  if (lines.length === 0) return null;

  const titleLines = lines.filter((line) => {
    if (/^(?:[-•*▪◦▸►]|\d+[.)])\s+/.test(line)) return false;
    if (/^(?:technologies\s+used|tech\s+stack|stack|tools?|in\s+progress)\b/i.test(line)) return false;
    return (
      line.length <= 95 &&
      (/\s[-–—|]\s/.test(line) || /\((?:personal|academic|capstone|team)\s+project\)/i.test(line))
    );
  });

  if (titleLines.length > 0) return Math.min(titleLines.length, 12);
  return 1;
};

const extractExperienceFromText = (text: string): string | null => {
  const yrsMatch = text.match(/\b(\d+\+?\s*(?:years?|yrs?))\b/i);
  if (yrsMatch) return yrsMatch[1];
  if (/\b(intern|internship)\b/i.test(text)) return 'Internship / Fresher';
  if (/\b(fresher|graduate|student)\b/i.test(text)) return 'Fresher';
  return null;
};

const buildSignature = (
  stream: string,
  role: string,
  education: string,
  manualSkills: string[],
  resumeFileName: string,
  resumeText: string,
  experience: string,
  projectsCount: number
) =>
  [
    stream,
    role,
    (education || 'BE').trim().toUpperCase(),
    [...manualSkills].map((s) => s.toLowerCase()).sort().join('|'),
    resumeFileName,
    resumeText.slice(0, 1200),
    experience,
    projectsCount
  ].join('::');

const deduplicateAcrossBuckets = (raw: AiAnalysisPayload, projectsCount: number): AiAnalysisPayload => {
  const seen = new Set<string>();
  const cleanBucket = (arr?: string[]) => {
    const out: string[] = [];
    for (const item of arr || []) {
      const trimmed = item.trim();
      if (!trimmed) continue;
      const key = trimmed.toLowerCase();
      if (seen.has(key)) continue;
      seen.add(key);
      out.push(trimmed);
    }
    return out;
  };

  const strong = cleanBucket(raw.strong);
  const improve = cleanBucket(raw.improve);
  const missing = cleanBucket(raw.missing);
  const additional = cleanBucket(raw.additional);

  const totalRequired = Math.max(1, strong.length + improve.length + missing.length);
  const roleMatchPct = Math.round(((strong.length + improve.length * 0.5) / totalRequired) * 100);
  const projectPct = Math.min(100, projectsCount * 25);
  const extraPct = Math.min(100, additional.length * 20);
  const coreStreamFitPct = Math.min(100, Math.round(roleMatchPct * 0.85 + extraPct * 0.15));
  const gapPct = Math.max(0, 100 - roleMatchPct);
  const computedScore = Math.max(0, Math.min(100, Math.round(roleMatchPct * 0.8 + projectPct * 0.2)));

  const readinessScore =
    typeof raw.readinessScore === 'number' && Number.isFinite(raw.readinessScore)
      ? Math.max(0, Math.min(100, Math.round(raw.readinessScore)))
      : computedScore;

  const bars = [
    { label: 'Role Skill Match', pct: roleMatchPct },
    { label: 'Core Stream Fit', pct: coreStreamFitPct },
    { label: 'Extra Toolkit', pct: extraPct },
    { label: 'Project Proof', pct: projectPct },
    { label: 'Coverage Gap', pct: gapPct }
  ];

  const mastersTracks = (
    Array.isArray(raw.mastersTracks) && raw.mastersTracks.length > 0
      ? raw.mastersTracks.slice(0, 3)
      : defaultMasters
  ).map((track, idx) => ({
    ...track,
    accent: track.accent || mastersAccents[idx % mastersAccents.length]
  }));

  return {
    readinessScore,
    careerLevel: deriveCareerLevel(readinessScore),
    projectsDetected: projectsCount,
    bars,
    strong,
    improve,
    missing,
    additional,
    priority: (raw.priority || []).slice(0, 3),
    salaryRange: raw.salaryRange || '₹3.5–12 LPA',
    mastersTracks,
    aiReply: raw.aiReply || ''
  };
};

function writeBoundedCache(sig: string, payload: AiAnalysisPayload) {
  try {
    const cacheRaw = localStorage.getItem(CACHE_STORAGE_KEY);
    const entries: Array<[string, AiAnalysisPayload]> = cacheRaw
      ? Object.entries(JSON.parse(cacheRaw) as Record<string, AiAnalysisPayload>)
      : [];
    const filtered = entries.filter(([k]) => k !== sig);
    filtered.push([sig, payload]);
    const trimmed = filtered.slice(-MAX_CACHE_ENTRIES);
    localStorage.setItem(CACHE_STORAGE_KEY, JSON.stringify(Object.fromEntries(trimmed)));
  } catch {
    // ignore storage quota errors
  }
}

export default function SkillGapPage() {
  const router = useRouter();
  const { darkMode, toggleTheme } = useVeloraTheme();

  const [profile, setProfile] = useState<StoredProfile>({
    name: 'SG.SANJU',
    education: 'BE',
    stream: 'CSE',
    specialization: 'Software Developer',
    careerInterest: '',
    skills: [],
    manualSkills: [],
    projectsCount: 0,
    experience: 'Fresher'
  });
  const [activeStream, setActiveStream] = useState<string>('CSE');
  const [targetRole, setTargetRole] = useState<string>('Software Developer');
  const [currentLevel, setCurrentLevel] = useState<'Beginner' | 'Intermediate' | 'Advanced'>('Beginner');
  const [showRoleSelector, setShowRoleSelector] = useState<boolean>(false);
  const [resumeFileName, setResumeFileName] = useState<string>('');
  const [resumeText, setResumeText] = useState<string>('');
  const [parseNotice, setParseNotice] = useState<string>('');
  const [aiQuestion, setAiQuestion] = useState<string>('');
  const [aiReply, setAiReply] = useState<string>('');
  const [aiError, setAiError] = useState<string>('');
  const [chatError, setChatError] = useState<string>('');
  const [chatMessages, setChatMessages] = useState<ChatMessage[]>([]);
  const [aiAnalysis, setAiAnalysis] = useState<AiAnalysisPayload | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState<boolean>(false);
  const [isAskingChat, setIsAskingChat] = useState<boolean>(false);
  const [showEditProfileModal, setShowEditProfileModal] = useState<boolean>(false);
  const [showMastersModal, setShowMastersModal] = useState<boolean>(false);

  const [editName, setEditName] = useState('SG.SANJU');
  const [editStream, setEditStream] = useState('CSE');
  const [editEducation, setEditEducation] = useState('BE');
  const [editExperience, setEditExperience] = useState('Fresher');
  const [editProjectsCount, setEditProjectsCount] = useState('0');
  const [editSkillsText, setEditSkillsText] = useState('');

  const lastAutoSigRef = useRef<string>('');

  useEffect(() => {
    try {
      const saved = localStorage.getItem('veloraProfile');
      if (!saved) return;
      const parsed = JSON.parse(saved) as StoredProfile;
      const streamKey = normalizeStream(parsed.stream);
      const initialRole = resolveRoleForStream(streamKey, parsed);

      const manual = Array.isArray(parsed.manualSkills)
        ? parsed.manualSkills
        : Array.isArray(parsed.skills)
          ? parsed.skills
          : [];

      const merged: StoredProfile = {
        ...parsed,
        name: parsed.name?.trim() || 'SG.SANJU',
        stream: streamKey,
        specialization: initialRole,
        careerInterest: parsed.careerInterest || initialRole,
        skills: Array.isArray(parsed.skills) ? parsed.skills : manual,
        manualSkills: manual,
        projectsCount: Math.max(0, Number(parsed.projectsCount) || 0),
        resumeText: '',
        resumeFileName: ''
      };

      setProfile(merged);
      setActiveStream(streamKey);
      setTargetRole(initialRole);
      setResumeFileName('');
      setResumeText('');

      setEditName(merged.name || 'SG.SANJU');
      setEditStream(streamKey);
      setEditEducation(merged.education || 'BE');
      setEditExperience(merged.experience || parsed.status || 'Fresher');
      setEditProjectsCount(String(merged.projectsCount ?? 0));
      setEditSkillsText(manual.join(', '));
    } catch {
      // keep defaults
    }
  }, []);

  const openEditProfileModal = () => {
    setEditName(profile.name || 'SG.SANJU');
    setEditStream(activeStream);
    setEditEducation(profile.education || 'BE');
    setEditExperience(profile.experience || profile.status || 'Fresher');
    setEditProjectsCount(String(profile.projectsCount ?? 0));
    setEditSkillsText((profile.manualSkills || profile.skills || []).join(', '));
    setShowEditProfileModal(true);
  };

  const hasResumeData = resumeText.trim().length > 0;
  const firstName = profile.name?.trim()?.split(/\s+/)[0] || 'SG.SANJU';
  const streamRoles = streamData[activeStream]?.roles || streamData.CSE.roles;
  const requiredSkills = streamData[activeStream]?.skills[targetRole] || [];

  const showResult = hasResumeData && !isAnalyzing && Boolean(aiAnalysis || aiError);

  const comparison = showResult
    ? aiAnalysis
      ? {
          strong: aiAnalysis.strong,
          improve: aiAnalysis.improve,
          missing: aiAnalysis.missing,
          additional: aiAnalysis.additional,
          priority: aiAnalysis.priority
        }
      : {
          strong: requiredSkills.filter((s) => resumeText.toLowerCase().includes(s.toLowerCase())),
          improve: requiredSkills.filter((s) => !resumeText.toLowerCase().includes(s.toLowerCase())).slice(0, 2),
          missing: requiredSkills.filter((s) => !resumeText.toLowerCase().includes(s.toLowerCase())).slice(2),
          additional: [],
          priority: []
        }
    : { strong: [], improve: [], missing: [], additional: [], priority: [] };

  const resumeProjectsCount = useMemo(() => {
    if (!hasResumeData || !showResult) return null;
    const fromText = extractProjectsCountFromText(resumeText);
    if (fromText !== null && fromText > 0) return fromText;
    if (typeof aiAnalysis?.projectsDetected === 'number' && aiAnalysis.projectsDetected > 0) {
      return Math.min(aiAnalysis.projectsDetected, 6);
    }
    if (typeof profile.projectsCount === 'number' && profile.projectsCount > 0) {
      return profile.projectsCount;
    }
    return 0;
  }, [hasResumeData, showResult, resumeText, aiAnalysis?.projectsDetected, profile.projectsCount]);

  const resumeExperienceLabel = useMemo(() => {
    if (!hasResumeData || !showResult) return 'Awaiting resume';
    const fromText = extractExperienceFromText(resumeText);
    if (fromText) return fromText;
    return profile.experience || profile.status || 'Fresher';
  }, [hasResumeData, showResult, resumeText, profile.experience, profile.status]);

  const extractedResumeSkills = useMemo(() => {
    if (!hasResumeData || !showResult) return [];
    const seen = new Set<string>();
    const primary = [...comparison.strong, ...comparison.additional, ...(profile.manualSkills || [])];
    const source = primary.length > 0 ? primary : comparison.improve;
    const out: string[] = [];
    for (const s of source) {
      const trimmed = s.trim();
      if (!trimmed) continue;
      const key = trimmed.toLowerCase();
      if (seen.has(key)) continue;
      seen.add(key);
      out.push(trimmed);
    }
    return out;
  }, [hasResumeData, showResult, comparison.strong, comparison.additional, comparison.improve, profile.manualSkills]);

  const effectiveProjectsCount = resumeProjectsCount ?? 0;

  const offlineEstimate = useMemo(() => {
    if (!hasResumeData) {
      return {
        score: 0,
        bars: [
          { label: 'Role Skill Match', pct: 0 },
          { label: 'Core Stream Fit', pct: 0 },
          { label: 'Extra Toolkit', pct: 0 },
          { label: 'Project Proof', pct: 0 },
          { label: 'Coverage Gap', pct: 0 }
        ]
      };
    }
    const totalRequired = Math.max(1, comparison.strong.length + comparison.improve.length + comparison.missing.length);
    const roleMatchPct = Math.round(((comparison.strong.length + comparison.improve.length * 0.5) / totalRequired) * 100);
    const projectPct = Math.min(100, effectiveProjectsCount * 25);
    const extraPct = Math.min(100, comparison.additional.length * 20);
    const coreStreamFitPct = Math.min(100, Math.round(roleMatchPct * 0.85 + extraPct * 0.15));
    const gapPct = Math.max(0, 100 - roleMatchPct);
    const score = Math.max(0, Math.min(100, Math.round(roleMatchPct * 0.8 + projectPct * 0.2)));

    return {
      score,
      bars: [
        { label: 'Role Skill Match', pct: roleMatchPct },
        { label: 'Core Stream Fit', pct: coreStreamFitPct },
        { label: 'Extra Toolkit', pct: extraPct },
        { label: 'Project Proof', pct: projectPct },
        { label: 'Coverage Gap', pct: gapPct }
      ]
    };
  }, [hasResumeData, comparison, effectiveProjectsCount]);

  const readinessScore = showResult
    ? aiAnalysis
      ? aiAnalysis.readinessScore
      : offlineEstimate.score
    : 0;
  const activeLevel = showResult
    ? aiAnalysis && !aiError
      ? deriveCareerLevel(aiAnalysis.readinessScore)
      : aiAnalysis
        ? deriveCareerLevel(readinessScore)
        : currentLevel
    : 'Pending';
  const readinessBars = showResult ? aiAnalysis?.bars || offlineEstimate.bars : offlineEstimate.bars;
  const barColors = ['bg-[#4E8D44]', 'bg-[#1D8F82]', 'bg-[#4A90D9]', 'bg-[#E39B3B]', 'bg-[#DE6B6B]'];

  const runAiAnalysis = useCallback(
    async (force = false) => {
      if (!hasResumeData) {
        setIsAnalyzing(false);
        return;
      }
      const experience = profile.experience || profile.status || 'Fresher';
      const education = profile.education || 'BE';
      const extractedCount = extractProjectsCountFromText(resumeText);
      const projectsForApi =
        extractedCount && extractedCount > 0 ? extractedCount : Math.max(0, Number(profile.projectsCount) || 0);
      const manualInput = Array.from(new Set(profile.manualSkills || []));
      const skillInput = Array.from(new Set([...manualInput, ...(profile.skills || [])]));

      const sig = buildSignature(
        activeStream,
        targetRole,
        education,
        manualInput,
        resumeFileName,
        resumeText,
        experience,
        projectsForApi
      );

      if (!force) {
        try {
          const cacheRaw = localStorage.getItem(CACHE_STORAGE_KEY);
          if (cacheRaw) {
            const cacheMap = JSON.parse(cacheRaw) as Record<string, AiAnalysisPayload>;
            if (cacheMap[sig]) {
              const cachedLevel = deriveCareerLevel(cacheMap[sig].readinessScore);
              setAiError('');
              setAiAnalysis({ ...cacheMap[sig], careerLevel: cachedLevel });
              setAiReply(cacheMap[sig].aiReply);
              setCurrentLevel(cachedLevel);
              lastAutoSigRef.current = sig;
              setIsAnalyzing(false);
              return;
            }
          }
        } catch {
          // ignore cache read errors
        }
      }

      setIsAnalyzing(true);
      setAiError('');
      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), 45000);

      try {
        const res = await fetch('/api/skill-gap', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          signal: controller.signal,
          body: JSON.stringify({
            mode: 'full',
            stream: activeStream,
            specialization: targetRole,
            skills: skillInput,
            requiredSkills,
            resumeText,
            education,
            experience,
            projectsCount: projectsForApi
          })
        });

        const data = await res.json().catch(() => ({}));
        if (!res.ok) {
          const msg = data?.error || `AI error (${res.status})`;
          setAiError(msg);
          setAiReply(msg);
          lastAutoSigRef.current = '';
          return;
        }

        const resolvedProjectsCount =
          extractedCount && extractedCount > 0 ? extractedCount : projectsForApi;

        const sanitized = deduplicateAcrossBuckets(data as AiAnalysisPayload, resolvedProjectsCount);
        setAiAnalysis(sanitized);
        setCurrentLevel(sanitized.careerLevel);
        setAiReply(sanitized.aiReply || 'Analysis updated.');
        lastAutoSigRef.current = sig;

        const mergedSkills = Array.from(
          new Set([...manualInput, ...sanitized.strong, ...sanitized.additional])
        );
        setProfile((prev) => {
          const next = {
            ...prev,
            manualSkills: manualInput,
            skills: mergedSkills,
            projectsCount: resolvedProjectsCount > 0 ? resolvedProjectsCount : prev.projectsCount
          };
          try {
            localStorage.setItem('veloraProfile', JSON.stringify(next));
          } catch {
            // ignore
          }
          return next;
        });

        writeBoundedCache(sig, sanitized);
      } catch (err) {
        const msg =
          err instanceof Error && err.name === 'AbortError'
            ? 'Request timed out after 45s'
            : err instanceof Error
              ? err.message
              : 'Network error while contacting /api/skill-gap.';
        setAiError(msg);
        setAiReply(msg);
        lastAutoSigRef.current = '';
      } finally {
        clearTimeout(timer);
        setIsAnalyzing(false);
      }
    },
    [
      hasResumeData,
      activeStream,
      targetRole,
      profile.education,
      profile.experience,
      profile.manualSkills,
      profile.projectsCount,
      profile.skills,
      profile.status,
      resumeFileName,
      resumeText,
      requiredSkills
    ]
  );

  const currentSig = useMemo(
    () =>
      buildSignature(
        activeStream,
        targetRole,
        profile.education || 'BE',
        Array.from(new Set(profile.manualSkills || [])),
        resumeFileName,
        resumeText,
        profile.experience || profile.status || 'Fresher',
        extractProjectsCountFromText(resumeText) ?? (profile.projectsCount ?? 0)
      ),
    [
      activeStream,
      targetRole,
      profile.education,
      profile.manualSkills,
      resumeFileName,
      resumeText,
      profile.experience,
      profile.status,
      profile.projectsCount
    ]
  );

  useEffect(() => {
    if (!hasResumeData) return;
    if (lastAutoSigRef.current === currentSig) return;
    runAiAnalysis(false);
  }, [hasResumeData, currentSig, runAiAnalysis]);

  const radius = 44;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference - (readinessScore / 100) * circumference;

  const displayedSkills = extractedResumeSkills.slice(0, 3).join(', ');
  const remainingSkillsCount = Math.max(0, extractedResumeSkills.length - 3);

  const handleClearAnalysis = () => {
    setResumeFileName('');
    setResumeText('');
    setParseNotice('');
    setAiReply('');
    setAiError('');
    setChatError('');
    setChatMessages([]);
    setAiQuestion('');
    setAiAnalysis(null);
    setIsAnalyzing(false);
    setShowRoleSelector(false);
    lastAutoSigRef.current = '';
    const cleared: StoredProfile = {
      ...profile,
      resumeFileName: '',
      resumeText: '',
      skills: [],
      manualSkills: [],
      projectsCount: 0
    };
    setProfile(cleared);
    setEditSkillsText('');
    setEditProjectsCount('0');
    try {
      localStorage.setItem('veloraProfile', JSON.stringify(cleared));
      localStorage.removeItem(CACHE_STORAGE_KEY);
    } catch {
      // ignore
    }
  };

  const handleSignOut = () => {
    try {
      const saved = localStorage.getItem('veloraProfile');
      if (saved) {
        const parsed = JSON.parse(saved) as StoredProfile;
        localStorage.setItem(
          'veloraProfile',
          JSON.stringify({ ...parsed, resumeText: '', resumeFileName: '' })
        );
      }
    } catch {
      // ignore
    }
    clearVeloraSessionStorage();
    router.push('/login');
  };

  const handleResumeChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    e.target.value = '';

    const lowerName = file.name.toLowerCase();
    const isLegacyDoc = lowerName.endsWith('.doc') || lowerName.endsWith('.docx');
    const isPdf = file.type === 'application/pdf' || lowerName.endsWith('.pdf');

    setResumeFileName(file.name);
    setParseNotice('');
    setAiError('');
    setChatError('');
    setAiAnalysis(null);
    lastAutoSigRef.current = '';

    if (isLegacyDoc) {
      setResumeText('');
      setIsAnalyzing(false);
      setParseNotice(
        `Word files (${file.name}) cannot be parsed directly here. Export as a text-based PDF or .txt/.md and re-upload.`
      );
      return;
    }

    if (file.size === 0) {
      setResumeText('');
      setIsAnalyzing(false);
      setParseNotice(`"${file.name}" is empty (0 bytes). Please upload a valid resume file.`);
      return;
    }

    setIsAnalyzing(true);
    let extractedText = '';

    if (isPdf) {
      try {
        const formData = new FormData();
        formData.append('file', file);
        const parseRes = await fetch('/api/parse-resume', { method: 'POST', body: formData });
        const parsed = await parseRes.json().catch(() => ({}));
        if (!parseRes.ok) {
          setResumeText('');
          setIsAnalyzing(false);
          setParseNotice(parsed?.error || `Failed to parse "${file.name}" (${parseRes.status}).`);
          return;
        }
        extractedText = typeof parsed?.text === 'string' ? parsed.text.trim() : '';
      } catch {
        setResumeText('');
        setIsAnalyzing(false);
        setParseNotice(`Network error while parsing "${file.name}". Please try again.`);
        return;
      }

      if (!extractedText) {
        setResumeText('');
        setIsAnalyzing(false);
        setParseNotice(
          `Could not read selectable text from "${file.name}". Export it as text-based PDF or .txt/.md and re-upload.`
        );
        return;
      }
    } else {
      extractedText = (await file.text()).trim();
      if (!extractedText) {
        setResumeText('');
        setIsAnalyzing(false);
        setParseNotice(`"${file.name}" has no readable text.`);
        return;
      }
    }

    setResumeText(extractedText);
  };

  const handleSelectRole = (role: string) => {
    setTargetRole(role);
    setAiAnalysis(null);
    lastAutoSigRef.current = '';
    const updated: StoredProfile = {
      ...profile,
      stream: activeStream,
      specialization: role,
      careerInterest: role
    };
    setProfile(updated);
    try {
      localStorage.setItem('veloraProfile', JSON.stringify(updated));
    } catch {
      // ignore
    }
  };

  const handleSaveProfileEdits = () => {
    const nextStream = normalizeStream(editStream);
    const nextRoles = streamData[nextStream].roles;
    const nextRole = nextRoles.includes(targetRole) ? targetRole : nextRoles[0];
    const parsedSkills = editSkillsText.split(',').map((s) => s.trim()).filter(Boolean);

    const updated: StoredProfile = {
      ...profile,
      name: editName.trim() || 'SG.SANJU',
      stream: nextStream,
      specialization: nextRole,
      careerInterest: nextRole,
      education: editEducation.trim() || 'BE',
      experience: editExperience.trim() || 'Fresher',
      projectsCount: Math.max(0, Number(editProjectsCount) || 0),
      manualSkills: parsedSkills,
      skills: parsedSkills,
      resumeText: '',
      resumeFileName: ''
    };
    setProfile(updated);
    setActiveStream(nextStream);
    setTargetRole(nextRole);
    setAiAnalysis(null);
    lastAutoSigRef.current = '';
    try {
      localStorage.setItem('veloraProfile', JSON.stringify(updated));
    } catch {
      // ignore
    }
    setShowEditProfileModal(false);
  };

  const handleDownloadReport = () => {
    const salary = aiAnalysis?.salaryRange || streamSalaryRanges[activeStream] || '₹3.5–12 LPA';
    const reportLines = [
      'VELORA SKILL GAP REPORT',
      `Candidate: ${firstName}`,
      `Stream: ${activeStream} (${streamLabels[activeStream] || activeStream})`,
      `Target Role: ${targetRole}`,
      `Readiness: ${readinessScore}% (${activeLevel})`,
      `Projects: ${effectiveProjectsCount}`,
      `Expected Salary (India): ${salary}`,
      `Skills: ${extractedResumeSkills.join(', ') || 'None'}`,
      `Strong: ${comparison.strong.join(', ') || 'None'}`,
      `To Improve: ${comparison.improve.join(', ') || 'None'}`,
      `Missing: ${comparison.missing.join(', ') || 'None'}`,
      `Additional: ${comparison.additional.join(', ') || 'None'}`
    ].join('\n');
    const blob = new Blob([reportLines], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${firstName.toLowerCase()}-skill-gap-report.txt`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const askVeloraAI = async (customPrompt?: string) => {
    if (isAnalyzing || isAskingChat) return;
    const text = (customPrompt ?? aiQuestion).trim();
    if (!text) return;

    if (!customPrompt) setAiQuestion('');
    setChatError('');
    setChatMessages((prev) => [...prev.slice(-7), { role: 'user', text }]);
    setIsAskingChat(true);

    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 35000);

    try {
      const res = await fetch('/api/skill-gap', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        signal: controller.signal,
        body: JSON.stringify({
          mode: 'chat',
          stream: activeStream,
          specialization: targetRole,
          skills: extractedResumeSkills.length > 0 ? extractedResumeSkills : profile.skills || [],
          requiredSkills,
          resumeText,
          education: profile.education,
          experience: profile.experience || profile.status || 'Fresher',
          projectsCount: effectiveProjectsCount || (profile.projectsCount ?? 0),
          question: text
        })
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        const msg = data?.error || `Could not answer (${res.status}).`;
        setChatError(msg);
        setChatMessages((prev) => [...prev.slice(-7), { role: 'assistant', text: msg }]);
        return;
      }
      const reply = typeof data?.aiReply === 'string' && data.aiReply.trim() ? data.aiReply.trim() : 'No response.';
      setAiReply(reply);
      setChatMessages((prev) => [...prev.slice(-7), { role: 'assistant', text: reply }]);
    } catch (err) {
      const msg =
        err instanceof Error && err.name === 'AbortError'
          ? 'Request timed out after 35s. Please try again.'
          : 'Network error while contacting Velora AI.';
      setChatError(msg);
      setChatMessages((prev) => [...prev.slice(-7), { role: 'assistant', text: msg }]);
    } finally {
      clearTimeout(timer);
      setIsAskingChat(false);
    }
  };

  const navItems = [
    { label: 'Dashboard', icon: LayoutDashboard, color: 'text-[#105666]', path: '/dashboard' },
    { label: 'Resume Builder', icon: FileText, color: 'text-[#839958]', path: '/resume-builder' },
    { label: 'ATS Checker', icon: Target, color: 'text-[#D3968C]', path: '/ats-checker' },
    { label: 'Cover Letter Builder', icon: FileText, color: 'text-[#105666]', path: '/cover-letter' },
    { label: 'Skill Gap Analysis', icon: Briefcase, color: 'text-[#105666]', path: '/skill-gap' },
    { label: 'Portfolio Builder', icon: FileText, color: 'text-[#105666]', path: '/portfolio' },
    { label: 'Interview Prep', icon: Mic, color: 'text-[#839958]', path: '/interview-prep' },
    { label: 'My Documents', icon: Folder, color: 'text-[#105666]', path: '/document' },
    { label: 'Settings', icon: Settings, color: darkMode ? 'text-white/90' : 'text-[#0A3323]', path: '/setting' }
  ];

  const mastersForStream =
    aiAnalysis?.mastersTracks?.length
      ? aiAnalysis.mastersTracks
      : streamMastersMap[activeStream] || defaultMasters;

  const displaySalary = aiAnalysis?.salaryRange || streamSalaryRanges[activeStream] || '₹3.5–12 LPA';
  const latestChatReply =
    [...chatMessages].reverse().find((m) => m.role === 'assistant')?.text ||
    aiReply ||
    (hasResumeData
      ? `Comparing your resume against ${activeStream} · ${targetRole}.`
      : `Ask anything about ${activeStream} · ${targetRole}, or upload your resume for personalized gap analysis.`);

  return (
    <div
      className={`w-full h-screen overflow-hidden ${
        darkMode ? 'bg-[#071F15] text-[#F7F4D5]' : 'bg-[#FAF8F2] text-[#0A3323]'
      } flex font-sans p-3 select-none relative transition-colors duration-300`}
    >
      <style jsx global>{`
        @keyframes veloraFloat {
          0%, 100% { transform: translateY(0px); }
          50% { transform: translateY(-4px); }
        }
        .velora-float { animation: veloraFloat 3s ease-in-out infinite; }
      `}</style>

      {/* SIDEBAR */}
      <aside
        className={`w-56 ${
          darkMode ? 'bg-[#0D2D22] border-white/15' : 'bg-[#F2EDE2] border-[#0A3323]/15'
        } rounded-[24px] p-3 flex flex-col justify-between flex-shrink-0 border mr-3 shadow-xs h-[calc(100vh-24px)]`}
      >
        <div className="space-y-4 flex-1 flex flex-col">
          <div className="bg-[#0A3323] text-[#F7F4D5] p-3 rounded-2xl flex flex-col items-center text-center shadow-md border border-[#839958]/30">
            <img src="/logo.png" alt="Velora Logo" className="w-8 h-7 mb-1 object-contain" />
            <h1 className="text-base font-serif font-bold tracking-widest uppercase leading-none">Velora</h1>
            <p className="text-[8px] font-bold text-[#D3968C] uppercase tracking-[0.2em] mt-1">AI CAREER COMPANION</p>
          </div>
          <nav className="space-y-1 flex-1 flex flex-col justify-between py-0.5">
            {navItems.map((item) => {
              const isActive = item.path === '/skill-gap';
              return (
                <button
                  key={item.path}
                  onClick={() => router.push(item.path)}
                  className={`w-full flex items-center space-x-3 px-3.5 py-2 rounded-xl text-xs transition-all cursor-pointer ${
                    isActive
                      ? darkMode
                        ? 'bg-[#839958] text-white font-bold'
                        : 'bg-[#F7F4D5] text-[#0A3323] font-bold'
                      : darkMode
                        ? 'font-semibold text-white/80 hover:bg-[#163A2E]'
                        : 'font-semibold text-[#0A3323]/80 hover:bg-[#0A3323]/10'
                  }`}
                >
                  <item.icon className={`w-4 h-4 ${item.color}`} />
                  <span>{item.label}</span>
                </button>
              );
            })}
          </nav>
        </div>
        <div className="space-y-2 pt-3 border-t border-current/15">
          <div
            onClick={openEditProfileModal}
            className="flex items-center justify-between bg-[#105666] text-white p-2.5 rounded-xl cursor-pointer hover:bg-[#105666]/90"
          >
            <div className="flex items-center space-x-2.5">
              <div className="w-7 h-7 rounded-lg bg-[#839958] flex items-center justify-center text-xs font-bold">👨‍💻</div>
              <div className="flex flex-col text-left">
                <span className="text-xs font-bold leading-none">{firstName}</span>
                <span className="text-[9px] text-[#F7F4D5]/90 mt-0.5">View Profile</span>
              </div>
            </div>
            <ChevronRight className="w-4 h-4" />
          </div>
          <button
            onClick={handleSignOut}
            className="w-full flex items-center space-x-2 px-3 py-1.5 text-xs font-bold opacity-80 hover:text-[#D3968C] cursor-pointer"
          >
            <LogOut className="w-4 h-4" />
            <span>Sign Out</span>
          </button>
        </div>
      </aside>

      {/* MAIN */}
      <main className="flex-1 flex flex-col min-w-0 min-h-0 overflow-y-auto pr-1 space-y-2.5">
        <header className="flex items-start justify-between gap-4 flex-shrink-0 pt-0.5">
          <div>
            <h2 className={`text-2xl font-serif font-bold tracking-tight ${darkMode ? 'text-[#F7F4D5]' : 'text-[#0A3323]'}`}>
              Skill Gap Analyzer
            </h2>
            <p className="text-xs opacity-75 mt-0.5">
              Discover your skill gaps, get a personalized plan, and boost your career readiness.
            </p>
          </div>
          <div className="flex items-center gap-2.5">
            <div className="hidden md:flex items-center gap-2 pr-1">
              <span className="text-[11px] italic font-serif opacity-80">Learn · Improve · Grow</span>
              <img src="/logo.png" alt="Velora" className="w-8 h-7 object-contain" />
            </div>
            <button
              onClick={handleClearAnalysis}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full border text-[11px] font-semibold cursor-pointer ${
                darkMode ? 'bg-[#0D2D22] border-white/20' : 'bg-white border-[#0A3323]/15'
              }`}
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Clear</span>
            </button>
            <button
              onClick={toggleTheme}
              className={`p-2 rounded-full border cursor-pointer ${
                darkMode ? 'bg-[#0D2D22] border-white/20' : 'bg-white border-[#0A3323]/15'
              }`}
            >
              {darkMode ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
            </button>
          </div>
        </header>

        {parseNotice && (
          <div className="rounded-xl border border-[#E39B3B]/50 bg-[#FDF4E5] text-[#6A430D] px-3.5 py-2 text-xs font-semibold flex items-center justify-between gap-2">
            <span>{parseNotice}</span>
            <button onClick={() => setParseNotice('')} className="p-0.5 cursor-pointer" aria-label="Dismiss notice">
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        )}

        {/* STREAM & ROLE BANNER */}
        <section className="flex-shrink-0">
          <div
            className={`rounded-2xl border px-4 py-2.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 ${
              darkMode ? 'bg-[#0D2D22] border-white/15' : 'bg-[#F3EFE4] border-[#0A3323]/15'
            }`}
          >
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-xl bg-[#0A3323] text-[#F7F4D5] flex items-center justify-center">
                <Target className="w-5 h-5 text-[#D3968C]" />
              </div>
              <div>
                <p className="text-[10px] font-bold uppercase tracking-wider opacity-70">
                  Stream: {activeStream} · {streamLabels[activeStream] || activeStream}
                </p>
                <p className="text-sm font-bold leading-tight">{targetRole}</p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              {showRoleSelector && (
                <select
                  aria-label="Choose stream role"
                  value={targetRole}
                  onChange={(e) => handleSelectRole(e.target.value)}
                  className={`rounded-xl border px-3 py-1.5 text-[11px] font-semibold outline-none ${
                    darkMode ? 'bg-[#071F15] border-[#839958]/40 text-[#F7F4D5]' : 'bg-white border-[#0A3323]/20'
                  }`}
                >
                  {streamRoles.map((role) => (
                    <option key={role} value={role}>
                      {role}
                    </option>
                  ))}
                </select>
              )}
              <button
                onClick={() => setShowRoleSelector((p) => !p)}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#0A3323] text-[#F7F4D5] text-[11px] font-semibold hover:bg-[#105666] cursor-pointer"
              >
                <SlidersHorizontal className="w-3.5 h-3.5" />
                <span>{showRoleSelector ? 'Done' : 'Change Role'}</span>
              </button>
            </div>
          </div>
        </section>

        {/* ROW 1 */}
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-3 flex-shrink-0">
          <div className={`lg:col-span-4 rounded-[20px] border p-3.5 flex flex-col justify-between ${darkMode ? 'bg-[#0D2D22] border-white/15' : 'bg-white border-[#0A3323]/12'}`}>
            <div className="flex items-center justify-between mb-2">
              <h3 className="text-sm font-serif font-bold">Profile Overview</h3>
              <span className="text-[10px] font-semibold rounded-full px-2 py-0.5 bg-[#E7EFE0] text-[#285A3C]">{activeStream}</span>
            </div>
            <div className="space-y-2 text-[11px]">
              <div className="flex items-center gap-2"><GraduationCap className="w-4 h-4 text-[#4C7A57]" /><span className="opacity-70 w-18">Education</span><span className="font-bold truncate">{profile.education || '—'}</span></div>
              <div className="flex items-center gap-2">
                <Code2 className="w-4 h-4 text-[#4C7A57]" />
                <span className="opacity-70 w-18">Skills</span>
                <span className="font-bold truncate">
                  {isAnalyzing
                    ? 'Evaluating...'
                    : showResult && extractedResumeSkills.length > 0
                      ? `${displayedSkills}${remainingSkillsCount > 0 ? ` (+${remainingSkillsCount})` : ''}`
                      : 'Awaiting resume'}
                </span>
              </div>
              <div className="flex items-center gap-2">
                <Briefcase className="w-4 h-4 text-[#4C7A57]" />
                <span className="opacity-70 w-18">Projects</span>
                <span className="font-bold">
                  {isAnalyzing ? 'Evaluating...' : showResult ? `${effectiveProjectsCount} Projects` : 'Awaiting resume'}
                </span>
              </div>
              <div className="flex items-center gap-2">
                <Star className="w-4 h-4 text-[#4C7A57]" />
                <span className="opacity-70 w-18">Experience</span>
                <span className="font-bold">{isAnalyzing ? 'Evaluating...' : resumeExperienceLabel}</span>
              </div>
            </div>
            <div className={`mt-2.5 pt-2 border-t border-current/10 flex items-center justify-between gap-2 rounded-xl px-2.5 py-1.5 ${darkMode ? 'bg-[#163A2E]/70' : 'bg-[#F4F1E6]'}`}>
              <div className="flex items-center gap-2 min-w-0">
                <span className="text-base velora-float">✨</span>
                <span className="text-[10px] font-semibold truncate opacity-85">
                  {isAnalyzing ? 'Evaluating...' : hasResumeData ? `Synced: ${resumeFileName || 'Resume'}` : 'Ready for resume sync'}
                </span>
              </div>
              <span className="text-[9.5px] font-bold text-[#285A3C] dark:text-[#B5CC8A] flex-shrink-0">{activeStream}</span>
            </div>
          </div>

          <div className={`lg:col-span-5 rounded-[20px] border p-3.5 flex flex-col justify-between ${darkMode ? 'bg-[#0D2D22] border-white/15' : 'bg-white border-[#0A3323]/12'}`}>
            <div className="flex items-start justify-between gap-2 mb-1.5">
              <div className="min-w-0">
                <h3 className="text-sm font-serif font-bold">Career Readiness Score</h3>
                <p className="text-[10px] opacity-65 break-words">
                  {isAnalyzing
                    ? `Evaluating · ${resumeFileName || 'Resume'}`
                    : hasResumeData
                      ? aiAnalysis && !aiError
                        ? `AI verified · ${resumeFileName || 'Resume'}`
                        : `Offline estimate · ${aiError || 'Service unavailable'}`
                      : 'Upload resume to compare'}
                </p>
              </div>
              <div className="flex items-center gap-1.5 flex-shrink-0">
                {hasResumeData && aiError && !isAnalyzing && (
                  <button
                    onClick={() => runAiAnalysis(true)}
                    className="inline-flex items-center gap-1 px-2 py-1 rounded-full text-[10px] font-bold cursor-pointer border border-[#D9534F]/40 bg-[#FCEBEB] text-[#9E2A2B]"
                  >
                    <RefreshCw className="w-3 h-3" />
                    <span>Retry</span>
                  </button>
                )}
                <label className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[10px] font-bold cursor-pointer border border-[#839958]/40 bg-[#E7EFE0] text-[#245A36]">
                  <Upload className="w-3 h-3" />
                  <span>{hasResumeData || resumeFileName ? 'Replace Resume' : 'Upload Resume'}</span>
                  <input type="file" accept=".pdf,.txt,.md" className="hidden" onChange={handleResumeChange} />
                </label>
              </div>
            </div>
            {isAnalyzing ? (
              <div className="my-auto flex items-center justify-center gap-2 py-8 text-xs font-semibold opacity-80">
                <Loader2 className="w-4 h-4 animate-spin text-[#3F7A44]" />
                <span>Evaluating your resume...</span>
              </div>
            ) : showResult ? (
              <div className="flex flex-col sm:flex-row items-center gap-3 my-auto">
                <div className="flex flex-col items-center flex-shrink-0">
                  <div className="relative w-[88px] h-[88px] flex items-center justify-center">
                    <svg className="w-full h-full -rotate-90" viewBox="0 0 100 100">
                      <circle cx="50" cy="50" r={radius} stroke="currentColor" strokeOpacity="0.12" strokeWidth="10" fill="transparent" />
                      <circle cx="50" cy="50" r={radius} stroke="#3F7A44" strokeWidth="10" strokeDasharray={circumference} strokeDashoffset={strokeDashoffset} strokeLinecap="round" fill="transparent" />
                    </svg>
                    <span className="absolute text-xl font-extrabold">{readinessScore}%</span>
                  </div>
                  <div className="flex items-center gap-1 mt-1">
                    <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-[#E3EEDB] text-[#285A3C]">
                      {aiError ? 'Offline Fit' : readinessScore >= 70 ? 'Strong Fit' : readinessScore >= 40 ? 'Moderate Fit' : 'Early Fit'}
                    </span>
                    <Info className="w-3 h-3 opacity-55" />
                  </div>
                </div>
                <div className="flex-1 w-full space-y-1.5">
                  {readinessBars.map((bar, idx) => (
                    <div key={bar.label} className="space-y-0.5">
                      <div className="flex items-center justify-between text-[10.5px] font-semibold"><span>{bar.label}</span><span className="font-bold">{bar.pct}%</span></div>
                      <div className="w-full h-1.5 rounded-full bg-current/10 overflow-hidden">
                        <div className={`h-full rounded-full ${barColors[idx % barColors.length]}`} style={{ width: `${bar.pct}%` }} />
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            ) : (
              <div className="my-auto rounded-xl border border-dashed border-current/20 p-3 text-center">
                <p className="text-[11px] font-semibold">No resume uploaded for this session</p>
                <p className="text-[10px] opacity-65 mt-0.5">Upload your resume to compare against {activeStream} · {targetRole}.</p>
              </div>
            )}
          </div>

          <div className={`lg:col-span-3 rounded-[20px] border p-3 flex flex-col justify-between ${darkMode ? 'bg-[#0D2D22] border-white/15' : 'bg-white border-[#0A3323]/12'}`}>
            <h3 className="text-sm font-serif font-bold mb-1.5">Quick Actions</h3>
            <div className="space-y-1.5">
              {[
                { label: 'Edit Profile', icon: Pencil, onClick: openEditProfileModal },
                { label: 'Masters', icon: BookOpen, onClick: () => setShowMastersModal(true) },
                { label: 'Change Role', icon: SlidersHorizontal, onClick: () => setShowRoleSelector(true) },
                { label: 'Download Report', icon: Download, onClick: handleDownloadReport }
              ].map((btn) => (
                <button
                  key={btn.label}
                  onClick={btn.onClick}
                  className={`w-full flex items-center justify-between px-3 py-2 rounded-xl border text-[11px] font-semibold cursor-pointer ${
                    darkMode ? 'bg-[#163A2E] border-white/15 hover:border-[#839958]' : 'bg-[#F4F1E6] border-[#0A3323]/15 hover:bg-[#E7E2D2]'
                  }`}
                >
                  <div className="flex items-center gap-2 min-w-0"><btn.icon className="w-3.5 h-3.5 text-[#105666] dark:text-[#839958]" /><span className="truncate">{btn.label}</span></div>
                  <ChevronRight className="w-3 h-3 opacity-60" />
                </button>
              ))}
            </div>
          </div>
        </section>

        {/* ROW 2 */}
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-3 flex-shrink-0">
          <div className={`lg:col-span-9 rounded-[20px] border p-3.5 ${darkMode ? 'bg-[#0D2D22] border-white/15' : 'bg-white border-[#0A3323]/12'}`}>
            <div className="flex items-center gap-2 mb-2.5">
              <LayoutGrid className="w-4 h-4 text-[#0A3323] dark:text-[#839958]" />
              <div>
                <h3 className="text-sm font-serif font-bold leading-tight">Skill Gap Analysis</h3>
                <p className="text-[10.5px] opacity-70">{showResult ? `Full skill breakdown for ${activeStream} · ${targetRole}` : isAnalyzing ? 'Evaluating your skill breakdown...' : 'Upload your resume to compare skills with your selected role'}</p>
              </div>
            </div>
            {isAnalyzing ? (
              <div className="rounded-xl border border-dashed border-current/20 py-7 px-4 text-center flex items-center justify-center gap-2 text-xs font-semibold opacity-80">
                <Loader2 className="w-4 h-4 animate-spin" />
                <span>Evaluating skills...</span>
              </div>
            ) : showResult ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-2">
                {[
                  { title: 'Strong Skills', items: comparison.strong, icon: CheckCircle2, iconColor: 'text-[#3A7D34]', card: darkMode ? 'bg-[#133827] border-[#839958]/30' : 'bg-[#EDF5E8] border-[#839958]/30' },
                  { title: 'To Improve', items: comparison.improve, icon: AlertCircle, iconColor: 'text-[#E38B29]', card: darkMode ? 'bg-[#362B1A] border-[#E39B3B]/30' : 'bg-[#FDF4E5] border-[#E39B3B]/35' },
                  { title: 'Missing', items: comparison.missing, icon: XCircle, iconColor: 'text-[#D9534F]', card: darkMode ? 'bg-[#3B2021] border-[#D3968C]/30' : 'bg-[#FCEBEB] border-[#E07A7A]/35' },
                  { title: 'Additional', items: comparison.additional, icon: Info, iconColor: 'text-[#3B82F6]', card: darkMode ? 'bg-[#172F40] border-[#4A90D9]/30' : 'bg-[#EBF4FC] border-[#5C9CE6]/35' }
                ].map((col) => (
                  <div key={col.title} className={`rounded-xl border p-2.5 ${col.card}`}>
                    <div className="flex items-center justify-between text-[11px] font-bold mb-1.5"><span>{col.title}</span><span>({col.items.length})</span></div>
                    <ul className="space-y-1 text-[10.5px] font-medium max-h-24 overflow-y-auto pr-0.5">
                      {col.items.map((skill) => (
                        <li key={`${col.title}-${skill.toLowerCase()}`} title={skill} className="flex items-center gap-1.5">
                          <col.icon className={`w-3 h-3 flex-shrink-0 ${col.iconColor}`} />
                          <span className="truncate">{skill}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                ))}
              </div>
            ) : (
              <div className="rounded-xl border border-dashed border-current/20 py-7 px-4 text-center">
                <p className="text-xs font-bold">Resume required for comparison</p>
                <p className="text-[10.5px] opacity-70 mt-0.5">Upload your resume above to unlock Strong, To Improve, Missing, and Additional skills.</p>
              </div>
            )}
          </div>

          <div className={`lg:col-span-3 rounded-[20px] border p-3.5 flex flex-col justify-between ${darkMode ? 'bg-[#33221F] border-[#D3968C]/30' : 'bg-[#FBECE7] border-[#D3968C]/40'}`}>
            <div>
              <div className="flex items-center gap-1.5 mb-2"><Star className="w-4 h-4 text-[#E39B3B] fill-[#E39B3B]" /><h3 className="text-sm font-serif font-bold">Priority Skills</h3></div>
              {showResult && comparison.priority.length > 0 ? (
                <ol className="space-y-2 text-[11px]">
                  {comparison.priority.map((item, idx) => (
                    <li key={item.name} className="flex items-start gap-2">
                      <span className="w-4 h-4 rounded-full bg-[#F3C68F] text-[#5C3A12] text-[10px] font-bold flex items-center justify-center flex-shrink-0 mt-0.5">{idx + 1}</span>
                      <span className="leading-snug"><strong>{item.name}</strong> – <span className="opacity-80">{item.note}</span></span>
                    </li>
                  ))}
                </ol>
              ) : (
                <p className="text-[11px] opacity-70">Appears after resume evaluation.</p>
              )}
            </div>
            <button onClick={() => router.push('/portfolio')} className="w-full mt-3 bg-[#123B2B] hover:bg-[#0A3323] text-[#F7F4D5] text-[11px] font-bold py-2 px-3 rounded-full flex items-center justify-center gap-1.5 cursor-pointer">
              <span>Build Portfolio Proof</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </section>

        {/* ROW 3 */}
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-3 flex-shrink-0 pb-2">
          <div className={`lg:col-span-4 rounded-[22px] border p-3.5 flex flex-col justify-between ${darkMode ? 'bg-[#0D2D22] border-[#839958]/30' : 'bg-[#F5F7F0] border-[#839958]/30'}`}>
            <div>
              <div className="flex items-center justify-between mb-2">
                <div className="flex items-center gap-2"><div className="w-8 h-8 rounded-full bg-[#E3EEDB] text-[#285A3C] flex items-center justify-center"><GraduationCap className="w-4 h-4" /></div><div><h3 className="text-sm font-serif font-bold leading-tight">Current Career Level</h3><p className="text-[10px] opacity-70">{aiAnalysis && !aiError ? 'AI calibrated' : 'Profile-based estimate'}</p></div></div>
                <TrendingUp className="w-4 h-4 text-[#4C7A57]" />
              </div>
              <div className="rounded-2xl p-3 bg-[#0A3323] text-[#F7F4D5] flex items-center justify-between gap-2 mb-2.5">
                <div className="min-w-0"><p className="text-[9px] uppercase tracking-wider text-[#D3968C] font-bold">Active Stage</p><p className="text-lg font-extrabold leading-tight truncate">{activeLevel}</p></div>
                <span className="text-[10px] px-2.5 py-1 rounded-full bg-[#244A39] text-[#E3EEDB] font-semibold whitespace-nowrap flex-shrink-0">{readinessScore}% Fit</span>
              </div>
              <div className="grid grid-cols-3 gap-1.5">
                {careerLevels.map((level) => (
                  <div key={level} className={`rounded-xl py-1.5 text-center text-[10.5px] font-bold border ${showResult && activeLevel === level ? 'bg-[#839958] text-white border-[#839958]' : darkMode ? 'bg-[#163A2E] border-white/15' : 'bg-[#ECEAE0] border-[#0A3323]/10'}`}>
                    {level}
                  </div>
                ))}
              </div>
            </div>
            <button
              onClick={() => router.push('/career-map')}
              className="w-full mt-3 bg-[#105666] hover:bg-[#0A3323] text-[#F7F4D5] text-[11px] font-bold py-2 px-3 rounded-full flex items-center justify-center gap-1.5 cursor-pointer"
            >
              <span>Visit Career Map</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className={`lg:col-span-4 rounded-[22px] border p-3.5 flex flex-col justify-between ${darkMode ? 'bg-[#0D2D22] border-white/15' : 'bg-[#FAF8F2] border-[#0A3323]/12'}`}>
            <div>
              <div className="flex items-center justify-between gap-2 mb-2">
                <div className="flex items-center gap-2 min-w-0"><Briefcase className="w-4 h-4 text-[#4C7A57] flex-shrink-0" /><div className="min-w-0"><h3 className="text-sm font-serif font-bold leading-tight truncate">Career Opportunities</h3><p className="text-[10px] opacity-70 truncate">{activeStream} Stream Roles</p></div></div>
                <span className="text-[9.5px] font-bold rounded-full px-2.5 py-0.5 bg-[#E7EFE0] text-[#285A3C] whitespace-nowrap flex-shrink-0">India Salary</span>
              </div>
              <div className="grid grid-cols-2 gap-1.5">
                {streamRoles.slice(0, 6).map((role) => (
                  <button
                    key={role}
                    onClick={() => handleSelectRole(role)}
                    className={`text-left rounded-xl border px-2.5 py-1.5 text-[10.5px] font-semibold cursor-pointer truncate ${
                      targetRole === role
                        ? 'bg-[#0A3323] text-[#F7F4D5] border-[#0A3323]'
                        : darkMode
                          ? 'bg-[#163A2E] border-white/15 hover:border-[#839958]'
                          : 'bg-[#F3F1E8] border-[#0A3323]/10 hover:bg-[#E7E2D2]'
                    }`}
                  >
                    <span className="flex items-center justify-between gap-1"><span className="truncate">{role}</span>{targetRole === role && <CheckCircle2 className="w-3 h-3 flex-shrink-0 text-[#839958]" />}</span>
                  </button>
                ))}
              </div>
            </div>
            <div className="mt-2.5 rounded-2xl px-3.5 py-2 bg-[#0A3323] text-[#F7F4D5] flex items-center justify-between gap-2">
              <div className="min-w-0"><p className="text-[9px] uppercase tracking-wide font-bold text-[#D3968C]">Expected Salary · India</p><p className="text-sm font-extrabold truncate">{displaySalary}</p></div>
              <span className="text-[9.5px] font-semibold px-2.5 py-1 rounded-full bg-[#244A39] text-[#E3EEDB] whitespace-nowrap flex-shrink-0">{showResult ? `${activeLevel} fit` : 'Awaiting'}</span>
            </div>
          </div>

          <div className={`lg:col-span-4 rounded-[22px] border p-3.5 flex flex-col justify-between ${darkMode ? 'bg-[#251E1D] border-[#D3968C]/35' : 'bg-[#FBF3EF] border-[#D3968C]/40'}`}>
            <div>
              <div className="flex items-center justify-between mb-2">
                <div className="flex items-center gap-2"><div className="w-8 h-8 rounded-full bg-[#E6C3BC] text-[#0A3323] flex items-center justify-center"><Bot className="w-4 h-4" /></div><div><h3 className="text-xs font-serif font-bold leading-tight">Velora AI Assistant</h3><p className="text-[10px] opacity-70">{isAnalyzing || isAskingChat ? 'Analyzing...' : chatError ? 'Chat error' : 'Your friendly skill-gap buddy'}</p></div></div>
                {isAnalyzing || isAskingChat ? <Loader2 className="w-3.5 h-3.5 animate-spin text-[#D3968C]" /> : <span className="text-[11px] text-[#7A3F34]">🦋</span>}
              </div>
              <div className="rounded-2xl bg-[#F4F3CE] text-[#0A3323] px-3 py-2 text-[10.5px] mb-2 border border-[#0A3323]/10 max-h-24 overflow-y-auto">
                <p className="font-bold">Hello {firstName}! 🌸</p>
                <p className="leading-snug mt-0.5">{latestChatReply}</p>
              </div>
              <div className="flex flex-wrap gap-1.5 mb-2">
                {['Salary range?', 'Masters paths', 'Next skills'].map((chip) => (
                  <button
                    key={chip}
                    disabled={isAnalyzing || isAskingChat}
                    onClick={() => askVeloraAI(chip)}
                    className={`text-[9.5px] font-semibold px-2.5 py-1 rounded-full border cursor-pointer disabled:opacity-60 ${darkMode ? 'bg-[#0D2D22] border-[#839958]/45' : 'bg-white border-[#0A3323]/20'}`}
                  >
                    {chip}
                  </button>
                ))}
              </div>
            </div>
            <div className="flex items-center gap-1.5">
              <input
                value={aiQuestion}
                onChange={(e) => setAiQuestion(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' && !isAnalyzing && !isAskingChat) askVeloraAI();
                }}
                placeholder="Ask a question..."
                className={`flex-1 min-w-0 rounded-full border px-3 py-1.5 text-[10.5px] outline-none ${darkMode ? 'bg-[#0D2D22] border-white/20' : 'bg-white border-[#0A3323]/20'}`}
              />
              <button onClick={() => askVeloraAI()} disabled={isAnalyzing || isAskingChat} className="w-8 h-8 rounded-full bg-[#0A3323] text-[#F7F4D5] flex items-center justify-center hover:bg-[#105666] cursor-pointer disabled:opacity-60">
                <Send className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        </section>
      </main>

      {/* EDIT PROFILE MODAL */}
      {showEditProfileModal && (
        <div className="fixed inset-0 bg-black/55 backdrop-blur-xs flex items-center justify-center z-50 p-4">
          <div className={`w-full max-w-md rounded-2xl border p-5 shadow-2xl space-y-3 ${darkMode ? 'bg-[#0D2D22] border-white/20' : 'bg-white border-[#0A3323]/20'}`}>
            <div className="flex items-center justify-between pb-2 border-b border-current/15">
              <h3 className="text-sm font-serif font-bold">Edit Profile Overview</h3>
              <button onClick={() => setShowEditProfileModal(false)} className="p-1 rounded-full hover:bg-current/10 cursor-pointer"><X className="w-4 h-4" /></button>
            </div>
            <div className="space-y-2.5 text-xs">
              <div><label className="font-semibold block mb-1">Name</label><input type="text" value={editName} onChange={(e) => setEditName(e.target.value)} className="w-full px-3 py-2 rounded-xl border border-current/20 bg-transparent outline-none" /></div>
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="font-semibold block mb-1">Stream</label>
                  <select value={editStream} onChange={(e) => setEditStream(e.target.value)} className={`w-full px-3 py-2 rounded-xl border border-current/20 outline-none ${darkMode ? 'bg-[#071F15]' : 'bg-[#FAF8F2]'}`}>
                    {Object.keys(streamData).map((s) => <option key={s} value={s}>{s}</option>)}
                  </select>
                </div>
                <div><label className="font-semibold block mb-1">Projects Count</label><input type="number" min={0} value={editProjectsCount} onChange={(e) => setEditProjectsCount(e.target.value)} className="w-full px-3 py-2 rounded-xl border border-current/20 bg-transparent outline-none" /></div>
              </div>
              <div><label className="font-semibold block mb-1">Education</label><input type="text" value={editEducation} onChange={(e) => setEditEducation(e.target.value)} className="w-full px-3 py-2 rounded-xl border border-current/20 bg-transparent outline-none" /></div>
              <div><label className="font-semibold block mb-1">Experience</label><input type="text" value={editExperience} onChange={(e) => setEditExperience(e.target.value)} className="w-full px-3 py-2 rounded-xl border border-current/20 bg-transparent outline-none" /></div>
              <div><label className="font-semibold block mb-1">Skills (comma separated)</label><input type="text" value={editSkillsText} onChange={(e) => setEditSkillsText(e.target.value)} className="w-full px-3 py-2 rounded-xl border border-current/20 bg-transparent outline-none" /></div>
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <button onClick={() => setShowEditProfileModal(false)} className="px-3.5 py-1.5 rounded-xl border border-current/20 text-xs font-semibold cursor-pointer">Cancel</button>
              <button onClick={handleSaveProfileEdits} className="px-4 py-1.5 rounded-xl bg-[#0A3323] text-[#F7F4D5] text-xs font-bold cursor-pointer">Save Changes</button>
            </div>
          </div>
        </div>
      )}

      {/* MASTERS MODAL */}
      {showMastersModal && (
        <div className="fixed inset-0 bg-black/55 backdrop-blur-xs flex items-center justify-center z-50 p-4">
          <div className={`w-full max-w-xl rounded-3xl border p-5 shadow-2xl space-y-3.5 ${darkMode ? 'bg-[#0D2D22] border-white/20' : 'bg-[#FAF8F2] border-[#0A3323]/20'}`}>
            <div className="flex items-center justify-between pb-2.5 border-b border-current/15">
              <div><h3 className="text-base font-serif font-bold">Masters Roadmap</h3><p className="text-[11px] opacity-75">Tracks for {activeStream} · {targetRole}</p></div>
              <button onClick={() => setShowMastersModal(false)} className="p-1.5 rounded-full hover:bg-current/10 cursor-pointer"><X className="w-4 h-4" /></button>
            </div>
            <div className="space-y-2.5">
              {mastersForStream.map((opt, idx) => (
                <div key={opt.title} className={`rounded-2xl border p-3.5 ${darkMode ? 'bg-[#163A2E] border-white/12' : 'bg-white border-[#0A3323]/12'}`}>
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className={`text-[10px] font-bold px-2.5 py-0.5 rounded-full border ${opt.accent || mastersAccents[idx % mastersAccents.length]}`}>{opt.badge}</span>
                    <span className="text-[10.5px] font-semibold opacity-75">{opt.regions} · {opt.exams}</span>
                  </div>
                  <p className="text-sm font-serif font-bold mt-1.5">{opt.title}</p>
                  <p className="text-[11px] opacity-80 mt-0.5">{opt.focus}</p>
                  <p className="text-[10.5px] text-[#285A3C] dark:text-[#B5CC8A] mt-1.5 font-semibold">Prep checklist: {opt.prep}</p>
                </div>
              ))}
            </div>
            <div className="flex justify-end pt-1">
              <button onClick={() => setShowMastersModal(false)} className="px-4 py-1.5 rounded-xl bg-[#0A3323] text-[#F7F4D5] text-xs font-bold cursor-pointer">Close</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
