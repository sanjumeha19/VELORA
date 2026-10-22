// src/app/career-map/page.tsx
'use client';

import { useEffect, useMemo, useState } from 'react';
import { useRouter } from 'next/navigation';
import {
  ArrowLeft,
  ArrowRight,
  BriefcaseBusiness,
  ChevronDown,
  ChevronUp,
  Compass,
  Flower2,
  MapPinned,
  Moon,
  Route,
  Sparkles,
  Sun,
  Trees,
  Waves,
} from 'lucide-react';
import { useVeloraTheme } from '@/component/velora-theme-provider';

type Branch = { name: string; description: string; directions: string[]; concepts: string[] };
type Stage = { number: string; title: string; description: string; difficulty: string; concepts: string[]; branches?: Branch[] };
type CareerMap = { title: string; aliases: string[]; overview: string; stages: Stage[] };
type Profile = { name?: string; careerInterest?: string; specialization?: string; stream?: string; skills?: string[] };

const s = (number: string, title: string, description: string, difficulty: string, concepts: string[], branches?: Branch[]): Stage => ({ number, title, description, difficulty, concepts, ...(branches ? { branches } : {}) });

const maps: CareerMap[] = [
  {
    title: 'Frontend Development', aliases: ['Frontend Developer', 'Front End Development', 'Web Developer', 'UI Developer', 'React Developer'],
    overview: 'From understanding the web to building accessible, performant interfaces and choosing a deeper frontend direction.',
    stages: [
      s('01', 'Foundation', 'Understand how the web works and build the core language, layout and browser knowledge behind frontend work.', 'Beginner', ['HTML structure', 'CSS fundamentals', 'JavaScript fundamentals', 'Browser basics', 'Git', 'Responsive thinking']),
      s('02', 'Core', 'Learn how interfaces are assembled, connected to data and organized into reusable pieces.', 'Beginner → Intermediate', ['DOM & events', 'Component thinking', 'State management', 'APIs', 'Forms & validation', 'Responsive architecture']),
      s('03', 'Intermediate', 'Move from individual screens to production-oriented frontend engineering and stronger user experiences.', 'Intermediate', ['Testing', 'Accessibility', 'Performance', 'Reusable components', 'Error handling', 'Authentication-aware UI']),
      s('04', 'Advanced', 'Work with complex applications where architecture, rendering strategy and maintainability matter.', 'Advanced', ['Frontend architecture', 'Rendering strategies', 'Advanced performance', 'Design systems', 'Scalable state', 'Observability']),
      s('05', 'Specialization', 'Choose the direction in which you want to go deeper once the common frontend foundation is strong.', 'Advanced', ['Explore a focused frontend direction'], [
        { name: 'Product Frontend', description: 'Build complex product interfaces and interaction flows.', directions: ['Frontend Engineer', 'Product Engineer'], concepts: ['Product thinking', 'Complex UI', 'Interaction patterns'] },
        { name: 'Design Engineering', description: 'Blend visual design quality with high-quality frontend implementation.', directions: ['Design Engineer', 'UI Engineer'], concepts: ['Design systems', 'Motion', 'Design-to-code'] },
        { name: 'Frontend Platform', description: 'Focus on shared libraries, tooling and developer experience.', directions: ['Platform Engineer', 'UI Platform Engineer'], concepts: ['Shared libraries', 'Tooling', 'Standards'] },
        { name: 'Accessibility', description: 'Specialize in inclusive, accessible digital experiences.', directions: ['Accessibility Specialist', 'Inclusive UI Engineer'], concepts: ['Semantic UI', 'Keyboard access', 'Assistive technology'] },
      ]),
    ],
  },
  {
    title: 'Backend Development', aliases: ['Backend Developer', 'Back End Development', 'API Development', 'Server Side Development'],
    overview: 'From programming and data fundamentals to APIs, services, reliability and deeper backend architecture.',
    stages: [
      s('01', 'Foundation', 'Build programming, data and system fundamentals that make backend logic easier to reason about.', 'Beginner', ['Programming', 'Data structures', 'OOP', 'Databases', 'SQL basics', 'HTTP basics']),
      s('02', 'Core', 'Learn how backend applications receive requests, apply business logic, store data and return responses.', 'Beginner → Intermediate', ['REST', 'Routing', 'Database modeling', 'CRUD', 'Authentication', 'Validation']),
      s('03', 'Intermediate', 'Move into production concerns such as testing, security, caching and service reliability.', 'Intermediate', ['API security', 'Testing', 'Caching', 'Logging', 'Error handling', 'Transactions']),
      s('04', 'Advanced', 'Understand how larger backend systems handle scale, failures, concurrency and change.', 'Advanced', ['System design', 'Concurrency', 'Distributed systems', 'Queues & events', 'Scalability', 'Reliability']),
      s('05', 'Specialization', 'Choose the kind of backend engineering problem you want to explore more deeply.', 'Advanced', ['Explore a focused backend direction'], [
        { name: 'Backend Architecture', description: 'Design maintainable and scalable application services.', directions: ['Backend Engineer', 'Software Architect'], concepts: ['Architecture patterns', 'Service boundaries', 'Scalability'] },
        { name: 'Distributed Systems', description: 'Work with services that span multiple machines or components.', directions: ['Distributed Systems Engineer', 'Platform Engineer'], concepts: ['Consistency', 'Messaging', 'Failure handling'] },
        { name: 'Backend Security', description: 'Protect APIs, services, identities and sensitive data.', directions: ['Application Security Engineer', 'Backend Security Engineer'], concepts: ['Authorization', 'Threat modeling', 'Secure API design'] },
      ]),
    ],
  },
  {
    title: 'Full Stack Development', aliases: ['Full Stack Developer', 'Full-Stack Development', 'Fullstack Development', 'Web Application Development'],
    overview: 'Connect frontend, backend, databases and deployment into a complete product-building journey.',
    stages: [
      s('01', 'Foundation', 'Understand the roles of frontend, backend, databases and version control in a web product.', 'Beginner', ['HTML & CSS', 'JavaScript', 'Programming basics', 'Git', 'HTTP', 'Database basics']),
      s('02', 'Core', 'Build complete flows from interface to server logic and persistent data.', 'Beginner → Intermediate', ['Components', 'REST APIs', 'Database CRUD', 'Authentication', 'Forms', 'Client-server flow']),
      s('03', 'Intermediate', 'Strengthen the application as a real product with testing, security and deployment practices.', 'Intermediate', ['Testing', 'API security', 'State management', 'Deployment', 'Monitoring', 'Performance']),
      s('04', 'Advanced', 'Design applications that remain maintainable as features, traffic and teams grow.', 'Advanced', ['System design', 'Architecture', 'Caching', 'Scalability', 'Observability', 'CI/CD']),
      s('05', 'Specialization', 'Choose the side of full-stack work where you want deeper expertise.', 'Advanced', ['Explore a focused direction'], [
        { name: 'Product Engineering', description: 'Own end-to-end product experiences and delivery.', directions: ['Product Engineer', 'Full Stack Engineer'], concepts: ['Product thinking', 'End-to-end ownership', 'Iteration'] },
        { name: 'SaaS Engineering', description: 'Build multi-user products and scalable business workflows.', directions: ['SaaS Engineer', 'Full Stack Engineer'], concepts: ['Multi-tenancy', 'Permissions', 'Scalable APIs'] },
        { name: 'Cloud-Native Applications', description: 'Design applications around modern cloud infrastructure.', directions: ['Cloud Application Engineer', 'Full Stack Engineer'], concepts: ['Containers', 'Cloud architecture', 'Deployment'] },
      ]),
    ],
  },
  {
    title: 'Software Development', aliases: ['Software Developer', 'Software Engineer', 'Application Development'],
    overview: 'Build strong programming and engineering foundations, then move into software design, testing and complex systems.',
    stages: [
      s('01', 'Foundation', 'Develop programming habits and the structures used to solve software problems.', 'Beginner', ['Programming', 'OOP', 'Data structures', 'Algorithms basics', 'Git', 'Debugging']),
      s('02', 'Core', 'Learn to design, implement and test software features systematically.', 'Beginner → Intermediate', ['Problem solving', 'Collections', 'Exceptions', 'Databases', 'APIs', 'Unit testing']),
      s('03', 'Intermediate', 'Strengthen code quality, architecture and engineering discipline.', 'Intermediate', ['Design patterns', 'Testing strategy', 'Refactoring', 'Concurrency basics', 'Code quality', 'CI concepts']),
      s('04', 'Advanced', 'Handle larger systems, deeper architecture and engineering trade-offs.', 'Advanced', ['System design', 'Distributed systems', 'Performance', 'Reliability', 'Scalability', 'Architecture trade-offs']),
      s('05', 'Specialization', 'Choose the type of software engineering problem you want to solve more deeply.', 'Advanced', ['Explore a focused direction'], [
        { name: 'Application Engineering', description: 'Build user-facing business applications and services.', directions: ['Software Engineer', 'Application Engineer'], concepts: ['Feature design', 'Testing', 'Maintainability'] },
        { name: 'Systems Engineering', description: 'Work closer to operating systems, performance and low-level behavior.', directions: ['Systems Engineer', 'Software Systems Engineer'], concepts: ['Memory', 'Processes', 'Concurrency'] },
        { name: 'Platform Engineering', description: 'Create shared engineering foundations and internal platforms.', directions: ['Platform Engineer', 'Developer Infrastructure Engineer'], concepts: ['Automation', 'Standards', 'Developer experience'] },
      ]),
    ],
  },
  {
    title: 'Artificial Intelligence & Machine Learning', aliases: ['AI / ML Engineer', 'AI/ML', 'AI ML', 'Machine Learning', 'Artificial Intelligence', 'ML Engineer'],
    overview: 'Move from mathematics and data foundations into model building, evaluation, deployment and applied AI systems.',
    stages: [
      s('01', 'Foundation', 'Build the programming, mathematics and data understanding needed to reason about machine learning.', 'Beginner', ['Python', 'Statistics', 'Probability', 'Linear algebra basics', 'Data handling', 'Problem formulation']),
      s('02', 'Core', 'Understand how machine-learning models are trained, evaluated and used on structured problems.', 'Beginner → Intermediate', ['Supervised learning', 'Unsupervised learning', 'Feature engineering', 'Model evaluation', 'Preprocessing', 'Experimentation']),
      s('03', 'Intermediate', 'Move into deeper models and practical workflows for real-world datasets.', 'Intermediate', ['Neural networks', 'NLP basics', 'Computer vision basics', 'Model tuning', 'Data pipelines', 'Validation']),
      s('04', 'Advanced', 'Work with larger AI systems, deployment constraints and model behavior at scale.', 'Advanced', ['Deep learning systems', 'Model deployment', 'MLOps concepts', 'Retrieval & grounding', 'AI evaluation', 'AI system design']),
      s('05', 'Specialization', 'Choose the AI area where you want deeper technical or applied expertise.', 'Advanced', ['Explore a focused AI direction'], [
        { name: 'Generative AI', description: 'Build applications around foundation models, retrieval and evaluation.', directions: ['Generative AI Engineer', 'Applied AI Engineer'], concepts: ['RAG', 'Evaluation', 'AI application design'] },
        { name: 'Computer Vision', description: 'Build systems that interpret images, video or visual signals.', directions: ['Computer Vision Engineer', 'Vision ML Engineer'], concepts: ['Image processing', 'Detection', 'Segmentation'] },
        { name: 'NLP & Language', description: 'Focus on systems that understand and generate human language.', directions: ['NLP Engineer', 'Language AI Engineer'], concepts: ['Embeddings', 'Language models', 'Text processing'] },
      ]),
    ],
  },
  {
    title: 'Data Science', aliases: ['Data Scientist', 'Data Science', 'Applied Data Science'],
    overview: 'Develop from analytical foundations to statistical modeling, machine learning and decision-focused data work.',
    stages: [
      s('01', 'Foundation', 'Learn how to work with data and reason about uncertainty, distributions and patterns.', 'Beginner', ['Python', 'Statistics', 'Probability', 'SQL', 'Data cleaning', 'Visualization']),
      s('02', 'Core', 'Turn raw data into useful analysis and structured insights.', 'Beginner → Intermediate', ['EDA', 'Feature engineering', 'Statistical reasoning', 'Experiment design', 'Visualization', 'Data storytelling']),
      s('03', 'Intermediate', 'Build predictive models and judge whether their results are trustworthy.', 'Intermediate', ['Regression', 'Classification', 'Clustering', 'Model evaluation', 'Cross-validation', 'Feature selection']),
      s('04', 'Advanced', 'Work with complex modeling problems and production-oriented analytical systems.', 'Advanced', ['Advanced modeling', 'Forecasting', 'Causal thinking', 'Model deployment', 'Monitoring', 'Data architecture']),
      s('05', 'Specialization', 'Choose the analytical direction that best matches the problems you enjoy solving.', 'Advanced', ['Explore a focused data direction'], [
        { name: 'Applied ML', description: 'Focus on predictive systems and machine-learning applications.', directions: ['Data Scientist', 'Applied ML Engineer'], concepts: ['Predictive modeling', 'Feature engineering', 'Deployment'] },
        { name: 'Product Analytics', description: 'Use behavioral data to understand and improve products.', directions: ['Product Analyst', 'Product Data Scientist'], concepts: ['Funnels', 'Cohorts', 'Experiments'] },
        { name: 'Decision Science', description: 'Turn analysis into decisions for business and operations.', directions: ['Decision Scientist', 'Analytics Consultant'], concepts: ['Forecasting', 'Scenario analysis', 'Decision support'] },
      ]),
    ],
  },
  {
    title: 'Data Analytics', aliases: ['Data Analyst', 'Data Analytics', 'Analytics', 'Business Data Analytics'],
    overview: 'Learn to transform data into clear insights, dashboards and business-facing decisions.',
    stages: [
      s('01', 'Foundation', 'Build confidence with spreadsheets, SQL, data types and analytical thinking.', 'Beginner', ['Excel fundamentals', 'SQL basics', 'Data types', 'Data cleaning', 'Basic statistics', 'Charts']),
      s('02', 'Core', 'Turn business questions into structured analysis and understandable dashboards.', 'Beginner → Intermediate', ['SQL querying', 'Data modeling basics', 'Dashboard design', 'KPI thinking', 'Segmentation', 'Storytelling']),
      s('03', 'Intermediate', 'Move beyond reporting into deeper analysis and recurring decision support.', 'Intermediate', ['Advanced SQL', 'Trend analysis', 'Cohorts', 'Root-cause analysis', 'Experiment basics', 'Automation']),
      s('04', 'Advanced', 'Work with analytical systems, stronger statistical reasoning and cross-functional decisions.', 'Advanced', ['Metric design', 'Forecasting', 'Data governance', 'Analytical engineering', 'Decision frameworks', 'Advanced visualization']),
      s('05', 'Specialization', 'Choose the problem area where you want to use analytics more deeply.', 'Advanced', ['Explore a focused analytics direction'], [
        { name: 'Product Analytics', description: 'Analyze product behavior, engagement and experiments.', directions: ['Product Analyst', 'Product Analytics Specialist'], concepts: ['Retention', 'Experiments', 'Product metrics'] },
        { name: 'Business Intelligence', description: 'Build trusted reporting and decision dashboards.', directions: ['BI Analyst', 'BI Developer'], concepts: ['Data models', 'Dashboards', 'KPI systems'] },
        { name: 'Marketing Analytics', description: 'Use data to understand campaigns and customer behavior.', directions: ['Marketing Analyst', 'Growth Analyst'], concepts: ['Attribution', 'Segmentation', 'Growth metrics'] },
      ]),
    ],
  },
  {
    title: 'Cybersecurity', aliases: ['Cybersecurity Engineer', 'Cybersecurity', 'Cyber Security', 'Information Security', 'Security Engineering', 'SOC', 'Security Operations'],
    overview: 'Build from computing and networking fundamentals into defensive, offensive and specialized security practices.',
    stages: [
      s('01', 'Foundation', 'Understand computers, networks, operating systems and the basic language of security.', 'Beginner', ['Networking', 'Linux', 'Operating systems', 'Security principles', 'Authentication', 'Cryptography basics']),
      s('02', 'Core', 'Learn common security concepts used to analyze systems, applications and network activity.', 'Beginner → Intermediate', ['Network security', 'Web security', 'Vulnerabilities', 'Identity & access', 'Secure configuration', 'Monitoring']),
      s('03', 'Intermediate', 'Move into active investigation, testing and response.', 'Intermediate', ['Penetration testing concepts', 'Threat analysis', 'Incident response', 'Security assessment', 'Log analysis', 'Security tooling']),
      s('04', 'Advanced', 'Work with complex threats, investigations, architecture and security at scale.', 'Advanced', ['Threat hunting', 'Digital forensics', 'Malware analysis', 'Cloud security', 'Security architecture', 'Detection engineering']),
      s('05', 'Specialization', 'Choose the security direction in which you want to develop deeper expertise.', 'Advanced', ['Explore a focused security direction'], [
        { name: 'SOC & Detection', description: 'Focus on monitoring, detection and response to security events.', directions: ['SOC Analyst', 'Detection Engineer'], concepts: ['SIEM', 'Detection rules', 'Investigation'] },
        { name: 'Penetration Testing', description: 'Assess systems and applications through controlled security testing.', directions: ['Penetration Tester', 'Offensive Security Engineer'], concepts: ['Reconnaissance', 'Web testing', 'Reporting'] },
        { name: 'Application Security', description: 'Protect software throughout design, development and deployment.', directions: ['Application Security Engineer', 'Product Security Engineer'], concepts: ['Secure SDLC', 'Threat modeling', 'Code review'] },
        { name: 'Cloud Security', description: 'Protect cloud infrastructure, identities and workloads.', directions: ['Cloud Security Engineer', 'Cloud Security Analyst'], concepts: ['Cloud IAM', 'Workload security', 'Monitoring'] },
        { name: 'DFIR', description: 'Investigate incidents and reconstruct what happened after a security event.', directions: ['DFIR Analyst', 'Digital Forensics Analyst'], concepts: ['Evidence handling', 'Timeline analysis', 'Forensics'] },
      ]),
    ],
  },
  {
    title: 'Cloud & DevOps', aliases: ['Cloud Engineer', 'Cloud Computing', 'DevOps Engineer', 'DevOps', 'Cloud DevOps', 'Site Reliability', 'SRE', 'Platform Engineer'],
    overview: 'Move from operating systems and networking into automation, cloud infrastructure, deployment and reliability.',
    stages: [
      s('01', 'Foundation', 'Understand the systems underneath applications before automating and operating them.', 'Beginner', ['Linux', 'Networking', 'Shell basics', 'Processes', 'Git', 'Cloud concepts']),
      s('02', 'Core', 'Learn how applications are packaged, deployed and connected to infrastructure.', 'Beginner → Intermediate', ['Containers', 'CI/CD', 'Cloud services', 'Configuration', 'Infrastructure basics', 'Monitoring']),
      s('03', 'Intermediate', 'Build repeatable environments and safer deployment workflows.', 'Intermediate', ['Infrastructure as code', 'Orchestration', 'Secrets', 'Logging', 'Deployment strategies', 'Observability']),
      s('04', 'Advanced', 'Design resilient systems that remain reliable under change and failure.', 'Advanced', ['Cloud architecture', 'Scalability', 'Reliability engineering', 'Disaster recovery', 'Cost awareness', 'Advanced observability']),
      s('05', 'Specialization', 'Choose the infrastructure and reliability direction that interests you most.', 'Advanced', ['Explore a focused cloud direction'], [
        { name: 'DevOps Engineering', description: 'Focus on delivery automation and engineering workflows.', directions: ['DevOps Engineer', 'Release Engineer'], concepts: ['CI/CD', 'Automation', 'Deployment'] },
        { name: 'Site Reliability', description: 'Focus on reliable services, observability and operational engineering.', directions: ['SRE', 'Reliability Engineer'], concepts: ['SLIs/SLOs', 'Incidents', 'Capacity'] },
        { name: 'Cloud Architecture', description: 'Design cloud systems around scale, resilience and security.', directions: ['Cloud Architect', 'Cloud Engineer'], concepts: ['Networking', 'Identity', 'Resilience'] },
        { name: 'Platform Engineering', description: 'Build reusable internal platforms that improve developer productivity.', directions: ['Platform Engineer', 'Developer Platform Engineer'], concepts: ['Internal platforms', 'Automation', 'Self-service'] },
      ]),
    ],
  },
  {
    title: 'UI/UX Design', aliases: ['UI / UX Designer', 'UI/UX Design', 'UX/UI Designer', 'UX Design', 'User Experience Design', 'Product Design'],
    overview: 'Move from visual and UX fundamentals into research, interaction design, systems and deeper product design practice.',
    stages: [
      s('01', 'Foundation', 'Understand the visual and human principles that make interfaces clear, readable and useful.', 'Beginner', ['Visual hierarchy', 'Typography', 'Colour', 'Layout', 'Design principles', 'UX thinking']),
      s('02', 'Core', 'Learn to understand users and translate their needs into structured product experiences.', 'Beginner → Intermediate', ['User research', 'Personas', 'Information architecture', 'User flows', 'Wireframing', 'Usability']),
      s('03', 'Intermediate', 'Turn ideas into polished, testable interfaces and reusable systems.', 'Intermediate', ['Interaction design', 'Prototyping', 'Design systems', 'Accessibility', 'Usability testing', 'Responsive design']),
      s('04', 'Advanced', 'Work on complex products where systems thinking, strategy and collaboration matter.', 'Advanced', ['Product thinking', 'Design strategy', 'Complex workflows', 'Design operations', 'Collaboration', 'Systems architecture']),
      s('05', 'Specialization', 'Choose the type of design work you want to explore more deeply.', 'Advanced', ['Explore a focused design direction'], [
        { name: 'Product Design', description: 'Own end-to-end product experiences from problem framing to interface.', directions: ['Product Designer', 'UX Designer'], concepts: ['Problem framing', 'Interaction design', 'Prototyping'] },
        { name: 'UX Research', description: 'Go deeper into discovering user needs and evidence.', directions: ['UX Researcher', 'Design Researcher'], concepts: ['Interviews', 'Usability studies', 'Synthesis'] },
        { name: 'Interaction Design', description: 'Focus on behavior, flows and how digital products feel to use.', directions: ['Interaction Designer', 'UX Designer'], concepts: ['Interaction patterns', 'Motion', 'Feedback'] },
        { name: 'Design Systems', description: 'Build scalable visual and interaction foundations for products.', directions: ['Design Systems Designer', 'Design Systems Specialist'], concepts: ['Tokens', 'Components', 'Governance'] },
      ]),
    ],
  },
  {
    title: 'Mobile App Development', aliases: ['Mobile Development', 'Mobile App Development', 'Android Development', 'iOS Development', 'Flutter Development', 'React Native'],
    overview: 'Build from mobile fundamentals into app architecture, device capabilities, quality and specialized mobile experiences.',
    stages: [
      s('01', 'Foundation', 'Understand mobile application structure, programming basics and how users interact with apps.', 'Beginner', ['Programming', 'Mobile UI basics', 'App lifecycle', 'Navigation', 'State basics', 'Git']),
      s('02', 'Core', 'Build functional apps that manage data, screens and backend communication.', 'Beginner → Intermediate', ['State management', 'APIs', 'Local storage', 'Forms', 'Authentication', 'Notifications']),
      s('03', 'Intermediate', 'Strengthen app quality, responsiveness and device-aware behavior.', 'Intermediate', ['Testing', 'Offline behavior', 'Performance', 'Device APIs', 'Error handling', 'Accessibility']),
      s('04', 'Advanced', 'Design apps for scale, maintainability and richer device capabilities.', 'Advanced', ['Mobile architecture', 'Security', 'Deep links', 'Background processing', 'Performance', 'Release engineering']),
      s('05', 'Specialization', 'Choose the mobile direction you want to explore more deeply.', 'Advanced', ['Explore a focused mobile direction'], [
        { name: 'Consumer Apps', description: 'Focus on polished user-facing mobile experiences.', directions: ['Mobile App Engineer', 'Product Mobile Engineer'], concepts: ['UX flows', 'Performance', 'Engagement'] },
        { name: 'Cross-Platform', description: 'Build shared application experiences across platforms.', directions: ['Cross-Platform Developer', 'Flutter / React Native Developer'], concepts: ['Shared architecture', 'Platform differences', 'Native integration'] },
        { name: 'Mobile Platform', description: 'Go deeper into native systems and platform capabilities.', directions: ['Android Engineer', 'iOS Engineer'], concepts: ['Native APIs', 'Lifecycle', 'Performance'] },
      ]),
    ],
  },
  {
    title: 'Embedded Systems', aliases: ['Embedded Systems', 'Embedded Systems Engineer', 'Embedded Developer', 'Embedded Engineering', 'Firmware Engineer'],
    overview: 'Build from electronics and C programming fundamentals into firmware, real-time behavior and hardware-software integration.',
    stages: [
      s('01', 'Foundation', 'Understand programming, electronics and the physical systems controlled by embedded software.', 'Beginner', ['C fundamentals', 'Digital logic', 'Microcontrollers', 'Memory basics', 'Sensors', 'Debugging']),
      s('02', 'Core', 'Learn how firmware communicates with hardware and responds to inputs in real time.', 'Beginner → Intermediate', ['GPIO', 'UART', 'SPI', 'I2C', 'Interrupts', 'Timers']),
      s('03', 'Intermediate', 'Move into structured firmware, device drivers and real-time behavior.', 'Intermediate', ['RTOS concepts', 'Device drivers', 'Communication protocols', 'Power awareness', 'Testing', 'Hardware debugging']),
      s('04', 'Advanced', 'Design dependable embedded systems where timing, reliability and constraints matter.', 'Advanced', ['Real-time architecture', 'Embedded Linux', 'Performance', 'Safety concepts', 'Boot process', 'Systems integration']),
      s('05', 'Specialization', 'Choose a hardware-software direction for deeper embedded work.', 'Advanced', ['Explore a focused embedded direction'], [
        { name: 'Firmware Engineering', description: 'Focus on low-level software that controls devices.', directions: ['Firmware Engineer', 'Embedded Software Engineer'], concepts: ['Drivers', 'RTOS', 'Memory'] },
        { name: 'Embedded Linux', description: 'Work with richer embedded devices and Linux-based systems.', directions: ['Embedded Linux Engineer', 'Systems Engineer'], concepts: ['Linux', 'Drivers', 'Build systems'] },
        { name: 'IoT Edge Systems', description: 'Combine embedded devices with connectivity and cloud-facing systems.', directions: ['Edge Engineer', 'IoT Embedded Engineer'], concepts: ['Telemetry', 'Connectivity', 'Edge processing'] },
      ]),
    ],
  },
  {
    title: 'VLSI Design', aliases: ['VLSI', 'VLSI Design', 'VLSI Design Engineer', 'Digital VLSI', 'IC Design', 'Semiconductor Design'],
    overview: 'Move from digital electronics into RTL, verification, FPGA thinking and deeper hardware design paths.',
    stages: [
      s('01', 'Foundation', 'Build the digital logic and hardware fundamentals used to reason about chips and programmable hardware.', 'Beginner', ['Digital logic', 'Boolean algebra', 'Combinational circuits', 'Sequential circuits', 'Timing basics', 'HDL fundamentals']),
      s('02', 'Core', 'Learn how digital hardware is expressed, simulated and structured at RTL level.', 'Beginner → Intermediate', ['HDL concepts', 'RTL design', 'FSMs', 'Testbenches', 'Simulation', 'Synthesis basics']),
      s('03', 'Intermediate', 'Strengthen verification, timing awareness and FPGA-oriented implementation.', 'Intermediate', ['SystemVerilog concepts', 'Verification', 'Assertions', 'Timing analysis', 'FPGA flow', 'Debugging']),
      s('04', 'Advanced', 'Explore the constraints that shape high-performance and reliable semiconductor systems.', 'Advanced', ['Advanced verification', 'Physical design concepts', 'Low-power design', 'Clocking', 'Design for test', 'Hardware architecture']),
      s('05', 'Specialization', 'Choose design, verification or physical implementation as a deeper path.', 'Advanced', ['Explore a focused VLSI direction'], [
        { name: 'RTL Design', description: 'Translate hardware architecture into synthesizable logic.', directions: ['RTL Design Engineer', 'Digital Design Engineer'], concepts: ['RTL architecture', 'FSMs', 'Pipelining'] },
        { name: 'Verification', description: 'Find functional bugs and prove hardware behaves as intended.', directions: ['Verification Engineer', 'Design Verification Engineer'], concepts: ['Testbenches', 'Coverage', 'Assertions'] },
        { name: 'Physical Design', description: 'Explore how logical designs are mapped onto physical structures.', directions: ['Physical Design Engineer', 'ASIC Physical Design Engineer'], concepts: ['Floorplanning', 'Placement', 'Routing'] },
      ]),
    ],
  },
  {
    title: 'Internet of Things', aliases: ['IoT', 'Internet of Things', 'IoT Engineer', 'IoT Development'],
    overview: 'Connect sensing, embedded systems, communication and cloud-side processing into connected-device systems.',
    stages: [
      s('01', 'Foundation', 'Understand sensors, embedded programming and how connected devices collect information.', 'Beginner', ['Sensors', 'Microcontrollers', 'C / Python basics', 'Signals & data', 'Networking basics', 'Device communication']),
      s('02', 'Core', 'Learn how devices communicate with services and how collected data moves through a connected system.', 'Beginner → Intermediate', ['MQTT', 'Device communication', 'Data collection', 'APIs', 'Cloud concepts', 'Authentication']),
      s('03', 'Intermediate', 'Design more reliable connected systems with edge processing and device management.', 'Intermediate', ['Edge computing', 'Device management', 'Telemetry', 'Security', 'Data pipelines', 'Resilience']),
      s('04', 'Advanced', 'Work with large fleets of connected devices and end-to-end IoT architecture.', 'Advanced', ['IoT architecture', 'Fleet management', 'Cloud-edge coordination', 'Observability', 'Scalability', 'IoT security']),
      s('05', 'Specialization', 'Choose the kind of connected-device problem you want to explore deeply.', 'Advanced', ['Explore a focused IoT direction'], [
        { name: 'Industrial IoT', description: 'Apply connected systems to industrial monitoring and automation.', directions: ['IIoT Engineer', 'Industrial Automation Engineer'], concepts: ['Industrial sensors', 'Telemetry', 'Predictive monitoring'] },
        { name: 'Smart Devices', description: 'Build connected consumer or environment-aware products.', directions: ['IoT Product Engineer', 'Smart Device Engineer'], concepts: ['Connectivity', 'Device management', 'Telemetry'] },
        { name: 'Edge AI', description: 'Combine intelligent models with local device-side processing.', directions: ['Edge AI Engineer', 'Embedded AI Engineer'], concepts: ['On-device inference', 'Optimization', 'Sensors'] },
      ]),
    ],
  },
  {
    title: 'Robotics & Automation', aliases: ['Robotics', 'Robotics Engineer', 'Robotics Engineering', 'Automation', 'Robotics and Automation', 'Mechatronics'],
    overview: 'Build from programming, electronics and mechanics into perception, control, planning and autonomous systems.',
    stages: [
      s('01', 'Foundation', 'Understand programming, mathematics and hardware foundations behind robotic systems.', 'Beginner', ['Python / C++ basics', 'Electronics', 'Sensors', 'Actuators', 'Coordinate systems', 'Control basics']),
      s('02', 'Core', 'Learn how a robot senses its environment and turns commands into physical movement.', 'Beginner → Intermediate', ['ROS concepts', 'Kinematics', 'Motor control', 'Sensor integration', 'Path basics', 'Simulation']),
      s('03', 'Intermediate', 'Combine perception, planning and control into more capable robotic systems.', 'Intermediate', ['Computer vision', 'Localization', 'Path planning', 'Sensor fusion', 'Motion planning', 'Real-time systems']),
      s('04', 'Advanced', 'Explore autonomous behavior and complex robot systems operating under uncertainty.', 'Advanced', ['SLAM', 'Autonomous navigation', 'Manipulation', 'Planning', 'Robot learning', 'Safety']),
      s('05', 'Specialization', 'Choose the robotics area that matches your interests in hardware, autonomy or intelligence.', 'Advanced', ['Explore a focused robotics direction'], [
        { name: 'Autonomous Robotics', description: 'Focus on robots that perceive environments and navigate with limited human input.', directions: ['Robotics Engineer', 'Autonomy Engineer'], concepts: ['SLAM', 'Navigation', 'Planning'] },
        { name: 'Industrial Automation', description: 'Focus on repeatable robotic and control systems in production.', directions: ['Automation Engineer', 'Industrial Robotics Engineer'], concepts: ['PLC', 'Robot cells', 'Control'] },
        { name: 'Robot Perception', description: 'Help robots understand the physical world.', directions: ['Computer Vision Engineer', 'Robotics Perception Engineer'], concepts: ['Vision', 'Depth', 'Sensor fusion'] },
      ]),
    ],
  },
  {
    title: 'Product Management', aliases: ['Product Manager', 'Product Management', 'PM', 'Product Strategy'],
    overview: 'Develop from problem understanding into product decisions, prioritization, experimentation and cross-functional leadership.',
    stages: [
      s('01', 'Foundation', 'Understand products as solutions to user and business problems rather than lists of features.', 'Beginner', ['Problem framing', 'User needs', 'Business basics', 'Product lifecycle', 'Communication', 'Basic metrics']),
      s('02', 'Core', 'Learn to translate problems into requirements, priorities and clear product direction.', 'Beginner → Intermediate', ['User stories', 'Requirements', 'Prioritization', 'Roadmapping', 'Stakeholder alignment', 'Discovery']),
      s('03', 'Intermediate', 'Use data, experimentation and feedback to guide product decisions.', 'Intermediate', ['Product analytics', 'Experiments', 'Metrics', 'User feedback', 'Opportunity sizing', 'Product strategy']),
      s('04', 'Advanced', 'Operate at the level of product systems, portfolios and long-term strategy.', 'Advanced', ['Product strategy', 'Platform thinking', 'Portfolio decisions', 'Growth strategy', 'Go-to-market concepts', 'Leadership']),
      s('05', 'Specialization', 'Choose the product environment where you want to build deeper expertise.', 'Advanced', ['Explore a focused product direction'], [
        { name: 'Consumer Product', description: 'Focus on user growth, engagement and product experience.', directions: ['Product Manager', 'Growth Product Manager'], concepts: ['Activation', 'Retention', 'Experiments'] },
        { name: 'B2B / Enterprise', description: 'Work with complex workflows, stakeholders and business constraints.', directions: ['B2B Product Manager', 'Enterprise Product Manager'], concepts: ['Workflows', 'Stakeholders', 'Business value'] },
        { name: 'Technical Product', description: 'Bridge product decisions with APIs, systems and engineering constraints.', directions: ['Technical Product Manager', 'Platform Product Manager'], concepts: ['APIs', 'Architecture awareness', 'Trade-offs'] },
      ]),
    ],
  },
  {
    title: 'Marketing', aliases: ['Marketing', 'Digital Marketing', 'Growth Marketing', 'Marketing Management'],
    overview: 'Move from marketing fundamentals into channels, customer insight, analytics and deeper growth or brand directions.',
    stages: [
      s('01', 'Foundation', 'Understand customers, positioning and the main ways organizations communicate value.', 'Beginner', ['Customer understanding', 'Positioning', 'Brand basics', 'Content fundamentals', 'Marketing funnel', 'Communication']),
      s('02', 'Core', 'Learn how campaigns, channels and messaging work together.', 'Beginner → Intermediate', ['Content strategy', 'SEO basics', 'Paid media basics', 'Email', 'Social media', 'Campaign planning']),
      s('03', 'Intermediate', 'Use customer data and channel performance to improve marketing decisions.', 'Intermediate', ['Marketing analytics', 'Segmentation', 'Conversion', 'Attribution basics', 'Experimentation', 'CRM concepts']),
      s('04', 'Advanced', 'Build broader growth and brand systems across channels and audiences.', 'Advanced', ['Growth strategy', 'Lifecycle marketing', 'Brand strategy', 'Demand generation', 'Customer journeys', 'Marketing operations']),
      s('05', 'Specialization', 'Choose a marketing direction based on whether you prefer growth, brand, content or analytics.', 'Advanced', ['Explore a focused marketing direction'], [
        { name: 'Growth Marketing', description: 'Focus on acquisition, activation, conversion and retention.', directions: ['Growth Marketer', 'Growth Analyst'], concepts: ['Funnels', 'Experiments', 'Retention'] },
        { name: 'Brand & Content', description: 'Focus on positioning, storytelling and brand communication.', directions: ['Brand Strategist', 'Content Strategist'], concepts: ['Positioning', 'Storytelling', 'Brand systems'] },
        { name: 'Marketing Analytics', description: 'Use data to understand campaign and customer performance.', directions: ['Marketing Analyst', 'Performance Marketing Analyst'], concepts: ['Attribution', 'Campaign analytics', 'Segmentation'] },
      ]),
    ],
  },
  {
    title: 'Finance', aliases: ['Finance', 'Financial Analysis', 'Finance & Banking', 'Banking'],
    overview: 'Build from financial fundamentals into analysis, modeling, business decisions and specialized finance paths.',
    stages: [
      s('01', 'Foundation', 'Understand financial statements, basic business economics and the language of finance.', 'Beginner', ['Accounting basics', 'Financial statements', 'Time value of money', 'Excel fundamentals', 'Financial terminology', 'Business basics']),
      s('02', 'Core', 'Learn to analyze performance, cash flow and financial decisions using structured data.', 'Beginner → Intermediate', ['Ratio analysis', 'Cash flow', 'Budgeting', 'Forecasting basics', 'Modeling basics', 'Business analysis']),
      s('03', 'Intermediate', 'Build stronger models and evaluate scenarios, investments and risk.', 'Intermediate', ['Financial modeling', 'Valuation basics', 'Scenario analysis', 'Risk concepts', 'Investment analysis', 'Forecasting']),
      s('04', 'Advanced', 'Work with higher-level financial strategy, capital decisions and complex analysis.', 'Advanced', ['Corporate finance', 'Portfolio concepts', 'Advanced valuation', 'Risk management', 'Capital structure', 'Financial strategy']),
      s('05', 'Specialization', 'Choose the finance direction aligned with the problems you want to solve.', 'Advanced', ['Explore a focused finance direction'], [
        { name: 'Corporate Finance', description: 'Focus on planning, capital decisions and financial performance.', directions: ['Corporate Finance Analyst', 'FP&A Analyst'], concepts: ['Planning', 'Forecasting', 'Capital decisions'] },
        { name: 'Investment Analysis', description: 'Evaluate companies and opportunities using financial evidence.', directions: ['Investment Analyst', 'Equity Research Analyst'], concepts: ['Valuation', 'Industry analysis', 'Risk'] },
        { name: 'Banking & Risk', description: 'Focus on financial products, controls and risk.', directions: ['Banking Analyst', 'Risk Analyst'], concepts: ['Credit', 'Risk', 'Financial products'] },
      ]),
    ],
  },
  {
    title: 'Human Resources', aliases: ['Human Resources', 'HR', 'HR Management', 'People Operations'],
    overview: 'Move from people and organizational fundamentals into talent, analytics, employee experience and HR strategy.',
    stages: [
      s('01', 'Foundation', 'Understand how organizations work and the core activities involved in managing people at work.', 'Beginner', ['Organizational behavior', 'Communication', 'HR basics', 'Workplace policies', 'Employee lifecycle', 'Documentation']),
      s('02', 'Core', 'Learn the core HR processes that support hiring, development and employee operations.', 'Beginner → Intermediate', ['Recruitment', 'Onboarding', 'Performance basics', 'Learning & development', 'HR operations', 'Employee relations']),
      s('03', 'Intermediate', 'Use structured data and stronger people practices to improve organizational decisions.', 'Intermediate', ['HR analytics', 'Compensation basics', 'Engagement', 'Workforce planning', 'Talent management', 'People reporting']),
      s('04', 'Advanced', 'Work on organizational strategy, culture, workforce systems and people decisions at scale.', 'Advanced', ['People strategy', 'Organizational design', 'Change management', 'Succession planning', 'Workforce strategy', 'Governance']),
      s('05', 'Specialization', 'Choose the HR direction that matches your interests in people, analytics or organizational strategy.', 'Advanced', ['Explore a focused HR direction'], [
        { name: 'Talent Acquisition', description: 'Focus on attracting, assessing and hiring talent.', directions: ['Talent Acquisition Specialist', 'Recruiter'], concepts: ['Sourcing', 'Interviewing', 'Candidate experience'] },
        { name: 'People Analytics', description: 'Use workforce data to improve people decisions.', directions: ['People Analyst', 'HR Analytics Specialist'], concepts: ['Workforce metrics', 'Dashboards', 'Engagement'] },
        { name: 'People Strategy', description: 'Focus on organization-wide people systems and workforce planning.', directions: ['HR Business Partner', 'People Strategy Specialist'], concepts: ['Workforce planning', 'Org design', 'Culture'] },
      ]),
    ],
  },
  {
    title: 'Business Analytics', aliases: ['Business Analytics', 'Business Analyst', 'BI Analyst', 'Business Intelligence'],
    overview: 'Bridge business problems, data, requirements and decision-making from fundamentals to advanced analytics work.',
    stages: [
      s('01', 'Foundation', 'Learn how businesses operate and how structured data can support decisions.', 'Beginner', ['Business processes', 'Excel', 'Statistics basics', 'Data concepts', 'Communication', 'Problem framing']),
      s('02', 'Core', 'Translate business needs into analysis, requirements and understandable reporting.', 'Beginner → Intermediate', ['SQL basics', 'Requirements gathering', 'KPI design', 'Process mapping', 'Dashboarding', 'Stakeholder communication']),
      s('03', 'Intermediate', 'Combine analytical depth with better business diagnosis and decision support.', 'Intermediate', ['Advanced SQL', 'Root-cause analysis', 'Scenario analysis', 'Forecasting basics', 'Process improvement', 'Data storytelling']),
      s('04', 'Advanced', 'Work across business functions where analytics, systems and strategy intersect.', 'Advanced', ['BI architecture', 'Decision frameworks', 'Optimization concepts', 'Data governance', 'Strategic analytics', 'Cross-functional planning']),
      s('05', 'Specialization', 'Choose the business problem space in which you want to apply analytics more deeply.', 'Advanced', ['Explore a focused business direction'], [
        { name: 'Business Intelligence', description: 'Build trusted reporting and data systems for decision-makers.', directions: ['BI Analyst', 'BI Developer'], concepts: ['Data models', 'Dashboards', 'KPI systems'] },
        { name: 'Product / Process Analysis', description: 'Improve products and workflows using evidence and structured problem solving.', directions: ['Business Analyst', 'Product Analyst'], concepts: ['Requirements', 'Process mapping', 'Metrics'] },
        { name: 'Strategy Analytics', description: 'Use data to support broader business and strategic decisions.', directions: ['Strategy Analyst', 'Analytics Consultant'], concepts: ['Scenario analysis', 'Forecasting', 'Decision support'] },
      ]),
    ],
  },
];

const fallback: CareerMap = {
  title: 'Career Exploration', aliases: [],
  overview: 'A concept-first map for understanding a career direction before choosing a deeper specialization.',
  stages: [
    s('01', 'Foundation', 'Understand the vocabulary, fundamentals and problem types in the field.', 'Beginner', ['Core concepts', 'Terminology', 'Foundational skills', 'Problem types']),
    s('02', 'Core', 'Learn the main concepts and workflows that appear across roles in the field.', 'Beginner → Intermediate', ['Core concepts', 'Common workflows', 'Practical thinking', 'Communication']),
    s('03', 'Intermediate', 'Explore how professionals apply the core ideas to real problems.', 'Intermediate', ['Applied concepts', 'Problem solving', 'Project thinking', 'Quality practices']),
    s('04', 'Advanced', 'Understand deeper systems, trade-offs and complexity in mature work.', 'Advanced', ['Architecture', 'Advanced problem solving', 'Trade-offs', 'Systems thinking']),
    s('05', 'Specialization', 'Compare possible directions and choose the branch that matches your interests.', 'Advanced', ['Explore branches'], [{ name: 'Explore adjacent paths', description: 'Compare related roles before committing to one deeper direction.', directions: ['Adjacent career paths'], concepts: ['Role comparison', 'Skill transfer', 'Exploration'] }]),
  ],
};

const normalize = (value: string) => value.toLowerCase().replace(/&/g, 'and').replace(/[\/_-]+/g, ' ').replace(/[^\w\s+.#]/g, '').replace(/\s+/g, ' ').trim();

function getMap(interest?: string) {
  const q = normalize(interest || '');
  if (!q) return fallback;
  const exact = maps.find((m) => normalize(m.title) === q || m.aliases.some((a) => normalize(a) === q));
  if (exact) return exact;
  const partial = maps.find((m) => [m.title, ...m.aliases].map(normalize).some((x) => x.includes(q) || q.includes(x)));
  return partial || fallback;
}


function DepthMeter({ value }: { value: string }) {
  const active = value.toLowerCase().includes('advanced')
    ? 5
    : value.toLowerCase().includes('intermediate')
      ? 3
      : 2;
  return (
    <div className="flex flex-wrap items-center gap-2">
      <span className="text-[8px] font-black uppercase tracking-[0.16em] text-[#556273]">Depth</span>
      <div className="flex gap-1">
        {Array.from({ length: 5 }).map((_, i) => (
          <span key={i} className={`h-1.5 w-5 rounded-full ${i < active ? 'bg-[#DF6B61]' : 'bg-[#758697]/20'}`} />
        ))}
      </div>
      <span className="text-[9px] font-bold text-[#4E5A67]">{value}</span>
    </div>
  );
}

const stageVisuals = [
  { card: 'from-[#FFE1D6] via-[#FFC4B5] to-[#F39C8E]', title: '#713847', node: '#E56C5A', accent: '#F5C85C' },
  { card: 'from-[#DFF5FA] via-[#B6E7EE] to-[#87C8D9]', title: '#214D68', node: '#469DB9', accent: '#EF8B63' },
  { card: 'from-[#E8F5D6] via-[#C8E6AA] to-[#8FC57E]', title: '#315640', node: '#6DA55E', accent: '#E5B45B' },
  { card: 'from-[#EFE6FB] via-[#D4C6F0] to-[#B09DDA]', title: '#443A70', node: '#7762B5', accent: '#EF8D73' },
  { card: 'from-[#FFDDE8] via-[#F1B6C9] to-[#D97EA8]', title: '#643149', node: '#D85A86', accent: '#F2C45F' },
];

const stageWhy = (index: number) => [
  'This stage gives you the vocabulary and mental models that make the rest of the field easier to understand.',
  'This is where the foundational ideas start connecting into the main workflows you will repeatedly see in real work.',
  'The focus shifts from isolated topics to relationships, trade-offs and applying concepts to realistic problems.',
  'Complexity becomes the main theme: architecture, scale, constraints, reliability and higher-level decisions matter more here.',
  'The common path opens into several directions. Understanding the differences helps you choose depth intentionally.',
][index];

const stageMeaning = (index: number) => [
  'Recognise the building blocks and explain how they fit together.',
  'Understand the normal flow of work and how the core concepts connect.',
  'Reason about real scenarios instead of treating each topic as a separate checklist item.',
  'Understand why advanced work needs different approaches and trade-offs.',
  'Compare specialization paths and understand what kind of work each one represents.',
][index];

function StageCard({ stage, index, selected, onSelect }: { stage: Stage; index: number; selected: boolean; onSelect: () => void }) {
  const visual = stageVisuals[index] || stageVisuals[0];
  return (
    <div className={`relative ${index % 2 === 0 ? 'md:mr-auto md:w-[76%] md:pr-9' : 'md:ml-auto md:w-[76%] md:pl-9'}`}>
      <div className={`absolute top-1/2 z-30 hidden h-14 w-14 -translate-y-1/2 items-center justify-center rounded-full border-[6px] border-[#F8E8B5] text-[11px] font-black text-white shadow-[0_9px_26px_rgba(45,49,62,.22)] md:flex ${index % 2 === 0 ? '-right-[31px]' : '-left-[31px]'} ${selected ? 'career-map-active-node' : ''}`} style={{ backgroundColor: visual.node }}>
        {stage.number}
      </div>

      <button type="button" onClick={onSelect} className="group block w-full text-left">
        <article className={`relative overflow-hidden rounded-[34px] border border-white/65 bg-gradient-to-br ${visual.card} p-6 shadow-[0_18px_42px_rgba(55,54,72,.15)] transition-all duration-500 ${selected ? 'scale-[1.012] -translate-y-1 ring-2 ring-white shadow-[0_26px_60px_rgba(55,54,72,.22)]' : 'hover:-translate-y-1 hover:shadow-[0_22px_50px_rgba(55,54,72,.19)]'}`}>
          <div className="pointer-events-none absolute -right-12 -top-12 h-36 w-36 rounded-full border border-white/45 bg-white/18" />
          <div className="pointer-events-none absolute -bottom-10 left-10 h-24 w-44 rounded-full bg-white/12 blur-2xl" />

          <div className="relative grid gap-6 xl:grid-cols-[minmax(0,1.18fr)_250px]">
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <span className="rounded-full border border-white/55 bg-white/25 px-2.5 py-1 text-[8px] font-black uppercase tracking-[0.15em] text-[#4A5665]">Stage {stage.number}</span>
                {selected && <span className="inline-flex items-center gap-1 rounded-full bg-[#FFF1B9] px-2.5 py-1 text-[8px] font-black text-[#5A3D47]"><Sparkles className="h-3 w-3" /> You&apos;re here</span>}
              </div>

              <h3 className="mt-3 font-serif text-[30px] font-bold leading-none" style={{ color: visual.title }}>{stage.title}</h3>
              <p className="mt-2.5 max-w-2xl text-[12px] font-semibold leading-6 text-[#324454]/90">{stage.description}</p>

              <div className="mt-4 rounded-[20px] border border-white/55 bg-white/27 p-3.5">
                <p className="text-[8px] font-black uppercase tracking-[0.16em] text-[#6B5561]">Why this stage matters</p>
                <p className="mt-1.5 text-[10.5px] font-semibold leading-5 text-[#38495A]/90">{stageWhy(index)}</p>
              </div>
            </div>

            <div className="rounded-[24px] border border-white/55 bg-white/26 p-4">
              <p className="text-[8px] font-black uppercase tracking-[0.16em] text-[#6B5561]">At this point</p>
              <p className="mt-2 text-[10.5px] font-bold leading-5 text-[#38495A]/90">{stageMeaning(index)}</p>
              <div className="mt-5 border-t border-white/45 pt-4"><DepthMeter value={stage.difficulty} /></div>
            </div>
          </div>

          <div className="relative mt-5 border-t border-white/45 pt-4">
            <div className="mb-2 flex items-center justify-between">
              <p className="text-[8px] font-black uppercase tracking-[0.16em] text-[#6B5561]">Key concepts</p>
              <span className="text-[8px] font-bold text-[#5C6873]/70">{stage.concepts.length} concepts</span>
            </div>
            <div className="grid gap-2 sm:grid-cols-2 xl:grid-cols-3">
              {stage.concepts.map((concept, i) => (
                <div key={concept} className="flex min-w-0 items-center gap-2 rounded-2xl border border-white/45 bg-white/25 px-3 py-2.5">
                  <span className={`h-2.5 w-2.5 shrink-0 rounded-full ${i % 3 === 0 ? 'bg-[#D85A87]' : i % 3 === 1 ? 'bg-[#3E99B0]' : 'bg-[#E3A34E]'}`} />
                  <span className="truncate text-[10px] font-bold text-[#314452]">{concept}</span>
                </div>
              ))}
            </div>
          </div>

          <div className="mt-4 flex items-center justify-between gap-3">
            <span className="text-[8px] font-black uppercase tracking-[0.15em] text-[#506270]/70">Open checkpoint details</span>
            <span className="flex h-9 w-9 items-center justify-center rounded-full border border-white/50 bg-white/28 text-[#465765] transition group-hover:translate-x-0.5">{selected ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}</span>
          </div>
        </article>
      </button>
    </div>
  );
}

function BranchCard({ branch }: { branch: Branch }) {
  return (
    <div className="rounded-[22px] border border-white/10 bg-gradient-to-br from-[#354B6A] via-[#5C4B7D] to-[#2C626B] p-4 text-white shadow-[0_10px_30px_rgba(24,31,54,.2)]">
      <div className="flex items-start gap-3">
        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#FFD16B]/14 text-[#FFD990]"><Route className="h-4 w-4" /></div>
        <div className="min-w-0">
          <h4 className="text-[13px] font-black">{branch.name}</h4>
          <p className="mt-1 text-[10px] font-medium leading-5 text-white/70">{branch.description}</p>
        </div>
      </div>
      <div className="mt-3 flex flex-wrap gap-1.5">
        {branch.concepts.map((concept) => <span key={concept} className="rounded-full border border-white/10 bg-white/8 px-2 py-1 text-[8.5px] font-bold text-white/80">{concept}</span>)}
      </div>
      <div className="mt-3 border-t border-white/10 pt-3">
        <p className="text-[8px] font-black uppercase tracking-[0.14em] text-[#FFD16B]">Possible directions</p>
        <div className="mt-2 flex flex-wrap gap-2">
          {branch.directions.map((direction) => <span key={direction} className="rounded-full bg-[#FF8A65] px-2.5 py-1.5 text-[8.5px] font-black text-[#4A2E3B]">{direction}</span>)}
        </div>
      </div>
    </div>
  );
}

export default function CareerMapPage() {
  const router = useRouter();
  const { darkMode, toggleTheme } = useVeloraTheme();
  const [profile, setProfile] = useState<Profile>({});
  const [selected, setSelected] = useState(0);

  useEffect(() => {
    try {
      const saved = localStorage.getItem('veloraProfile');
      if (saved) setProfile(JSON.parse(saved) as Profile);
    } catch { setProfile({}); }
  }, []);

  const interest = profile.careerInterest?.trim() || profile.specialization?.trim() || '';
  const careerMap = useMemo(() => getMap(interest), [interest]);
  const current = careerMap.stages[selected] || careerMap.stages[0];
  const next = careerMap.stages[selected + 1];

  return (
    <main className={`h-screen overflow-hidden font-sans ${darkMode ? 'bg-[#17233B] text-white' : 'bg-[#EFD8A4] text-[#283242]'}`}>
      <style jsx global>{`
        @keyframes routeDrawFinal { from { stroke-dashoffset: 2500; } to { stroke-dashoffset: 0; } }
        @keyframes floatFinal { 0%,100% { transform: translateY(0); } 50% { transform: translateY(-5px); } }
        @keyframes pulseFinal { 0%,100% { box-shadow: 0 0 0 0 rgba(229,108,90,0); } 50% { box-shadow: 0 0 0 11px rgba(229,108,90,.15); } }
        .career-route-final { stroke-dasharray: 16 18; animation: routeDrawFinal 9s ease-out both; }
        .career-float-final { animation: floatFinal 5s ease-in-out infinite; }
        .career-map-active-node { animation: pulseFinal 2.8s ease-in-out infinite; }
        @media (prefers-reduced-motion: reduce) { .career-route-final,.career-float-final,.career-map-active-node { animation:none !important; } }
      `}</style>

      <div className={`mx-auto flex h-full max-w-[1700px] flex-col overflow-hidden ${darkMode ? 'bg-[#17233B]' : 'bg-[#E2E7D7]'}`}>
        {/* HEADER — no sidebar, no repeated domain */}
        <header className={`relative z-40 flex h-[56px] shrink-0 items-center justify-between border-b px-4 sm:px-6 ${darkMode ? 'border-white/10 bg-[#1E2D48]' : 'border-white/15 bg-[#1F5055]'}`}>
          <div className="flex min-w-0 items-center gap-3">
            <button type="button" onClick={() => router.push('/dashboard')} className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl border border-white/12 bg-white/8 text-white transition hover:bg-white/14" aria-label="Back to dashboard"><ArrowLeft className="h-4 w-4" /></button>
            <img src="/logo.png" alt="Velora" className="h-8 w-8 shrink-0 object-contain" />
            <div className="min-w-0">
              <p className="text-[10px] font-black uppercase tracking-[0.2em] text-white">Career Map</p>
              <p className="truncate text-[9px] font-semibold text-white/60">Explore the field • understand the depth • choose your direction</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <span className="hidden rounded-full border border-white/10 bg-white/7 px-3 py-1.5 text-[8px] font-black uppercase tracking-[0.13em] text-white/70 lg:block">Velora Career Journey</span>
            <button type="button" onClick={toggleTheme} className="flex h-9 w-9 items-center justify-center rounded-xl border border-white/12 bg-white/8 text-white transition hover:bg-white/14" aria-label="Toggle theme">{darkMode ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}</button>
          </div>
        </header>

        {/* HERO */}
        <section
            className={`relative shrink-0 overflow-hidden border-b ${
              darkMode
                ? "border-white/10 bg-gradient-to-r from-[#223A57] via-[#3D436F] to-[#69416D]"
                : "border-[#A493C2]/25 bg-gradient-to-r from-[#CFC4E6] via-[#DDD4EE] to-[#C2CDE3]"
            }`}
          >
          <div className="pointer-events-none absolute -left-20 top-2 h-44 w-72 rounded-[50%] bg-[#8EA4D0]/20" />
          <div className="pointer-events-none absolute left-[38%] top-[-70px] h-44 w-96 rounded-[50%] bg-[#B5A5D6]/18" />
          <div className="pointer-events-none absolute right-[-30px] top-[-20px] h-48 w-72 rounded-[50%] bg-[#D9A5C2]/20" />

          <div className="relative grid gap-4 px-4 py-5 sm:px-6 lg:px-8 xl:grid-cols-[minmax(0,1fr)_390px] xl:items-center">
            <div>
              <div className="min-w-0">
<p
  className={`text-[9px] font-black uppercase tracking-[0.2em] ${
    darkMode ? "text-[#FFB7A0]" : "text-[#3A3345]"
  }`}
>
  Your career journey
</p>
<h1
  className={`mt-1 max-w-4xl font-serif text-[38px] font-bold leading-[1.02] sm:text-[48px] ${
    darkMode ? "text-white" : "text-[#17141C]"
  }`}
>
  {careerMap.title}
</h1>
<p
  className={`mt-2 max-w-4xl text-[13px] font-semibold leading-6 sm:text-[12px] ${
    darkMode ? "text-white/76" : "text-[#403B48]"
  }`}
>
  {careerMap.overview}
</p>
            </div>
              <div className="mt-2.5 flex flex-wrap gap-1.5">
                {[
                  ['Foundation','#E56C5A',0],['Core','#469DB9',1],['Intermediate','#6DA55E',2],['Advanced','#7762B5',3],['Specialization','#D85A86',4],
                ].map(([label,color,index]) => (
                  <button key={label as string} type="button" onClick={() => setSelected(index as number)} className={`inline-flex items-center gap-2 rounded-full border px-2.5 py-1 text-[8px] font-black ${darkMode ? 'border-white/10 bg-white/7 text-white/75' : 'border-[#8B7AA6]/20 bg-white/58 text-[#4A4058]'}`}>
                    <span className="h-2.5 w-2.5 rounded-full" style={{ background: color as string }} />{label as string}
                  </button>
                ))}
              </div>
            </div>

            <div className="career-float-final rounded-[24px] border border-white/20 bg-gradient-to-br from-[#174552] via-[#2D6C76] to-[#6F4D7D] p-4 text-white shadow-[0_18px_50px_rgba(35,48,65,.25)]">
              <div className="flex items-center gap-3">
                <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-[#FFD16B]/14 text-[#FFD16B]"><Compass className="h-5 w-5" /></div>
                <div><p className="text-[8px] font-black uppercase tracking-[0.16em] text-[#FFB7A0]">Selected career</p><p className="mt-0.5 text-[15px] font-black">{interest || careerMap.title}</p></div>
              </div>
              <p className="mt-3 text-[10px] font-semibold leading-5 text-white/68">A visual map of the common foundations, increasing depth, and directions available when you specialise.</p>
            </div>
          </div>
          
        </section>

        {/* TWO INDEPENDENT SCROLL AREAS */}
        <div className="grid min-h-0 flex-1 grid-cols-1 gap-4 px-4 pb-4 pt-4 sm:px-6 lg:px-8 xl:grid-cols-[minmax(0,1fr)_400px]">
          {/* LEFT MAP — scrolls without moving inspector */}
          <section className={`min-h-0 overflow-y-auto overscroll-contain overflow-x-hidden rounded-[34px] border ${darkMode ? 'border-white/10 bg-[#2A4558]' : 'border-white/35 bg-[#7FA86E]'}`}>
            <div className="relative min-h-[2100px] overflow-hidden">
              <div className={`absolute inset-0 ${darkMode ? 'bg-gradient-to-b from-[#2F5667] via-[#4D766E] to-[#315B58]' : 'bg-gradient-to-b from-[#B3C978] via-[#89B66C] to-[#4E8169]'}`} />
              <div className="absolute -left-28 top-16 h-72 w-[680px] rotate-[-7deg] rounded-[50%] bg-[#DCE092]/62" />
              <div className="absolute right-[-100px] top-56 h-80 w-[700px] rotate-[8deg] rounded-[50%] bg-[#598669]/70" />
              <div className="absolute left-[16%] top-[28%] h-80 w-[760px] rotate-[3deg] rounded-[50%] bg-[#9CC576]/56" />
              <div className="absolute -left-28 top-[50%] h-96 w-[720px] rotate-[-10deg] rounded-[50%] bg-[#648F66]/62" />
              <div className="absolute right-[-90px] top-[67%] h-96 w-[730px] rotate-[9deg] rounded-[50%] bg-[#6D996B]/62" />
              <div className="absolute left-[20%] bottom-[3%] h-80 w-[820px] rounded-[50%] bg-[#4E7F69]/76" />

              <svg className="pointer-events-none absolute left-0 top-[6%] h-[73%] w-full" viewBox="0 0 1200 1300" preserveAspectRatio="none"><path d="M1090 0 C850 140 1120 295 900 430 C700 560 1010 705 755 865 C565 980 810 1125 515 1300 L1200 1300 L1200 0 Z" fill="#39A9C1" opacity=".75"/><path d="M1110 18 C880 155 1135 307 920 445 C730 575 1025 720 785 875 C605 990 840 1140 545 1288" fill="none" stroke="#C7EEF1" strokeWidth="24" strokeLinecap="round" opacity=".62"/></svg>

              <div className="pointer-events-none absolute left-[5%] top-[12%] text-[#4C745D]/70"><Trees className="h-20 w-20" strokeWidth={1.05} /></div>
              <div className="pointer-events-none absolute right-[7%] top-[23%] text-[#F2ECCE]/75"><Flower2 className="h-16 w-16" strokeWidth={1.05} /></div>
              <div className="pointer-events-none absolute left-[6%] top-[53%] text-[#E6D5AA]/62"><MountainIcon /></div>
              <div className="pointer-events-none absolute right-[8%] bottom-[18%] text-[#C6E9E3]/78"><Waves className="h-16 w-16" strokeWidth={1.05} /></div>

              <svg className="pointer-events-none absolute left-1/2 top-12 h-[1940px] w-[440px] -translate-x-1/2" viewBox="0 0 440 1940" preserveAspectRatio="none" aria-hidden="true">
                <path d="M220 0 C55 135 385 255 220 395 C40 545 390 685 220 830 C48 970 385 1115 220 1260 C55 1405 355 1540 220 1940" fill="none" stroke="#F8E7B4" strokeWidth="84" strokeLinecap="round" opacity=".97" />
                <path className="career-route-final" d="M220 0 C55 135 385 255 220 395 C40 545 390 685 220 830 C48 970 385 1115 220 1260 C55 1405 355 1540 220 1940" fill="none" stroke="#D85A85" strokeWidth="7" strokeLinecap="round" opacity=".94" />
                <path d="M220 0 C55 135 385 255 220 395 C40 545 390 685 220 830 C48 970 385 1115 220 1260 C55 1405 355 1540 220 1940" fill="none" stroke="#68C8C9" strokeWidth="3" strokeLinecap="round" strokeDasharray="3 23" opacity=".95" />
              </svg>

              <div className="relative z-10 px-4 pb-12 pt-8 sm:px-7">
                <div className="mb-14 flex justify-center"><div className="career-map-active-node rounded-full border border-white/20 bg-[#263E60]/90 px-5 py-2.5 shadow-xl backdrop-blur-sm"><div className="flex items-center gap-2"><Compass className="h-4 w-4 text-[#FFD16B]" /><span className="text-[9px] font-black uppercase tracking-[0.18em] text-white">Start here</span></div></div></div>

                <div className="mx-auto mb-16 max-w-[690px] rounded-[28px] border border-white/20 bg-[#24475D]/72 p-5 shadow-xl backdrop-blur-sm"><p className="text-[8px] font-black uppercase tracking-[0.16em] text-[#FFD16B]">How to read this journey</p><p className="mt-2 text-[11px] font-semibold leading-5 text-white/77">Each landmark explains the purpose of the stage, the concepts inside it, and how the work changes as you go deeper. Select one to inspect its details on the right.</p></div>

                <div className="space-y-20 md:space-y-28">
                  {careerMap.stages.map((stage,index) => (
                    <div key={`${stage.number}-${stage.title}`} className="relative">
                      <StageCard stage={stage} index={index} selected={selected === index} onSelect={() => setSelected(index)} />
                    </div>
                  ))}
                </div>

                <div className="mt-16 flex justify-center"><div className="rounded-full border border-white/20 bg-[#263E60]/80 px-5 py-2.5 shadow-xl backdrop-blur-sm"><span className="text-[9px] font-black uppercase tracking-[0.16em] text-[#FFE7B5]">Explore the direction that feels right for you</span></div></div>
              </div>
            </div>
          </section>

          {/* RIGHT INSPECTOR — scrolls independently */}
          <aside className="min-h-0 overflow-y-auto overscroll-contain pr-1">
            <div className="overflow-hidden rounded-[34px] border border-white/10 bg-gradient-to-b from-[#193F51] via-[#3D416E] to-[#5E416B] text-white shadow-[0_24px_70px_rgba(25,34,55,.28)]">
              <div className="border-b border-white/10 px-5 py-5">
                <div className="flex items-start justify-between gap-3"><div><p className="text-[8px] font-black uppercase tracking-[0.17em] text-[#FFB69D]">Selected checkpoint</p><h2 className="mt-1 font-serif text-[29px] font-bold leading-tight">{current.number} · {current.title}</h2></div><div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-[#FFD16B]/12 text-[#FFD16B]"><MapPinned className="h-5 w-5" /></div></div>
                <p className="mt-3 text-[10.5px] font-semibold leading-5 text-white/72">{current.description}</p>
              </div>

              <div className="space-y-5 p-5">
                <div className="rounded-[24px] border border-[#FFD16B]/15 bg-[#FFD16B]/8 p-4"><p className="text-[8px] font-black uppercase tracking-[0.16em] text-[#FFD16B]">Why this stage matters</p><p className="mt-1.5 text-[10.5px] font-semibold leading-5 text-white/72">{stageWhy(selected)}</p></div>
                <div className="rounded-[24px] border border-white/10 bg-white/6 p-4"><p className="text-[8px] font-black uppercase tracking-[0.16em] text-[#FFB69D]">What changes here</p><p className="mt-1.5 text-[10px] font-semibold leading-5 text-white/68">{stageMeaning(selected)}</p></div>
                <DepthMeter value={current.difficulty} />

                <div><div className="mb-2 flex items-center justify-between"><p className="text-[9px] font-black uppercase tracking-[0.15em] text-white/48">Learn / Understand</p><span className="text-[8px] font-bold text-white/35">{current.concepts.length} concepts</span></div><div className="grid gap-2">{current.concepts.map((concept,index)=><div key={concept} className="flex items-center gap-3 rounded-2xl border border-white/8 bg-white/7 px-3 py-2.5"><span className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-lg text-[8px] font-black ${index % 3 === 0 ? 'bg-[#2F8C82] text-white' : index % 3 === 1 ? 'bg-[#D85A85] text-white' : 'bg-[#FFB15C] text-[#4D2D3C]'}`}>{String(index+1).padStart(2,'0')}</span><span className="text-[10px] font-bold text-white/85">{concept}</span></div>)}</div></div>

                <div className="rounded-[24px] border border-white/10 bg-white/6 p-4"><p className="text-[8px] font-black uppercase tracking-[0.15em] text-[#FFB69D]">Before going deeper</p><p className="mt-1.5 text-[10px] font-medium leading-5 text-white/66">Use the map to understand the relationship between concepts. It is a career-navigation view, not a course platform or a completion checklist.</p></div>

                {current.branches && <div><div className="flex items-center justify-between"><p className="text-[9px] font-black uppercase tracking-[0.15em] text-white/48">Specialization branches</p><span className="text-[8px] font-bold text-white/35">{current.branches.length} directions</span></div><div className="mt-3 grid gap-2.5">{current.branches.map(branch=><BranchCard key={branch.name} branch={branch}/>)}</div></div>}

                {next && <button type="button" onClick={()=>setSelected(v=>Math.min(careerMap.stages.length-1,v+1))} className="flex w-full items-center justify-between rounded-[23px] bg-gradient-to-r from-[#E56A4C] via-[#D85A85] to-[#7764B8] px-4 py-3.5 text-left text-white shadow-lg transition hover:-translate-y-0.5 hover:shadow-xl"><span><span className="block text-[8px] font-black uppercase tracking-[0.14em] text-white/64">Next on the map</span><span className="mt-0.5 block text-[11px] font-black">{next.number} · {next.title}</span></span><ArrowRight className="h-4 w-4"/></button>}

                {!next && <div className="rounded-[23px] border border-[#FFD16B]/15 bg-[#FFD16B]/8 p-4"><p className="text-[8px] font-black uppercase tracking-[0.15em] text-[#FFD16B]">The common path ends here</p><p className="mt-1.5 text-[10px] font-semibold leading-5 text-white/68">Compare the specialization branches above. Each branch represents a different kind of work within the same field.</p></div>}
              </div>
            </div>

            <div className={`mt-4 rounded-[26px] border p-4 ${darkMode ? 'border-white/10 bg-[#1A2943]' : 'border-[#6B5360]/12 bg-[#FFF1CD]'}`}><div className="flex items-start gap-3"><div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#103F34] text-[#FFD16B]"><BriefcaseBusiness className="h-4 w-4"/></div><div><p className={`text-[9px] font-black uppercase tracking-[0.14em] ${darkMode ? 'text-[#FFB69D]' : 'text-[#7E5262]'}`}>Career map principle</p><p className={`mt-1 text-[10px] font-medium leading-5 ${darkMode ? 'text-white/60' : 'text-[#596575]'}`}>Stable concepts define the route. Current tools and industry changes can be added later without changing the structure.</p></div></div></div>
          </aside>
        </div>
      </div>
    </main>
  );
}

function MountainIcon() {
  return <svg viewBox="0 0 80 60" className="h-16 w-16" fill="none"><path d="M5 52L28 17L39 33L54 8L75 52Z" fill="currentColor" opacity=".42"/><path d="M28 17L39 33L34 27L54 8L61 25" stroke="currentColor" strokeWidth="1.5" opacity=".7"/><path d="M5 52H75" stroke="currentColor" strokeWidth="2" opacity=".5"/></svg>;
}
