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

export const NOW = {
	updated: 'December 2026',
	location: 'Bay Area, CA',
	summary:
		'Working on C++ serving latency at Google, tuning DKeX on an Oracle Free Tier VM, and building Duet for iOS.',
	sections: [
		{
			label: 'Work',
			items: [
				'Profiling and tuning C++ mobile ad serving infrastructure at Google in Mountain View.',
				'Working on bidding and mediation features where single-digit millisecond wins add up fast.',
			],
		},
		{
			label: 'Side Projects',
			items: [
				'Running DKeX (dk.jerryhan.co) on an Oracle Free Tier VM and tightening its live in-play calibration and CLV ledger.',
				'Building Duet, a SwiftUI personal finance app for couples that keeps expense splitting and monthly budgets in one place.',
				'Putting jerryhan.co together on Cloudflare Workers so the whole site stays fast and free to host.',
			],
		},
		{
			label: 'Tinkering With',
			items: [
				'Native browser APIs that replace heavy JS libraries — View Transitions, CSS scroll timelines, light-dark(), and <dialog>.',
				'Calibration curves, closing-line value, and fractional Kelly sizing for binary event contracts.',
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
				note: 'My Lua config built on kickstart.nvim for fast LSP navigation and editing.',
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
		category: 'Primary Stack',
		entries: [
			{
				name: 'C++, Python & Java',
				note: 'Systems performance work, backend services, data pipelines, and modeling.',
			},
			{
				name: 'TypeScript, Astro & React',
				note: 'Static-first sites with small interactive islands when a page actually needs JS.',
			},
			{
				name: 'Swift & SwiftUI',
				note: 'Native iOS apps with Swift Charts and core math split into a testable Swift Package.',
			},
		],
	},
	{
		category: 'Hosting ($0 Setup)',
		entries: [
			{
				name: 'Cloudflare Workers, DNS & Email Routing',
				note: 'Serves jerryhan.co from the edge and forwards hi@jerryhan.co without paying for mail hosting.',
			},
			{
				name: 'Oracle Cloud Free Tier + Cloudflare Tunnel',
				note: 'Runs dk.jerryhan.co continuously with zero open inbound firewall ports.',
			},
		],
	},
];
