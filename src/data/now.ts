export interface NowSection {
	label: string;
	items: string[];
}

export const NOW = {
	updated: 'December 2026',
	location: 'San Francisco, CA',
	summary:
		'Settling into San Francisco, keeping my 130+ week Beli streak alive, getting reps in on the snowboard, and tinkering on Duet.',
	sections: [
		{
			label: 'Outside Work',
			items: [
				'Settling into San Francisco and exploring new neighborhoods.',
				'Cooking more at home and keeping my 130+ week Beli streak alive.',
				'Learning to snowboard and getting out to the mountains whenever I can.',
			],
		},
		{
			label: 'Building',
			items: [
				'Running DKeX (dk.jerryhan.co) on game days and tuning live NFL and NBA updates.',
				'Tinkering on Duet, an iOS app for couples to track shared budgets and split expenses.',
				'Keeping jerryhan.co simple, calm, and easy to update.',
			],
		},
		{
			label: 'Work',
			items: [
				'Working as a software engineer at Google in Mountain View on ad serving performance.',
				'Spending most days profiling C++ services and hunting down latency bottlenecks.',
			],
		},
	] satisfies NowSection[],
};
