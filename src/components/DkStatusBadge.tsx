import { useEffect, useState } from 'react';
import { ArrowUpRight } from 'lucide-react';

export interface DkStatusData {
	online: boolean;
	status: 'ok' | 'degraded' | 'offline';
	version: string | null;
	latencyMs: number | null;
	checkedAt: string;
	url: string;
}

interface Props {
	variant?: 'card' | 'inline' | 'dot';
	showLink?: boolean;
}

let cachedStatus: DkStatusData | null = null;
let cachedAt = 0;
const CLIENT_CACHE_MS = 45_000;

async function fetchDkStatus(): Promise<DkStatusData | null> {
	const now = Date.now();
	if (cachedStatus && now - cachedAt < CLIENT_CACHE_MS) {
		return cachedStatus;
	}
	try {
		const res = await fetch('/api/dk-status', {
			headers: { Accept: 'application/json' },
		});
		if (!res.ok) return null;
		const data = (await res.json()) as DkStatusData;
		cachedStatus = data;
		cachedAt = Date.now();
		return data;
	} catch {
		return null;
	}
}

export default function DkStatusBadge({ variant = 'inline', showLink = true }: Props) {
	const [status, setStatus] = useState<DkStatusData | null>(() => cachedStatus);
	const [loading, setLoading] = useState<boolean>(() => cachedStatus === null);

	useEffect(() => {
		let active = true;
		fetchDkStatus().then((data) => {
			if (!active) return;
			if (data) setStatus(data);
			setLoading(false);
		});
		return () => {
			active = false;
		};
	}, []);

	const isOnline = status?.online === true;
	const stateText = loading
		? 'Checking'
		: isOnline
			? 'Online'
			: status?.status === 'degraded'
				? 'Degraded'
				: 'Standby';

	const dotColor = loading
		? 'var(--ink-muted)'
		: isOnline
			? 'var(--accent)'
			: 'var(--cedar)';

	if (variant === 'dot') {
		return (
			<a
				href="https://dk.jerryhan.co"
				target="_blank"
				rel="noopener noreferrer"
				className="inline-flex items-center gap-2 text-xs font-mono text-[var(--ink-muted)] hover:text-[var(--ink-primary)] transition-colors duration-200"
				aria-label={`dk.jerryhan.co status: ${stateText}`}
			>
				<span
					aria-hidden="true"
					className="inline-block h-2 w-2 rounded-full shrink-0"
					style={{
						backgroundColor: dotColor,
						boxShadow: isOnline ? '0 0 0 3px var(--accent-soft)' : 'none',
					}}
				/>
				<span>
					dk.jerryhan.co · {stateText}
					{isOnline && status?.version ? ` v${status.version}` : ''}
				</span>
			</a>
		);
	}

	if (variant === 'card') {
		return (
			<div
				className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-5 py-4"
				aria-live="polite"
			>
				<div className="flex items-center gap-3.5 min-w-0">
					<span
						aria-hidden="true"
						className="inline-block h-2.5 w-2.5 rounded-full shrink-0"
						style={{
							backgroundColor: dotColor,
							boxShadow: isOnline ? '0 0 0 4px var(--accent-soft)' : 'none',
						}}
					/>
					<div className="min-w-0">
						<div className="flex flex-wrap items-center gap-x-2.5 gap-y-0.5 text-sm font-medium text-[var(--ink-primary)]">
							<span>dk.jerryhan.co</span>
							<span className="font-mono text-xs font-normal text-[var(--ink-muted)]">
								{stateText}
								{isOnline && status?.version ? ` · v${status.version}` : ''}
								{isOnline && status?.latencyMs ? ` · ${status.latencyMs}ms` : ''}
							</span>
						</div>
						<p className="text-xs text-[var(--ink-muted)] mt-0.5">
							Oracle Free Tier VM via Cloudflare Tunnel · Passcode-gated API · Public{' '}
							<code className="font-mono">/healthz</code> probe
						</p>
					</div>
				</div>

				{showLink && (
					<a
						href="https://dk.jerryhan.co"
						target="_blank"
						rel="noopener noreferrer"
						className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--border-strong)] bg-[var(--bg-surface-elevated)] px-3.5 py-2 text-xs font-medium text-[var(--ink-primary)] hover:border-[var(--accent)] hover:text-[var(--accent)] transition-colors duration-200 min-h-[36px]"
					>
						<span>Open DKeX</span>
						<ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
					</a>
				)}
			</div>
		);
	}

	// Default: quiet inline status row
	return (
		<div className="inline-flex flex-wrap items-center gap-2 font-mono text-xs text-[var(--ink-muted)]">
			<span
				aria-hidden="true"
				className="inline-block h-2 w-2 rounded-full shrink-0"
				style={{
					backgroundColor: dotColor,
					boxShadow: isOnline ? '0 0 0 3px var(--accent-soft)' : 'none',
				}}
			/>
			<span className="text-[var(--ink-secondary)]">{stateText}</span>
			{isOnline && status?.version && <span>· v{status.version}</span>}
			{isOnline && status?.latencyMs && <span>· {status.latencyMs}ms</span>}
			{showLink && (
				<a
					href="https://dk.jerryhan.co"
					target="_blank"
					rel="noopener noreferrer"
					className="inline-flex items-center gap-0.5 text-[var(--accent)] hover:text-[var(--accent-hover)] underline underline-offset-4 decoration-[var(--accent-border)] ml-1"
				>
					<span>dk.jerryhan.co</span>
					<ArrowUpRight className="h-3 w-3" aria-hidden="true" />
				</a>
			)}
		</div>
	);
}
