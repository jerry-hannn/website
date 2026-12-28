export interface ExperienceItem {
	company: string;
	role: string;
	period: string;
	location: string;
	summary?: string;
	highlights: string[];
	tags: string[];
	current?: boolean;
}

export interface EducationItem {
	school: string;
	degree: string;
	period: string;
	location: string;
	gpa: string;
	coursework: string[];
}

export interface LeadershipItem {
	title: string;
	role: string;
	period: string;
	highlights: string[];
	tags?: string[];
}

export interface SkillGroup {
	category: string;
	items: string[];
}

export const CAREER = {
	headline: 'Experience',
	intro:
		'The short version of where I’ve worked and studied. Currently a software engineer at Google in Mountain View, after finishing up CS at Northwestern.',
	/**
	 * Drop a redacted PDF into `public/resume.pdf` (without personal phone number if public)
	 * and set this to `'/resume.pdf'` to surface a direct PDF download button.
	 */
	resumePdfPath: null as string | null,

	experience: [
		{
			company: 'Google',
			role: 'Software Engineer',
			period: 'Jun 2026 — Present',
			location: 'Mountain View, CA',
			current: true,
			highlights: [
				'Profile C++ mobile ad serving infrastructure to identify bottlenecks and cut serving latency.',
				'Tune ad serving models and ship features improving bidding and mediation performance.',
			],
			tags: ['C++', 'Performance Profiling', 'Ad Serving', 'Low-Latency Systems'],
		},
		{
			company: 'Amazon Web Services (AWS)',
			role: 'Software Development Engineer Intern',
			period: 'Jun 2025 — Sep 2025',
			location: 'Santa Clara, CA',
			highlights: [
				'Rolled out AWS AppConfig for a globally distributed microservice, cutting deployment times by 97%.',
				'Reworked config parsing and rollout for a core Java service, saving ~150 engineer-hours per change.',
				'Monitored performance on a containerized network service handling 1B+ daily calls and decoupled code/config deploys in CI/CD.',
			],
			tags: ['Java', 'AWS AppConfig', 'Distributed Systems', 'Containers', 'CI/CD'],
		},
		{
			company: 'Capital One',
			role: 'Software Engineering Intern',
			period: 'Jun 2024 — Aug 2024',
			location: 'McLean, VA',
			highlights: [
				'Built a Python CLI on AWS Boto3 used by 8,000+ engineers to pull and apply microservice updates across a distributed monolith.',
				'Added automated unit and mock test coverage across the CLI to keep multi-team releases reliable.',
			],
			tags: ['Python', 'AWS Boto3', 'CLI Tooling', 'Unit Testing'],
		},
		{
			company: 'Northwestern University',
			role: 'Teaching Assistant',
			period: 'Sep 2023 — Jun 2026',
			location: 'Evanston, IL',
			highlights: [
				'TA for Intro to Computer Systems and Intro to Computer Networking, helping 500+ students debug C/Assembly, parallel workloads, and network protocols.',
			],
			tags: ['C', 'ARM Assembly', 'Computer Systems', 'Networking'],
		},
		{
			company: 'Project Olympus LLC',
			role: 'Software Engineering Intern',
			period: 'May 2023 — Aug 2023',
			location: 'Evanston, IL',
			highlights: [
				'Built backend API endpoints on AWS EC2 and PostgreSQL for the production app.',
				'Implemented Figma designs alongside designers and shipped user-requested features that lifted user satisfaction by 35% in three months.',
			],
			tags: ['PostgreSQL', 'AWS EC2', 'REST APIs', 'Figma'],
		},
	] satisfies ExperienceItem[],

	education: [
		{
			school: 'Northwestern University',
			degree: 'B.S. in Computer Science — Systems Concentration',
			period: '2022 — Jun 2026',
			location: 'Evanston, IL',
			gpa: 'GPA 3.8 / 4.0 · Major GPA 4.0 / 4.0',
			coursework: [
				'Computer Systems',
				'Operating Systems',
				'Computer Networks',
				'Parallel Programming',
				'CUDA Programming',
				'Database Systems',
				'Algorithms & Data Structures',
			],
		},
	] satisfies EducationItem[],

	leadership: [
		{
			title: 'Northwestern Financial Technologies (NUFT)',
			role: 'Algorithm Developer & Team Lead',
			period: '2023 — 2026',
			highlights: [
				'Translated quantitative research ideas into C++ and Python trading simulations and optimized backtest runs.',
				'Led four student developers to ship a web app with Firebase authentication and database storage.',
			],
			tags: ['C++', 'Python', 'Backtesting', 'Firebase'],
		},
		{
			title: 'Clowder — WildHacks Winner',
			role: '1st Place · 350+ Participants',
			period: '2023',
			highlights: [
				'Won Northwestern’s intercollegiate hackathon out of 350+ participants with a team of four, building Firebase auth and client-side routing in React and TypeScript.',
			],
			tags: ['React', 'TypeScript', 'Firebase', 'Tailwind CSS'],
		},
		{
			title: 'Chinese Students Association',
			role: 'External President · Northwestern University',
			period: 'Northwestern',
			highlights: [
				'Led external partnerships, campus collaborations, and community events at Northwestern.',
			],
		},
	] satisfies LeadershipItem[],

	skills: [
		{
			category: 'Languages',
			items: ['C++', 'Python', 'Java', 'C', 'Go', 'TypeScript', 'JavaScript', 'Swift', 'SQL'],
		},
		{
			category: 'Systems & Infra',
			items: ['Linux', 'Docker', 'AWS (AppConfig, EC2, Boto3)', 'OpenMP', 'MPI', 'CUDA', 'PostgreSQL', 'SQLite', 'Cloudflare'],
		},
		{
			category: 'Web, Mobile & Data',
			items: ['React', 'Astro', 'Next.js', 'Tailwind CSS', 'SwiftUI', 'FastAPI', 'NumPy', 'scikit-learn', 'SciPy'],
		},
	] satisfies SkillGroup[],
};
