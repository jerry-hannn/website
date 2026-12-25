import { useEffect, useRef, useState } from 'react';
import { RotateCcw } from 'lucide-react';

type RakePattern = 'parallel' | 'wave' | 'still';

interface Stone {
	x: number; // normalized 0..1
	y: number; // normalized 0..1
	r: number; // px
}

interface Ripple {
	x: number;
	y: number;
	born: number;
	strength: number;
}

const DEFAULT_STONES: Stone[] = [
	{ x: 0.32, y: 0.44, r: 22 },
	{ x: 0.68, y: 0.58, r: 16 },
];

export default function KaresansuiCanvas() {
	const canvasRef = useRef<HTMLCanvasElement>(null);
	const containerRef = useRef<HTMLDivElement>(null);
	const [pattern, setPattern] = useState<RakePattern>('parallel');
	const [placeMode, setPlaceMode] = useState(false);
	const [stones, setStones] = useState<Stone[]>(DEFAULT_STONES);

	const stonesRef = useRef<Stone[]>(stones);
	const patternRef = useRef<RakePattern>(pattern);
	const ripplesRef = useRef<Ripple[]>([]);
	const lastMoveRef = useRef<number>(0);

	useEffect(() => {
		stonesRef.current = stones;
	}, [stones]);

	useEffect(() => {
		patternRef.current = pattern;
	}, [pattern]);

	useEffect(() => {
		const canvas = canvasRef.current;
		const container = containerRef.current;
		if (!canvas || !container) return;

		const ctx = canvas.getContext('2d');
		if (!ctx) return;

		const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
		let width = 640;
		let height = 320;
		let dpr = Math.min(window.devicePixelRatio || 1, 2);
		let rafId = 0;

		const readPalette = () => {
			const styles = getComputedStyle(document.documentElement);
			return {
				surface: styles.getPropertyValue('--bg-surface').trim() || '#efece5',
				canvas: styles.getPropertyValue('--bg-canvas').trim() || '#f6f4ef',
				line: styles.getPropertyValue('--border-strong').trim() || '#bfb8aa',
				subtle: styles.getPropertyValue('--border-subtle').trim() || '#dfd9ce',
				ink: styles.getPropertyValue('--ink-primary').trim() || '#1c1b19',
				muted: styles.getPropertyValue('--ink-muted').trim() || '#635e56',
				accent: styles.getPropertyValue('--accent').trim() || '#3b6051',
			};
		};

		let palette = readPalette();

		const resize = () => {
			const rect = container.getBoundingClientRect();
			width = Math.max(280, Math.floor(rect.width));
			height = Math.max(240, Math.min(340, Math.floor(width * 0.44)));
			dpr = Math.min(window.devicePixelRatio || 1, 2);
			canvas.width = Math.floor(width * dpr);
			canvas.height = Math.floor(height * dpr);
			canvas.style.width = `${width}px`;
			canvas.style.height = `${height}px`;
			ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
			palette = readPalette();
			draw(performance.now());
		};

		const draw = (now: number) => {
			ctx.clearRect(0, 0, width, height);

			// Warm sand bed
			ctx.fillStyle = palette.surface;
			ctx.fillRect(0, 0, width, height);

			const activeRipples = ripplesRef.current.filter((r) => now - r.born < 3200);
			ripplesRef.current = activeRipples;

			const currentStones = stonesRef.current.map((s) => ({
				x: s.x * width,
				y: s.y * height,
				r: s.r,
			}));

			const spacing = 11;
			const mode = patternRef.current;

			// Draw raked sand lines displaced gently by stones & ripples
			ctx.lineWidth = 1;
			ctx.strokeStyle = palette.line;
			ctx.globalAlpha = 0.52;

			for (let baseY = spacing; baseY < height - spacing * 0.5; baseY += spacing) {
				ctx.beginPath();
				for (let x = 0; x <= width; x += 6) {
					let dy = 0;

					if (mode === 'wave') {
						dy += Math.sin(x * 0.014 + baseY * 0.04) * 3.8;
					}

					// Deflect sand grooves smoothly around each river stone
					for (const stone of currentStones) {
						const dx = x - stone.x;
						const sy = baseY - stone.y;
						const dist = Math.hypot(dx, sy);
						const influence = stone.r * 3.4;
						if (dist < influence && dist > 0.001) {
							const falloff = Math.cos(((dist / influence) * Math.PI) / 2);
							const push = falloff * falloff * (stone.r * 0.72);
							dy += (sy >= 0 ? 1 : -1) * push;
						}
					}

					// Add damped interactive ripples
					for (const ripple of activeRipples) {
						const age = (now - ripple.born) / 1000;
						const radius = age * 95;
						const dist = Math.hypot(x - ripple.x, baseY - ripple.y);
						const delta = dist - radius;
						const envelope = Math.exp(-(delta * delta) / 720) * Math.exp(-age * 1.15);
						dy += Math.sin(delta * 0.16) * 6.5 * ripple.strength * envelope;
					}

					const y = baseY + dy;
					if (x === 0) ctx.moveTo(x, y);
					else ctx.lineTo(x, y);
				}
				ctx.stroke();
			}

			// Draw subtle concentric rings around each stone (classic karesansui raking)
			for (const stone of currentStones) {
				ctx.strokeStyle = palette.line;
				for (let ring = 1; ring <= 2; ring++) {
					ctx.globalAlpha = 0.36 / ring;
					ctx.beginPath();
					ctx.ellipse(
						stone.x,
						stone.y,
						stone.r + ring * 10,
						stone.r * 0.78 + ring * 8,
						0,
						0,
						Math.PI * 2,
					);
					ctx.stroke();
				}

				// Soft river stone body
				ctx.globalAlpha = 1;
				const grad = ctx.createRadialGradient(
					stone.x - stone.r * 0.3,
					stone.y - stone.r * 0.28,
					stone.r * 0.15,
					stone.x,
					stone.y,
					stone.r * 1.1,
				);
				grad.addColorStop(0, palette.muted);
				grad.addColorStop(1, palette.ink);

				ctx.fillStyle = grad;
				ctx.beginPath();
				ctx.ellipse(stone.x, stone.y, stone.r, stone.r * 0.76, -0.18, 0, Math.PI * 2);
				ctx.fill();
			}

			// Subtle moss ripple rings
			for (const ripple of activeRipples) {
				const age = (now - ripple.born) / 1000;
				const radius = age * 95;
				const alpha = Math.max(0, (1 - age / 3.2) * 0.32 * ripple.strength);
				ctx.globalAlpha = alpha;
				ctx.strokeStyle = palette.accent;
				ctx.lineWidth = 1.2;
				ctx.beginPath();
				ctx.arc(ripple.x, ripple.y, radius, 0, Math.PI * 2);
				ctx.stroke();
			}

			ctx.globalAlpha = 1;
		};

		const tick = (now: number) => {
			draw(now);
			if (!reducedMotion && ripplesRef.current.length > 0) {
				rafId = window.requestAnimationFrame(tick);
			} else {
				rafId = 0;
			}
		};

		const kickAnimation = () => {
			if (!rafId) {
				rafId = window.requestAnimationFrame(tick);
			}
		};

		const triggerRipple = (clientX: number, clientY: number, strength: number) => {
			const rect = canvas.getBoundingClientRect();
			const x = clientX - rect.left;
			const y = clientY - rect.top;
			ripplesRef.current = [...ripplesRef.current.slice(-7), { x, y, born: performance.now(), strength }];
			if (reducedMotion) {
				draw(performance.now());
			} else {
				kickAnimation();
			}
		};

		const handlePointerDown = (event: PointerEvent) => {
			const rect = canvas.getBoundingClientRect();
			const x = event.clientX - rect.left;
			const y = event.clientY - rect.top;

			if (placeMode) {
				const nx = Math.min(0.88, Math.max(0.12, x / width));
				const ny = Math.min(0.82, Math.max(0.18, y / height));
				const radius = 15 + Math.round(((nx * 13 + ny * 7) % 1) * 9);
				setStones((prev) => [...prev.slice(-3), { x: nx, y: ny, r: radius }]);
				triggerRipple(event.clientX, event.clientY, 0.75);
				return;
			}

			triggerRipple(event.clientX, event.clientY, 1);
		};

		const handlePointerMove = (event: PointerEvent) => {
			if (reducedMotion || placeMode) return;
			const now = performance.now();
			if (event.buttons === 1 && now - lastMoveRef.current > 110) {
				lastMoveRef.current = now;
				triggerRipple(event.clientX, event.clientY, 0.55);
			}
		};

		const handleThemeRefresh = () => {
			window.requestAnimationFrame(() => {
				palette = readPalette();
				draw(performance.now());
			});
		};

		const observer = new ResizeObserver(resize);
		observer.observe(container);
		canvas.addEventListener('pointerdown', handlePointerDown);
		canvas.addEventListener('pointermove', handlePointerMove);
		window.addEventListener('jerryhan:theme-change', handleThemeRefresh);

		resize();

		return () => {
			observer.disconnect();
			canvas.removeEventListener('pointerdown', handlePointerDown);
			canvas.removeEventListener('pointermove', handlePointerMove);
			window.removeEventListener('jerryhan:theme-change', handleThemeRefresh);
			if (rafId) window.cancelAnimationFrame(rafId);
		};
	}, [placeMode, stones, pattern]);

	return (
		<div className="surface-card overflow-hidden">
			<div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--border-subtle)] px-5 py-4">
				<div>
					<p className="eyebrow">01 · Canvas</p>
					<h3 className="font-serif text-xl text-[var(--ink-primary)] mt-0.5">
						Karesansui — Raked Sand &amp; Ripples
					</h3>
				</div>

				<div className="flex flex-wrap items-center gap-1.5">
					{(['parallel', 'wave', 'still'] as const).map((mode) => (
						<button
							key={mode}
							type="button"
							onClick={() => setPattern(mode)}
							aria-pressed={pattern === mode}
							className={`rounded-md px-2.5 py-1.5 font-mono text-xs capitalize transition-colors cursor-pointer min-h-[34px] ${
								pattern === mode
									? 'bg-[var(--ink-primary)] text-[var(--bg-canvas)]'
									: 'border border-[var(--border-subtle)] text-[var(--ink-secondary)] hover:border-[var(--border-strong)]'
							}`}
						>
							{mode}
						</button>
					))}

					<button
						type="button"
						onClick={() => setPlaceMode((prev) => !prev)}
						aria-pressed={placeMode}
						className={`rounded-md px-2.5 py-1.5 font-mono text-xs transition-colors cursor-pointer min-h-[34px] ${
							placeMode
								? 'bg-[var(--accent)] text-[var(--bg-canvas)]'
								: 'border border-[var(--border-subtle)] text-[var(--ink-secondary)] hover:border-[var(--border-strong)]'
						}`}
					>
						{placeMode ? 'Placing stone' : 'Place stone'}
					</button>

					<button
						type="button"
						onClick={() => {
							setStones(DEFAULT_STONES);
							setPattern('parallel');
							setPlaceMode(false);
						}}
						aria-label="Reset sand garden"
						className="inline-flex h-[34px] w-[34px] items-center justify-center rounded-md border border-[var(--border-subtle)] text-[var(--ink-muted)] hover:border-[var(--border-strong)] hover:text-[var(--ink-primary)] transition-colors cursor-pointer"
					>
						<RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
					</button>
				</div>
			</div>

			<div ref={containerRef} className="w-full">
				<canvas
					ref={canvasRef}
					className="block w-full cursor-crosshair touch-none"
					aria-label="Interactive raked sand garden canvas. Click or drag to send calm ripples across the grooves."
				/>
			</div>

			<div className="flex flex-wrap items-center justify-between gap-2 border-t border-[var(--border-subtle)] bg-[var(--bg-surface)] px-5 py-3 text-xs text-[var(--ink-muted)]">
				<span>
					{placeMode
						? 'Click anywhere on the sand bed to place a river stone (max 4).'
						: 'Click or drag across the grooves to send a damped ripple around the stones.'}
				</span>
				<span className="font-mono text-[11px]">{stones.length} stones</span>
			</div>
		</div>
	);
}
