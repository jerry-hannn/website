export const SITE = {
	name: 'Jerry Han',
	fullName: 'Gerald (Jerry) Han',
	shortName: 'JH',
	handle: 'jerry-hannn',
	domain: 'jerryhan.co',
	url: 'https://jerryhan.co',
	role: 'Software Engineer',
	company: 'Google',
	location: 'Bay Area, CA',
	timeZone: 'America/Los_Angeles',
	email: 'hi@jerryhan.co',
	description:
		'Jerry Han — Software Engineer at Google working on C++ systems and performance. Projects, experience, and small browser experiments.',
	links: {
		github: 'https://github.com/jerry-hannn',
		linkedin: 'https://www.linkedin.com/in/gerald-han/',
		dkex: 'https://dk.jerryhan.co',
	},
	/**
	 * Optional Cloudflare Web Analytics token (if you prefer script injection over
	 * Cloudflare's automatic proxy injection). Leave empty to use automatic injection.
	 */
	cfBeaconToken: import.meta.env.PUBLIC_CF_BEACON_TOKEN ?? '',
} as const;

export interface NavItem {
	label: string;
	href: string;
}

export const PRIMARY_NAV: NavItem[] = [
	{ label: 'Home', href: '/' },
	{ label: 'Career', href: '/career' },
	{ label: 'Projects', href: '/projects' },
	{ label: 'Lab', href: '/lab' },
];
