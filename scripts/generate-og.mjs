import fs from 'node:fs/promises';
import path from 'node:path';
import satori from 'satori';
import { Resvg } from '@resvg/resvg-js';

const ROOT = process.cwd();
const OUT_DIR = path.join(ROOT, 'public', 'og');

async function readFont(relPath) {
	return fs.readFile(path.join(ROOT, 'node_modules', relPath));
}

function parseFrontmatter(raw) {
	const match = raw.match(/^---\r?\n([\s\S]*?)\r?\n---/);
	if (!match) return {};
	const data = {};
	for (const line of match[1].split(/\r?\n/)) {
		const m = line.match(/^([A-Za-z0-9_]+):\s*(.*)$/);
		if (!m) continue;
		const key = m[1];
		let val = m[2].trim();
		if ((val.startsWith("'") && val.endsWith("'")) || (val.startsWith('"') && val.endsWith('"'))) {
			val = val.slice(1, -1);
		}
		if (val === 'true') data[key] = true;
		else if (val === 'false') data[key] = false;
		else data[key] = val;
	}
	return data;
}

async function loadMdxEntries(subDir, prefix, { skipDrafts = false } = {}) {
	const dir = path.join(ROOT, 'src', 'content', subDir);
	let files = [];
	try {
		files = await fs.readdir(dir);
	} catch {
		return [];
	}

	const entries = [];
	for (const file of files) {
		if (!file.endsWith('.md') && !file.endsWith('.mdx')) continue;
		const slug = file.replace(/\.(md|mdx)$/, '');
		const raw = await fs.readFile(path.join(dir, file), 'utf8');
		const fm = parseFrontmatter(raw);
		if (skipDrafts && fm.draft !== false) continue;
		entries.push({
			filename: `${prefix}-${slug}.png`,
			eyebrow: fm.category || (subDir === 'writing' ? 'Writing' : 'Project Case Study'),
			title: fm.title || slug,
			subtitle: fm.tagline || fm.description || '',
			badge: fm.year ? `${fm.year} · ${fm.status || ''}`.replace(/ · $/, '') : 'jerryhan.co',
		});
	}
	return entries;
}

function buildCardTree({ eyebrow, title, subtitle, badge }) {
	const trimmedTitle = title.length > 96 ? `${title.slice(0, 93)}…` : title;
	const trimmedSubtitle = subtitle.length > 155 ? `${subtitle.slice(0, 152)}…` : subtitle;
	const titleFontSize = trimmedTitle.length > 58 ? '48px' : trimmedTitle.length > 36 ? '56px' : '64px';

	return {
		type: 'div',
		props: {
			style: {
				width: '1200px',
				height: '630px',
				boxSizing: 'border-box',
				display: 'flex',
				alignItems: 'center',
				justifyContent: 'center',
				backgroundColor: '#F6F4EF',
				color: '#1C1B19',
				fontFamily: 'Inter',
			},
			children: [
				{
					type: 'div',
					props: {
						style: {
							width: '1144px',
							height: '574px',
							boxSizing: 'border-box',
							display: 'flex',
							flexDirection: 'column',
							justifyContent: 'space-between',
							padding: '44px 52px',
							border: '1.5px solid #DFD9CE',
							borderRadius: '18px',
							backgroundColor: '#FBF9F5',
						},
						children: [
							// Top row: JH monogram + eyebrow
							{
								type: 'div',
								props: {
									style: {
										display: 'flex',
										alignItems: 'center',
										justifyContent: 'space-between',
										width: '100%',
									},
									children: [
										{
											type: 'div',
											props: {
												style: { display: 'flex', alignItems: 'center', gap: '16px' },
												children: [
													{
														type: 'svg',
														props: {
															width: '44',
															height: '44',
															viewBox: '0 0 64 64',
															children: [
																{
																	type: 'rect',
																	props: {
																		x: '2',
																		y: '2',
																		width: '60',
																		height: '60',
																		rx: '14',
																		fill: '#1C1B19',
																	},
																},
																{
																	type: 'path',
																	props: {
																		d: 'M25.25 18 V37.5 A5.75 5.75 0 0 1 13.75 37.5',
																		fill: 'none',
																		stroke: '#F6F4EF',
																		strokeWidth: '5.5',
																		strokeLinecap: 'butt',
																	},
																},
																{
																	type: 'path',
																	props: {
																		d: 'M33.5 18 H39 V29.25 H47.5 V18 H53 V46 H47.5 V34.75 H39 V46 H33.5 Z',
																		fill: '#F6F4EF',
																	},
																},
															],
														},
													},
													{
														type: 'span',
														props: {
															style: {
																fontFamily: 'Newsreader',
																fontSize: '26px',
																color: '#1C1B19',
																letterSpacing: '-0.015em',
															},
															children: 'Jerry Han',
														},
													},
												],
											},
										},
										{
											type: 'span',
											props: {
												style: {
													fontFamily: 'JetBrains Mono',
													fontSize: '15px',
													letterSpacing: '0.08em',
													textTransform: 'uppercase',
													color: '#3B6051',
												},
												children: eyebrow,
											},
										},
									],
								},
							},
							// Center: Main editorial title & subtitle
							{
								type: 'div',
								props: {
									style: {
										display: 'flex',
										flexDirection: 'column',
										gap: '20px',
										width: '100%',
									},
									children: [
										{
											type: 'div',
											props: {
												style: {
													fontFamily: 'Newsreader',
													fontSize: titleFontSize,
													lineHeight: '1.12',
													letterSpacing: '-0.025em',
													color: '#1C1B19',
												},
												children: trimmedTitle,
											},
										},
										{
											type: 'div',
											props: {
												style: {
													fontFamily: 'Inter',
													fontSize: '22px',
													lineHeight: '1.5',
													color: '#4E4A43',
													maxWidth: '940px',
												},
												children: trimmedSubtitle,
											},
										},
									],
								},
							},
							// Bottom footer bar
							{
								type: 'div',
								props: {
									style: {
										display: 'flex',
										alignItems: 'center',
										justifyContent: 'space-between',
										borderTop: '1px solid #DFD9CE',
										paddingTop: '20px',
										width: '100%',
									},
									children: [
										{
											type: 'span',
											props: {
												style: {
													fontFamily: 'JetBrains Mono',
													fontSize: '16px',
													color: '#635E56',
												},
												children: 'jerryhan.co',
											},
										},
										{
											type: 'span',
											props: {
												style: {
													fontFamily: 'JetBrains Mono',
													fontSize: '15px',
													color: '#3B6051',
												},
												children: badge,
											},
										},
									],
								},
							},
						],
					},
				},
			],
		},
	};
}

async function main() {
	await fs.mkdir(OUT_DIR, { recursive: true });

	const [newsreaderRegular, interRegular, interMedium, jetbrainsMono] = await Promise.all([
		readFont('@fontsource/newsreader/files/newsreader-latin-400-normal.woff'),
		readFont('@fontsource/inter/files/inter-latin-400-normal.woff'),
		readFont('@fontsource/inter/files/inter-latin-500-normal.woff'),
		readFont('@fontsource/jetbrains-mono/files/jetbrains-mono-latin-400-normal.woff'),
	]);

	const fonts = [
		{ name: 'Newsreader', data: newsreaderRegular, weight: 400, style: 'normal' },
		{ name: 'Inter', data: interRegular, weight: 400, style: 'normal' },
		{ name: 'Inter', data: interMedium, weight: 500, style: 'normal' },
		{ name: 'JetBrains Mono', data: jetbrainsMono, weight: 400, style: 'normal' },
	];

	const staticCards = [
		{
			filename: 'home.png',
			eyebrow: 'Google · Bay Area, CA',
			title: 'Software engineer working on C++ systems at Google.',
			subtitle: 'Northwestern CS ’26 · Previously AWS & Capital One · Projects, Career & Lab.',
			badge: 'hi@jerryhan.co',
		},
		{
			filename: 'career.png',
			eyebrow: 'Career & Resume',
			title: 'Experience & background',
			subtitle: 'Google · AWS · Capital One · Northwestern University CS ’26 (Systems).',
			badge: 'jerryhan.co/career',
		},
		{
			filename: 'projects.png',
			eyebrow: 'Projects',
			title: 'Things I’ve built.',
			subtitle: 'DKeX (dk.jerryhan.co), Duet for iOS, Tech Salary Tax Calculator, and Multiplayer Catan.',
			badge: 'jerryhan.co/projects',
		},
		{
			filename: 'lab.png',
			eyebrow: 'Lab · Now · Uses',
			title: 'Now, small experiments, and my setup.',
			subtitle: 'Raked sand canvas, EV & Kelly math, and what I’m up to lately.',
			badge: 'jerryhan.co/lab',
		},
	];

	const [projectCards, writingCards] = await Promise.all([
		loadMdxEntries('projects', 'projects'),
		loadMdxEntries('writing', 'writing', { skipDrafts: true }),
	]);

	const allCards = [...staticCards, ...projectCards, ...writingCards];

	for (const card of allCards) {
		const svg = await satori(buildCardTree(card), {
			width: 1200,
			height: 630,
			fonts,
		});
		const resvg = new Resvg(svg, {
			fitTo: { mode: 'width', value: 1200 },
		});
		const png = resvg.render().asPng();
		await fs.writeFile(path.join(OUT_DIR, card.filename), png);
	}

	console.log(`[og] Generated ${allCards.length} Japandi OG cards in public/og/`);

	// Also render matching JH monogram apple-touch-icon.png (180x180) and multi-size favicon.ico (16x16, 32x32)
	const iconSvg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" width="64" height="64">
  <rect x="2" y="2" width="60" height="60" rx="14" fill="#1C1B19" stroke="#383530" stroke-width="1.5"/>
  <path d="M25.25 18 V37.5 A5.75 5.75 0 0 1 13.75 37.5" fill="none" stroke="#F6F4EF" stroke-width="5.5" stroke-linecap="butt"/>
  <path d="M33.5 18 H39 V29.25 H47.5 V18 H53 V46 H47.5 V34.75 H39 V46 H33.5 Z" fill="#F6F4EF" stroke="none"/>
</svg>`;

	const applePng = new Resvg(iconSvg, { fitTo: { mode: 'width', value: 180 } }).render().asPng();
	await fs.writeFile(path.join(ROOT, 'public', 'apple-touch-icon.png'), applePng);

	const icoPng16 = new Resvg(iconSvg, { fitTo: { mode: 'width', value: 16 } }).render().asPng();
	const icoPng32 = new Resvg(iconSvg, { fitTo: { mode: 'width', value: 32 } }).render().asPng();
	const icoHeaderSize = 6 + 16 * 2; // ICONDIR (6) + 2 x ICONDIRENTRY (16) = 38
	const icoHeader = Buffer.alloc(icoHeaderSize);
	// ICONDIR header
	icoHeader.writeUInt16LE(0, 0); // reserved
	icoHeader.writeUInt16LE(1, 2); // type = 1 (ICO)
	icoHeader.writeUInt16LE(2, 4); // count = 2
	// Entry 1: 16x16 PNG
	icoHeader.writeUInt8(16, 6);
	icoHeader.writeUInt8(16, 7);
	icoHeader.writeUInt8(0, 8); // palette
	icoHeader.writeUInt8(0, 9); // reserved
	icoHeader.writeUInt16LE(1, 10); // planes
	icoHeader.writeUInt16LE(32, 12); // bpp
	icoHeader.writeUInt32LE(icoPng16.length, 14);
	icoHeader.writeUInt32LE(icoHeaderSize, 18);
	// Entry 2: 32x32 PNG
	icoHeader.writeUInt8(32, 22);
	icoHeader.writeUInt8(32, 23);
	icoHeader.writeUInt8(0, 24); // palette
	icoHeader.writeUInt8(0, 25); // reserved
	icoHeader.writeUInt16LE(1, 26); // planes
	icoHeader.writeUInt16LE(32, 28); // bpp
	icoHeader.writeUInt32LE(icoPng32.length, 30);
	icoHeader.writeUInt32LE(icoHeaderSize + icoPng16.length, 34);
	await fs.writeFile(
		path.join(ROOT, 'public', 'favicon.ico'),
		Buffer.concat([icoHeader, icoPng16, icoPng32]),
	);
	console.log('[og] Generated public/apple-touch-icon.png and public/favicon.ico (16x16, 32x32)');
}

main().catch((err) => {
	console.error('[og] Failed to generate OG images:', err);
	process.exit(1);
});
