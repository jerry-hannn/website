export interface NowSection {
	label: string;
	items: string[];
}

export interface UsesGroup {
	category: string;
	entries: {
		name: string;
		note: string;
		href?: string;
	}[];
}

export interface HostingDetail {
	name: string;
	note: string;
}

export const NOW = {
	updated: 'December 2026',
	location: 'Bay Area, CA',
	summary:
		'Settling into the Bay Area, working on serving performance at Google, and building DKeX and Duet on the side.',
	sections: [
		{
			label: 'Work',
			items: [
				'Working on C++ performance and mobile ad serving at Google in Mountain View.',
				'Focusing on bidding and mediation where small latency wins add up fast.',
			],
		},
		{
			label: 'Side Projects',
			items: [
				'Running DKeX (dk.jerryhan.co) and tightening its live in-play updates and closing-line tracking.',
				'Building Duet, a native iOS app for couples that keeps shared budgets and expense splitting in one place.',
				'Keeping jerryhan.co simple, calm, and easy to update.',
			],
		},
		{
			label: 'Tinkering With',
			items: [
				'Calibration curves, closing-line value, and fractional Kelly sizing for binary event contracts.',
				'Small interactive web experiments and clean interfaces.',
				'Keeping my Neovim and tmux setup minimal instead of endlessly tweaking plugins.',
			],
		},
	] satisfies NowSection[],
};

export const USES: UsesGroup[] = [
	{
		category: 'Editor & Terminal',
		entries: [
			{
				name: 'Neovim (kickstart.nvim)',
				note: 'Minimal Lua config for fast navigation and editing.',
				href: 'https://github.com/jerry-hannn/kickstart.nvim',
			},
			{
				name: 'tmux + zsh',
				note: 'Session management and shell config tracked in my dotfiles repo.',
				href: 'https://github.com/jerry-hannn/dotfiles',
			},
		],
	},
	{
		category: 'Languages',
		entries: [
			{
				name: 'C++',
				note: 'Systems and performance work.',
			},
			{
				name: 'Python',
				note: 'Modeling, data pipelines, and quick scripts.',
			},
			{
				name: 'TypeScript',
				note: 'Web apps and small browser tools.',
			},
			{
				name: 'Swift',
				note: 'Native iOS apps.',
			},
		],
	},
];

export const HOSTING_DETAILS: HostingDetail[] = [
	{
		name: 'jerryhan.co',
		note: 'Hosted statically on Cloudflare Workers, with Cloudflare Email Routing forwarding hi@jerryhan.co.',
	},
	{
		name: 'dk.jerryhan.co',
		note: 'Runs on an Oracle Cloud Free Tier VM behind a Cloudflare Tunnel with zero open inbound ports.',
	},
];
