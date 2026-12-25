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

interface Point {
	x: number;
	y: number;
}

interface RakeStroke {
	points: Point[];
}

const DEFAULT_STONES: Stone[] = [
	{ x: 0.32, y: 0.44, r: 22 },
	{ x: 0.68, y: 0.58, r: 16 },
];

const MAX_STROKES = 24;
const MAX_RIPPLES = 8;
const TINE_OFFSETS = [-6, 0, 6];

function computeSmoothNormals(pts: Point[]): Point[] {
	const raw: Point[] = [];
	for (let i = 0; i < pts.length; i++) {
		const prev = pts[Math.max(0, i - 1)];
		const next = pts[Math.min(pts.length - 1, i + 1)];
		const tx = next.x - prev.x;
		const ty = next.y - prev.y;
		const len = Math.hypot(tx, ty);
		if (len < 0.001) {
			raw.push(raw.length > 0 ? raw[raw.length - 1] : { x: 0, y: 1 });
		} else {
			raw.push({ x: -ty / len, y: tx / len });
		}
	}

	if (raw.length < 3) return raw;

	const smoothed: Point[] = [raw[0]];
	for (let i = 1; i < raw.length - 1; i++) {
		const nx = raw[i - 1].x * 0.25 + raw[i].x * 0.5 + raw[i + 1].x * 0.25;
		const ny = raw[i - 1].y * 0.25 + raw[i].y * 0.5 + raw[i + 1].y * 0.25;
		const len = Math.hypot(nx, ny);
		smoothed.push(len < 0.001 ? raw[i] : { x: nx / len, y: ny / len });
	}
	smoothed.push(raw[raw.length - 1]);
	return smoothed;
}

function traceSmoothPath(ctx: CanvasRenderingContext2D, pts: Point[]) {
	if (pts.length < 2) return;
	ctx.beginPath();
	ctx.moveTo(pts[0].x, pts[0].y);
	if (pts.length === 2) {
		ctx.lineTo(pts[1].x, pts[1].y);
		return;
	}
	for (let i = 1; i < pts.length - 1; i++) {
		const midX = (pts[i].x + pts[i + 1].x) * 0.5;
		const midY = (pts[i].y + pts[i + 1].y) * 0.5;
		ctx.quadraticCurveTo(pts[i].x, pts[i].y, midX, midY);
	}
	const last = pts[pts.length - 1];
	ctx.lineTo(last.x, last.y);
}

export default function KaresansuiCanvas() {
	const canvasRef = useRef<HTMLCanvasElement>(null);
	const containerRef = useRef<HTMLDivElement>(null);
	const [pattern, setPattern] = useState<RakePattern>('parallel');
	const [placeMode, setPlaceMode] = useState(false);
	const [stones, setStones] = useState<Stone[]>(DEFAULT_STONES);

	const stonesRef = useRef<Stone[]>(stones);
	const patternRef = useRef<RakePattern>(pattern);
	const placeModeRef = useRef<boolean>(placeMode);
	const scheduleDrawRef = useRef<() => void>(() => {});

	const ripplesRef = useRef<Ripple[]>([]);
	const strokesRef = useRef<RakeStroke[]>([]);
	const activeStrokeRef = useRef<RakeStroke | null>(null);

	const isPointerDownRef = useRef(false);
	const activePointerIdRef = useRef<number | null>(null);
	const draggedStoneIdxRef = useRef<number | null>(null);
	const dragDistanceRef = useRef(0);
	const downPointRef = useRef<Point | null>(null);
	const lastPointRef = useRef<Point | null>(null);
	const lastRipplePointRef = useRef<Point | null>(null);
	const stoneGrabOffsetRef = useRef<Point>({ x: 0, y: 0 });

	useEffect(() => {
		if (draggedStoneIdxRef.current === null) {
			stonesRef.current = stones;
			scheduleDrawRef.current();
		}
	}, [stones]);

	useEffect(() => {
		patternRef.current = pattern;
		scheduleDrawRef.current();
	}, [pattern]);

	useEffect(() => {
		placeModeRef.current = placeMode;
		if (canvasRef.current && placeMode) {
			canvasRef.current.style.cursor = 'crosshair';
		}
		scheduleDrawRef.current();
	}, [placeMode]);

	useEffect(() => {
		const canvas = canvasRef.current;
		const container = containerRef.current;
		if (!canvas || !container) return;

		const ctx = canvas.getContext('2d');
		if (!ctx) return;

		const reducedMotionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
		const darkModeQuery = window.matchMedia('(prefers-color-scheme: dark)');
		let reducedMotion = reducedMotionQuery.matches;
		let width = 640;
		let height = 320;
		let prevWidth = 0;
		let prevHeight = 0;
		let dpr = Math.min(window.devicePixelRatio || 1, 2);
		let rafId = 0;
		let themeRafId = 0;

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

		const draw = (now: number) => {
			ctx.clearRect(0, 0, width, height);

			// Warm sand bed
			ctx.globalAlpha = 1;
			ctx.fillStyle = palette.surface;
			ctx.fillRect(0, 0, width, height);

			const activeRipples = ripplesRef.current.filter((r) => now - r.born < 3200);
			ripplesRef.current = activeRipples;

			const currentStones = stonesRef.current.map((s) => ({
				x: s.x * width,
				y: s.y * height,
				r: s.r,
			}));

			const mode = patternRef.current;

			// Base raked sand lines for parallel and wave modes; still leaves the sand flat
			if (mode !== 'still') {
				const spacing = 11;
				ctx.lineWidth = 1;
				ctx.strokeStyle = palette.line;
				ctx.globalAlpha = 0.52;

				for (let baseY = spacing; baseY < height - spacing * 0.5; baseY += spacing) {
					ctx.beginPath();
					for (let x = 0; x <= width; x += 6) {
						let dy = 0;

						if (mode === 'wave') {
							dy += Math.sin(x * 0.014 + baseY * 0.04) * 4.2;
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
							const radius = age * 105;
							const dist = Math.hypot(x - ripple.x, baseY - ripple.y);
							const delta = dist - radius;
							const envelope = Math.exp(-(delta * delta) / 720) * Math.exp(-age * 1.15);
							dy += Math.sin(delta * 0.16) * 10 * ripple.strength * envelope;
						}

						const y = baseY + dy;
						if (x === 0) ctx.moveTo(x, y);
						else ctx.lineTo(x, y);
					}
					ctx.stroke();
				}
			}

			// Hand-raked 3-tine grooves
			ctx.lineCap = 'round';
			ctx.lineJoin = 'round';
			for (const stroke of strokesRef.current) {
				const pts = stroke.points;
				if (pts.length < 2) continue;

				const normals = computeSmoothNormals(pts);

				// Soft trough pass so user grooves visibly carve through the background pattern
				ctx.strokeStyle = palette.surface;
				ctx.lineWidth = 20;
				ctx.globalAlpha = 0.72;
				traceSmoothPath(ctx, pts);
				ctx.stroke();

				ctx.lineWidth = 1.15;
				for (const offset of TINE_OFFSETS) {
					const tinePts = pts.map((p, i) => ({
						x: p.x + normals[i].x * offset,
						y: p.y + normals[i].y * offset,
					}));
					const highlightPts = tinePts.map((p) => ({
						x: p.x,
						y: p.y + 1,
					}));

					ctx.strokeStyle = palette.canvas;
					ctx.globalAlpha = 0.25;
					traceSmoothPath(ctx, highlightPts);
					ctx.stroke();

					ctx.strokeStyle = palette.line;
					ctx.globalAlpha = 0.72;
					traceSmoothPath(ctx, tinePts);
					ctx.stroke();
				}
			}

			ctx.lineCap = 'butt';
			ctx.lineJoin = 'miter';
			ctx.lineWidth = 1;

			// Draw stones after hand-raked grooves so they rest cleanly on top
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

			// Moss ripple rings
			for (const ripple of activeRipples) {
				const age = (now - ripple.born) / 1000;
				const radius = age * 105;
				const alpha = Math.max(0, (1 - age / 3.2) * 0.42 * ripple.strength);
				ctx.globalAlpha = alpha;
				ctx.strokeStyle = palette.accent;
				ctx.lineWidth = 1.25;
				ctx.beginPath();
				ctx.arc(ripple.x, ripple.y, radius, 0, Math.PI * 2);
				ctx.stroke();
			}

			ctx.globalAlpha = 1;
			ctx.lineWidth = 1;
		};

		const tick = (now: number) => {
			rafId = 0;
			draw(now);
			if (!reducedMotion && ripplesRef.current.length > 0) {
				rafId = window.requestAnimationFrame(tick);
			}
		};

		const kickAnimation = () => {
			if (!rafId) {
				rafId = window.requestAnimationFrame(tick);
			}
		};

		const scheduleDraw = () => {
			if (!reducedMotion && ripplesRef.current.length > 0) {
				kickAnimation();
			} else {
				if (rafId) {
					window.cancelAnimationFrame(rafId);
					rafId = 0;
				}
				draw(performance.now());
			}
		};

		scheduleDrawRef.current = scheduleDraw;

		const resize = () => {
			const rect = container.getBoundingClientRect();
			width = Math.max(280, Math.floor(rect.width));
			height = Math.max(240, Math.min(340, Math.floor(width * 0.44)));
			if (prevWidth > 0 && prevHeight > 0 && (prevWidth !== width || prevHeight !== height)) {
				const sx = width / prevWidth;
				const sy = height / prevHeight;
				for (const stroke of strokesRef.current) {
					for (const pt of stroke.points) {
						pt.x *= sx;
						pt.y *= sy;
					}
				}
				for (const ripple of ripplesRef.current) {
					ripple.x *= sx;
					ripple.y *= sy;
				}
			}
			prevWidth = width;
			prevHeight = height;

			dpr = Math.min(window.devicePixelRatio || 1, 2);
			canvas.width = Math.floor(width * dpr);
			canvas.height = Math.floor(height * dpr);
			canvas.style.width = `${width}px`;
			canvas.style.height = `${height}px`;
			ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
			palette = readPalette();
			draw(performance.now());
		};

		const getCanvasPoint = (event: PointerEvent): Point => {
			const rect = canvas.getBoundingClientRect();
			return {
				x: event.clientX - rect.left,
				y: event.clientY - rect.top,
			};
		};

		const findStoneAt = (x: number, y: number): number => {
			const list = stonesRef.current;
			for (let i = list.length - 1; i >= 0; i--) {
				const stone = list[i];
				if (Math.hypot(x - stone.x * width, y - stone.y * height) <= stone.r + 8) {
					return i;
				}
			}
			return -1;
		};

		const triggerRippleAt = (x: number, y: number, strength: number) => {
			const now = performance.now();
			const born = reducedMotion ? now - 360 : now;
			ripplesRef.current = [...ripplesRef.current.slice(-(MAX_RIPPLES - 1)), { x, y, born, strength }];
			if (reducedMotion) {
				draw(now);
			} else {
				kickAnimation();
			}
		};

		const handlePointerDown = (event: PointerEvent) => {
			if (event.pointerType === 'mouse' && event.button !== 0) return;

			event.preventDefault();
			try {
				canvas.setPointerCapture(event.pointerId);
			} catch {
				// Ignore capture errors on synthetic pointers.
			}
			activePointerIdRef.current = event.pointerId;

			const { x, y } = getCanvasPoint(event);

			if (placeModeRef.current) {
				const nx = Math.min(0.9, Math.max(0.1, x / width));
				const ny = Math.min(0.86, Math.max(0.14, y / height));
				const radius = 15 + Math.round(((nx * 13 + ny * 7) % 1) * 9);
				const newStone: Stone = { x: nx, y: ny, r: radius };
				stonesRef.current = [...stonesRef.current.slice(-3), newStone];
				setStones((prev) => [...prev.slice(-3), newStone]);
				triggerRippleAt(x, y, 0.75);
				return;
			}

			const hitIndex = findStoneAt(x, y);
			if (hitIndex !== -1) {
				const stone = stonesRef.current[hitIndex];
				stoneGrabOffsetRef.current = {
					x: stone.x * width - x,
					y: stone.y * height - y,
				};
				draggedStoneIdxRef.current = hitIndex;
				isPointerDownRef.current = true;
				dragDistanceRef.current = 0;
				downPointRef.current = { x, y };
				lastPointRef.current = { x, y };
				activeStrokeRef.current = null;
				canvas.style.cursor = 'grabbing';
				return;
			}

			isPointerDownRef.current = true;
			draggedStoneIdxRef.current = null;
			dragDistanceRef.current = 0;
			downPointRef.current = { x, y };
			lastPointRef.current = { x, y };
			lastRipplePointRef.current = { x, y };
			activeStrokeRef.current = null;
		};

		const handlePointerMove = (event: PointerEvent) => {
			if (activePointerIdRef.current !== null && event.pointerId !== activePointerIdRef.current) {
				return;
			}

			const { x, y } = getCanvasPoint(event);

			if (!isPointerDownRef.current) {
				if (placeModeRef.current) {
					canvas.style.cursor = 'crosshair';
				} else {
					canvas.style.cursor = findStoneAt(x, y) !== -1 ? 'grab' : 'crosshair';
				}
				return;
			}

			if (draggedStoneIdxRef.current !== null) {
				const idx = draggedStoneIdxRef.current;
				const targetX = x + stoneGrabOffsetRef.current.x;
				const targetY = y + stoneGrabOffsetRef.current.y;
				const nx = Math.min(0.92, Math.max(0.08, targetX / width));
				const ny = Math.min(0.88, Math.max(0.12, targetY / height));
				const next = stonesRef.current.slice();
				next[idx] = { ...next[idx], x: nx, y: ny };
				stonesRef.current = next;
				if (reducedMotion) {
					draw(performance.now());
				} else {
					kickAnimation();
				}
				return;
			}

			if (placeModeRef.current || !lastPointRef.current) return;

			const clampedX = Math.min(width, Math.max(0, x));
			const clampedY = Math.min(height, Math.max(0, y));

			if (!activeStrokeRef.current) {
				const origin = downPointRef.current ?? lastPointRef.current;
				const totalDist = Math.hypot(clampedX - origin.x, clampedY - origin.y);
				if (totalDist <= 5) return;

				dragDistanceRef.current = totalDist;
				const stroke: RakeStroke = { points: [origin, { x: clampedX, y: clampedY }] };
				activeStrokeRef.current = stroke;
				strokesRef.current = [...strokesRef.current.slice(-(MAX_STROKES - 1)), stroke];
				lastPointRef.current = { x: clampedX, y: clampedY };
			} else {
				const d = Math.hypot(clampedX - lastPointRef.current.x, clampedY - lastPointRef.current.y);
				if (d < 4) return;
				dragDistanceRef.current += d;
				activeStrokeRef.current.points.push({ x: clampedX, y: clampedY });
				lastPointRef.current = { x: clampedX, y: clampedY };
			}

			if (!reducedMotion && lastRipplePointRef.current) {
				const rippleDist = Math.hypot(
					clampedX - lastRipplePointRef.current.x,
					clampedY - lastRipplePointRef.current.y,
				);
				if (rippleDist >= 26) {
					lastRipplePointRef.current = { x: clampedX, y: clampedY };
					const now = performance.now();
					ripplesRef.current = [
						...ripplesRef.current.slice(-(MAX_RIPPLES - 1)),
						{ x: clampedX, y: clampedY, born: now, strength: 0.55 },
					];
				}
			}

			if (reducedMotion) {
				draw(performance.now());
			} else {
				kickAnimation();
			}
		};

		const finishPointer = (event: PointerEvent) => {
			if (activePointerIdRef.current !== null && event.pointerId !== activePointerIdRef.current) {
				return;
			}

			const wasDraggingStone = draggedStoneIdxRef.current !== null;
			const wasActive = isPointerDownRef.current || wasDraggingStone;
			const pointerId = activePointerIdRef.current ?? event.pointerId;
			const dragDist = dragDistanceRef.current;

			// Clear state before releasing capture so synchronous lostpointercapture cannot double-fire.
			draggedStoneIdxRef.current = null;
			isPointerDownRef.current = false;
			activePointerIdRef.current = null;
			activeStrokeRef.current = null;
			downPointRef.current = null;
			lastPointRef.current = null;
			lastRipplePointRef.current = null;
			dragDistanceRef.current = 0;

			if (event.type !== 'lostpointercapture') {
				try {
					if (canvas.hasPointerCapture(pointerId)) {
						canvas.releasePointerCapture(pointerId);
					}
				} catch {
					// Ignore capture release errors on synthetic or already-released pointers.
				}
			}

			if (!wasActive) return;

			const { x, y } = getCanvasPoint(event);
			if (wasDraggingStone) {
				setStones([...stonesRef.current]);
				canvas.style.cursor = placeModeRef.current
					? 'crosshair'
					: findStoneAt(x, y) !== -1
						? 'grab'
						: 'crosshair';
				scheduleDraw();
				return;
			}

			if (dragDist <= 5 && !placeModeRef.current && event.type === 'pointerup') {
				triggerRippleAt(x, y, 1);
			}
		};

		const handleThemeRefresh = () => {
			if (themeRafId) window.cancelAnimationFrame(themeRafId);
			themeRafId = window.requestAnimationFrame(() => {
				themeRafId = 0;
				palette = readPalette();
				draw(performance.now());
			});
		};

		const handleReducedMotionChange = (event: MediaQueryListEvent) => {
			reducedMotion = event.matches;
			draw(performance.now());
		};

		const resizeObserver = new ResizeObserver(resize);
		resizeObserver.observe(container);

		const colorSchemeMeta = document.querySelector('meta[name="color-scheme"]');
		const themeObserver = new MutationObserver(handleThemeRefresh);
		if (colorSchemeMeta) {
			themeObserver.observe(colorSchemeMeta, {
				attributes: true,
				attributeFilter: ['content'],
			});
		}

		darkModeQuery.addEventListener('change', handleThemeRefresh);
		reducedMotionQuery.addEventListener('change', handleReducedMotionChange);
		canvas.addEventListener('pointerdown', handlePointerDown);
		canvas.addEventListener('pointermove', handlePointerMove);
		canvas.addEventListener('pointerup', finishPointer);
		canvas.addEventListener('pointercancel', finishPointer);
		canvas.addEventListener('lostpointercapture', finishPointer);
		window.addEventListener('jerryhan:theme-change', handleThemeRefresh);

		resize();

		return () => {
			resizeObserver.disconnect();
			themeObserver.disconnect();
			darkModeQuery.removeEventListener('change', handleThemeRefresh);
			reducedMotionQuery.removeEventListener('change', handleReducedMotionChange);
			canvas.removeEventListener('pointerdown', handlePointerDown);
			canvas.removeEventListener('pointermove', handlePointerMove);
			canvas.removeEventListener('pointerup', finishPointer);
			canvas.removeEventListener('pointercancel', finishPointer);
			canvas.removeEventListener('lostpointercapture', finishPointer);
			window.removeEventListener('jerryhan:theme-change', handleThemeRefresh);
			if (rafId) window.cancelAnimationFrame(rafId);
			if (themeRafId) window.cancelAnimationFrame(themeRafId);
			scheduleDrawRef.current = () => {};
		};
	}, []);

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
							strokesRef.current = [];
							ripplesRef.current = [];
							activeStrokeRef.current = null;
							draggedStoneIdxRef.current = null;
							isPointerDownRef.current = false;
							stonesRef.current = DEFAULT_STONES;
							patternRef.current = 'parallel';
							placeModeRef.current = false;
							setStones(DEFAULT_STONES);
							setPattern('parallel');
							setPlaceMode(false);
							if (canvasRef.current) {
								canvasRef.current.style.cursor = 'crosshair';
							}
							scheduleDrawRef.current();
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
					className="block w-full cursor-crosshair select-none touch-none"
					aria-label="Interactive raked sand garden canvas. Drag to rake sand, drag a stone to move it, or click for ripples."
				/>
			</div>

			<div className="flex flex-wrap items-center justify-between gap-2 border-t border-[var(--border-subtle)] bg-[var(--bg-surface)] px-5 py-3 text-xs text-[var(--ink-muted)]">
				<span>
					{placeMode
						? 'Click anywhere to place a stone (max 4).'
						: 'Drag to rake sand, drag a stone to move it, or click for ripples.'}
				</span>
				<span className="font-mono text-[11px]">{stones.length} stones</span>
			</div>
		</div>
	);
}
