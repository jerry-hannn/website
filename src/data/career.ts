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
	activities: string[];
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
	headline: 'Experience & background',
	intro:
		'Software engineer at Google in Mountain View working on C++ mobile ad serving infrastructure. Previously interned at AWS, Capital One, and Project Olympus, and studied Computer Science (Systems) at Northwestern.',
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
				'Tune ad serving models and ship features that improve bidding and mediation performance.',
			],
			tags: ['C++', 'Performance Profiling', 'Ad Serving', 'Low-Latency Systems'],
		},
		{
			company: 'Amazon Web Services (AWS)',
			role: 'Software Development Engineer Intern',
			period: 'Jun 2025 — Sep 2025',
			location: 'Santa Clara, CA',
			highlights: [
				'Enabled AWS AppConfig updates for a globally distributed microservice, cutting deployment times by 97%.',
				'Reworked config parsing and rollout for a critical Java service, saving roughly 150 engineer-hours per change.',
				'Monitored and analyzed performance metrics for a containerized network service handling over 1 billion daily calls.',
				'Decoupled code and configuration deployments in CI/CD to speed up error mitigation.',
			],
			tags: ['Java', 'AWS AppConfig', 'Distributed Systems', 'Containers', 'CI/CD'],
		},
		{
			company: 'Capital One',
			role: 'Software Engineering Intern',
			period: 'Jun 2024 — Aug 2024',
			location: 'McLean, VA',
			highlights: [
				'Built a Python CLI on AWS Boto3 used by 8,000+ engineers to fetch and apply microservice updates across a distributed monolith.',
				'Wrote unit and mock test coverage for 1,000+ lines of Python using unittest.',
				'Shipped production changes in one-week sprints across a multi-team release cycle.',
			],
			tags: ['Python', 'AWS Boto3', 'CLI Tooling', 'Unit Testing'],
		},
		{
			company: 'Northwestern University',
			role: 'Teaching Assistant',
			period: 'Sep 2023 — Jun 2026',
			location: 'Evanston, IL',
			highlights: [
				'TA for Introduction to Computer Systems and Introduction to Computer Networking.',
				'Helped 500+ students debug C-to-Assembly translation, parallel workloads, and network protocols from the application layer down to the physical layer.',
			],
			tags: ['C', 'ARM Assembly', 'Computer Systems', 'Networking'],
		},
		{
			company: 'Project Olympus LLC',
			role: 'Software Engineering Intern',
			period: 'May 2023 — Aug 2023',
			location: 'Evanston, IL',
			highlights: [
				'Built backend API endpoints backed by AWS EC2 and PostgreSQL for the production app.',
				'Implemented Figma wireframes alongside designers and shipped user-requested features that lifted user satisfaction by 35% in three months.',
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
			activities: [
				'Northwestern Financial Technologies (Algorithm Developer & Team Lead)',
				'Chinese Students Association (External President)',
			],
		},
	] satisfies EducationItem[],

	leadership: [
		{
			title: 'Northwestern Financial Technologies (NUFT)',
			role: 'Algorithm Developer & Team Lead',
			period: '2023 — 2026',
			highlights: [
				'Translated quantitative research ideas into C++ and Python trading simulations and ran backtests to cut computational overhead.',
				'Led four student developers to ship a static site with Firebase authentication and database storage.',
			],
			tags: ['C++', 'Python', 'Backtesting', 'Firebase'],
		},
		{
			title: 'Clowder — WildHacks Winner',
			role: '1st Place · 350+ Participants',
			period: '2023',
			highlights: [
				'Won Northwestern’s intercollegiate hackathon out of 350+ participants with a team of four.',
				'Built the Firebase authentication flow and client-side routing in React, TypeScript, and Tailwind CSS.',
			],
			tags: ['React', 'TypeScript', 'Firebase', 'Tailwind CSS'],
		},
		{
			title: 'Chinese Students Association',
			role: 'External President · Northwestern University',
			period: 'Northwestern',
			highlights: [
				'Coordinated external partnerships, campus collaborations, and community events across Northwestern.',
			],
		},
	] satisfies LeadershipItem[],

	skills: [
		{
			category: 'Languages',
			items: ['C++', 'Python', 'Java', 'C', 'Go', 'TypeScript', 'JavaScript', 'Swift', 'SQL', 'ARM Assembly'],
		},
		{
			category: 'Systems & Infra',
			items: ['UNIX / Linux', 'Docker', 'AWS (AppConfig, EC2, Boto3)', 'OpenMP', 'MPI', 'CUDA', 'PostgreSQL', 'SQLite', 'Cloudflare Workers & Tunnels'],
		},
		{
			category: 'Web, Mobile & Data',
			items: ['React', 'Astro', 'Next.js', 'Tailwind CSS', 'SwiftUI', 'FastAPI', 'NumPy', 'scikit-learn', 'SciPy'],
		},
		{
			category: 'Tools',
			items: ['Git', 'GitHub', 'Vim / Neovim', 'tmux', 'CLion', 'VSCode', 'Figma'],
		},
	] satisfies SkillGroup[],
};
