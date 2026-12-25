import { useId, useMemo, useState } from 'react';

type KellyPreset = {
	title: string;
	sub: string;
	multiplier: number;
};

const KELLY_PRESETS: KellyPreset[] = [
	{ title: 'Quarter', sub: '0.25×', multiplier: 0.25 },
	{ title: 'Half', sub: '0.50×', multiplier: 0.5 },
	{ title: 'Full', sub: '1.00×', multiplier: 1.0 },
];

export default function EventContractKellyTool() {
	const idPrefix = useId();
	const [modelProbPct, setModelProbPct] = useState(58);
	const [marketCents, setMarketCents] = useState(50);
	const [feeCents, setFeeCents] = useState(1);
	const [bankroll, setBankroll] = useState(1000);
	const [kellyMult, setKellyMult] = useState(0.5);

	const calc = useMemo(() => {
		const p = Math.min(0.99, Math.max(0.01, modelProbPct / 100));
		const effectiveCost = Math.min(0.99, Math.max(0.01, (marketCents + feeCents) / 100));
		const impliedProb = effectiveCost;
		const netOdds = (1 - effectiveCost) / effectiveCost; // net profit per $1 risked

		const edge = p - impliedProb;
		const evPerDollar = p * netOdds - (1 - p); // exact ROI per $1 staked
		const fullKelly = edge > 0 ? Math.max(0, (p - effectiveCost) / (1 - effectiveCost)) : 0;
		const sizedFraction = fullKelly * kellyMult;
		const recommendedStake = Math.max(0, bankroll * sizedFraction);
		const contracts = Math.floor(recommendedStake / effectiveCost);
		const expectedProfit = recommendedStake * evPerDollar;

		// Build expected log-growth curve g(f) = p*ln(1 + f*b) + (1-p)*ln(1 - f)
		const maxF = fullKelly > 0 ? Math.min(0.9, Math.max(0.2, fullKelly * 2.35)) : 0.3;
		const steps = 48;
		const points: { f: number; g: number }[] = [];
		let peakG = 0;
		let minG = 0;

		for (let i = 0; i <= steps; i++) {
			const f = (i / steps) * maxF;
			const winTerm = 1 + f * netOdds;
			const lossTerm = Math.max(0.0001, 1 - f);
			const g = p * Math.log(winTerm) + (1 - p) * Math.log(lossTerm);
			points.push({ f, g });
			if (g > peakG) peakG = g;
			if (g < minG) minG = g;
		}

		const halfKellyG =
			fullKelly > 0
				? p * Math.log(1 + fullKelly * 0.5 * netOdds) +
					(1 - p) * Math.log(Math.max(0.0001, 1 - fullKelly * 0.5))
				: 0;
		const selectedG =
			sizedFraction > 0
				? p * Math.log(1 + sizedFraction * netOdds) +
					(1 - p) * Math.log(Math.max(0.0001, 1 - sizedFraction))
				: 0;

		return {
			p,
			effectiveCost,
			edge,
			evPerDollar,
			fullKelly,
			sizedFraction,
			recommendedStake,
			contracts,
			expectedProfit,
			points,
			maxF,
			peakG,
			minG,
			halfKellyG,
			selectedG,
		};
	}, [modelProbPct, marketCents, feeCents, bankroll, kellyMult]);

	// Map log-growth points to SVG coordinates
	const chart = useMemo(() => {
		const w = 520;
		const h = 156;
		const padL = 36;
		const padR = 16;
		const padT = 16;
		const padB = 26;
		const innerW = w - padL - padR;
		const innerH = h - padT - padB;

		const yMax = Math.max(0.004, calc.peakG * 1.22);
		const yMin = Math.min(-0.004, calc.minG * 1.05);
		const ySpan = yMax - yMin || 0.01;

		const xOf = (f: number) => padL + (f / calc.maxF) * innerW;
		const yOf = (g: number) => padT + ((yMax - g) / ySpan) * innerH;

		const pathD = calc.points
			.map((pt, idx) => `${idx === 0 ? 'M' : 'L'} ${xOf(pt.f).toFixed(1)} ${yOf(pt.g).toFixed(1)}`)
			.join(' ');

		const zeroY = yOf(0);
		const fullX = xOf(calc.fullKelly);
		const fullY = yOf(calc.peakG);
		const selX = xOf(calc.sizedFraction);
		const selY = yOf(calc.selectedG);

		return { w, h, padL, padR, padT, padB, pathD, zeroY, fullX, fullY, selX, selY };
	}, [calc]);

	const positiveEdge = calc.edge > 0.0001;

	return (
		<div id="kelly-lab" className="surface-card overflow-hidden scroll-mt-24">
			<div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--border-subtle)] px-5 py-4">
				<div>
					<p className="eyebrow">02 · Pricing Math</p>
					<h3 className="font-serif text-xl text-[var(--ink-primary)] mt-0.5">
						Event-Contract EV &amp; Kelly Sizing
					</h3>
				</div>
				<a
					href="/projects/dk-predictions-model"
					className="font-mono text-xs text-[var(--accent)] hover:text-[var(--accent-hover)] underline underline-offset-4 decoration-[var(--accent-border)]"
				>
					From DKeX →
				</a>
			</div>

			<div className="grid gap-8 p-5 sm:p-6 lg:grid-cols-12">
				{/* Controls */}
				<div className="space-y-5 lg:col-span-5">
					<div className="space-y-2">
						<div className="flex items-center justify-between text-sm">
							<label htmlFor={`${idPrefix}-prob`} className="text-[var(--ink-secondary)]">
								Model win probability
							</label>
							<span className="font-mono text-sm font-medium text-[var(--ink-primary)] tabular-nums">
								{modelProbPct}%
							</span>
						</div>
						<input
							id={`${idPrefix}-prob`}
							type="range"
							min={5}
							max={95}
							step={1}
							value={modelProbPct}
							onChange={(e) => setModelProbPct(Number(e.target.value))}
							className="w-full cursor-pointer accent-[var(--accent)]"
						/>
					</div>

					<div className="space-y-2">
						<div className="flex items-center justify-between text-sm">
							<label htmlFor={`${idPrefix}-price`} className="text-[var(--ink-secondary)]">
								Market contract price
							</label>
							<span className="font-mono text-sm font-medium text-[var(--ink-primary)] tabular-nums">
								{marketCents}¢
							</span>
						</div>
						<input
							id={`${idPrefix}-price`}
							type="range"
							min={5}
							max={95}
							step={1}
							value={marketCents}
							onChange={(e) => setMarketCents(Number(e.target.value))}
							className="w-full cursor-pointer accent-[var(--accent)]"
						/>
					</div>

					<div className="grid grid-cols-2 gap-4">
						<div className="space-y-1.5">
							<label htmlFor={`${idPrefix}-fee`} className="block text-xs text-[var(--ink-secondary)]">
								Fee / slippage (¢)
							</label>
							<input
								id={`${idPrefix}-fee`}
								type="number"
								min={0}
								max={10}
								step={0.5}
								value={feeCents}
								onChange={(e) => setFeeCents(Math.max(0, Math.min(10, Number(e.target.value) || 0)))}
								className="w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3 py-2 font-mono text-sm text-[var(--ink-primary)] tabular-nums focus:border-[var(--accent)] focus:outline-none"
							/>
						</div>

						<div className="space-y-1.5">
							<label htmlFor={`${idPrefix}-bankroll`} className="block text-xs text-[var(--ink-secondary)]">
								Bankroll ($)
							</label>
							<input
								id={`${idPrefix}-bankroll`}
								type="number"
								min={50}
								max={1000000}
								step={100}
								value={bankroll}
								onChange={(e) => setBankroll(Math.max(0, Number(e.target.value) || 0))}
								className="w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3 py-2 font-mono text-sm text-[var(--ink-primary)] tabular-nums focus:border-[var(--accent)] focus:outline-none"
							/>
						</div>
					</div>

					<div className="space-y-2">
						<span className="block text-xs text-[var(--ink-secondary)]">Sizing discipline</span>
						<div className="grid grid-cols-3 gap-2">
							{KELLY_PRESETS.map((preset) => {
								const active = kellyMult === preset.multiplier;
								return (
									<button
										key={preset.multiplier}
										type="button"
										onClick={() => setKellyMult(preset.multiplier)}
										aria-pressed={active}
										className={`flex flex-col items-center justify-center rounded-lg px-2 py-2 transition-colors cursor-pointer min-h-[48px] ${
											active
												? 'bg-[var(--ink-primary)] text-[var(--bg-canvas)]'
												: 'border border-[var(--border-subtle)] bg-[var(--bg-canvas)] text-[var(--ink-secondary)] hover:border-[var(--border-strong)]'
										}`}
									>
										<span className="text-xs font-medium leading-tight">{preset.title}</span>
										<span
											className={`font-mono text-[10.5px] mt-0.5 tabular-nums ${
												active ? 'opacity-80' : 'text-[var(--ink-muted)]'
											}`}
										>
											{preset.sub}
										</span>
									</button>
								);
							})}
						</div>
					</div>
				</div>

				{/* Output Readouts & Growth Curve */}
				<div className="space-y-5 lg:col-span-7">
					<div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
						<div className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3 py-3">
							<p className="eyebrow text-[10px] whitespace-nowrap">Net Edge</p>
							<p
								className={`mt-1 font-mono text-lg font-medium tabular-nums ${
									positiveEdge ? 'text-[var(--accent)]' : 'text-[var(--cedar)]'
								}`}
							>
								{calc.edge >= 0 ? '+' : ''}
								{(calc.edge * 100).toFixed(1)}%
							</p>
						</div>

						<div className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3 py-3">
							<p className="eyebrow text-[10px] whitespace-nowrap">EV / $1</p>
							<p
								className={`mt-1 font-mono text-lg font-medium tabular-nums ${
									calc.evPerDollar > 0 ? 'text-[var(--accent)]' : 'text-[var(--cedar)]'
								}`}
							>
								{calc.evPerDollar >= 0 ? '+' : ''}
								{(calc.evPerDollar * 100).toFixed(1)}%
							</p>
						</div>

						<div className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3 py-3">
							<p className="eyebrow text-[10px] whitespace-nowrap">Kelly %</p>
							<p className="mt-1 font-mono text-lg font-medium text-[var(--ink-primary)] tabular-nums">
								{(calc.sizedFraction * 100).toFixed(1)}%
							</p>
						</div>

						<div className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3 py-3">
							<p className="eyebrow text-[10px] whitespace-nowrap">Stake</p>
							<p className="mt-1 font-mono text-lg font-medium text-[var(--ink-primary)] tabular-nums">
								${calc.recommendedStake.toFixed(0)}
							</p>
						</div>
					</div>

					{/* Log-Wealth Growth Curve */}
					<div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-4 space-y-2">
						<div className="flex flex-wrap items-center justify-between gap-2 text-xs">
							<span className="font-mono text-[11px] uppercase tracking-[0.06em] text-[var(--ink-muted)]">
								Expected Log-Growth Rate g(f)
							</span>
							<span className="font-mono text-[11px] text-[var(--ink-secondary)] tabular-nums">
								{positiveEdge
									? `${calc.contracts} contracts @ ${(calc.effectiveCost * 100).toFixed(1)}¢ · E[Profit] +$${calc.expectedProfit.toFixed(2)}`
									: 'No positive edge — Kelly recommends $0 (pass)'}
							</span>
						</div>

						<svg
							viewBox={`0 0 ${chart.w} ${chart.h}`}
							className="w-full h-auto"
							role="img"
							aria-label={`Expected log-wealth growth curve. Net edge is ${(calc.edge * 100).toFixed(1)} percent; recommended stake is ${(calc.sizedFraction * 100).toFixed(1)} percent of bankroll.`}
						>
							{/* Zero-growth baseline */}
							<line
								x1={chart.padL}
								y1={chart.zeroY}
								x2={chart.w - chart.padR}
								y2={chart.zeroY}
								stroke="var(--border-strong)"
								strokeWidth="1"
								strokeDasharray="3 3"
							/>
							<text
								x={chart.padL - 6}
								y={chart.zeroY + 3}
								textAnchor="end"
								fill="var(--ink-muted)"
								fontFamily="var(--font-mono)"
								fontSize="9"
							>
								0
							</text>

							{/* Curve */}
							<path
								d={chart.pathD}
								fill="none"
								stroke={positiveEdge ? 'var(--accent)' : 'var(--cedar)'}
								strokeWidth="2.2"
								strokeLinecap="round"
							/>

							{/* Full Kelly peak marker */}
							{positiveEdge && (
								<>
									<line
										x1={chart.fullX}
										y1={chart.fullY}
										x2={chart.fullX}
										y2={chart.zeroY}
										stroke="var(--border-strong)"
										strokeWidth="1"
										strokeDasharray="2 3"
									/>
									<circle
										cx={chart.fullX}
										cy={chart.fullY}
										r="3.5"
										fill="var(--bg-canvas)"
										stroke="var(--ink-muted)"
										strokeWidth="1.6"
									/>
									<text
										x={chart.fullX}
										y={Math.max(11, chart.fullY - 7)}
										textAnchor="middle"
										fill="var(--ink-muted)"
										fontFamily="var(--font-mono)"
										fontSize="9"
									>
										f* {(calc.fullKelly * 100).toFixed(1)}%
									</text>

									{/* Active discipline dot */}
									<circle
										className="kelly-active-dot"
										cx={chart.selX}
										cy={chart.selY}
										r="4.5"
										fill="var(--accent)"
										stroke="var(--bg-canvas)"
										strokeWidth="1.8"
									/>
								</>
							)}

							{/* Axis captions */}
							<text
								x={chart.padL}
								y={chart.h - 6}
								fill="var(--ink-muted)"
								fontFamily="var(--font-mono)"
								fontSize="9"
							>
								0% stake
							</text>
							<text
								x={chart.w - chart.padR}
								y={chart.h - 6}
								textAnchor="end"
								fill="var(--ink-muted)"
								fontFamily="var(--font-mono)"
								fontSize="9"
							>
								{(calc.maxF * 100).toFixed(0)}% stake (over-betting decay →)
							</text>
						</svg>
					</div>
				</div>
			</div>

			<div className="border-t border-[var(--border-subtle)] bg-[var(--bg-surface)] px-5 py-3">
				<details className="disclosure-inline">
					<summary className="disclosure-summary text-xs text-[var(--ink-muted)]">
						<span className="disclosure-label">Show formula &amp; notes</span>
					</summary>
					<div className="disclosure-body text-xs leading-relaxed text-[var(--ink-muted)] space-y-1.5">
						<p>
							For a binary contract at effective cost <code className="font-mono">c</code> with model win
							probability <code className="font-mono">p</code>, expected value is{' '}
							<code className="font-mono">(p − c) / c</code> per dollar risked and full Kelly stakes{' '}
							<code className="font-mono">f* = (p − c) / (1 − c)</code> of bankroll when{' '}
							<code className="font-mono">p &gt; c</code>.
						</p>
						<p>
							Half-Kelly captures ~75% of max log-growth with much lower variance when probability
							estimates are noisy. Runs entirely in the browser.
						</p>
					</div>
				</details>
			</div>
		</div>
	);
}
