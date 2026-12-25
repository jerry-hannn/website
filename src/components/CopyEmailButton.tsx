import { useState } from 'react';
import { Check, Copy } from 'lucide-react';

interface Props {
	email: string;
	variant?: 'button' | 'inline';
	label?: string;
}

export default function CopyEmailButton({ email, variant = 'inline', label }: Props) {
	const [copied, setCopied] = useState(false);

	async function handleCopy() {
		try {
			await navigator.clipboard.writeText(email);
			setCopied(true);
			window.setTimeout(() => setCopied(false), 2200);
		} catch {
			window.location.href = `mailto:${email}`;
		}
	}

	if (variant === 'button') {
		return (
			<button
				type="button"
				onClick={handleCopy}
				className="inline-flex items-center gap-2 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface-elevated)] px-3.5 py-2 text-sm text-[var(--ink-primary)] hover:border-[var(--border-strong)] hover:bg-[var(--bg-hover)] transition-colors duration-200 cursor-pointer min-h-[40px]"
			>
				{copied ? (
					<Check className="h-3.5 w-3.5 text-[var(--accent)]" aria-hidden="true" />
				) : (
					<Copy className="h-3.5 w-3.5 text-[var(--ink-muted)]" aria-hidden="true" />
				)}
				<span>{copied ? 'Copied address' : (label ?? email)}</span>
				<span className="visually-hidden" role="status" aria-live="polite">
					{copied ? `${email} copied to clipboard` : ''}
				</span>
			</button>
		);
	}

	return (
		<button
			type="button"
			onClick={handleCopy}
			className="inline-flex items-center gap-1.5 text-sm text-[var(--ink-secondary)] hover:text-[var(--ink-primary)] transition-colors duration-200 cursor-pointer py-1"
			aria-label={`Copy email address ${email}`}
		>
			<span className="underline decoration-[var(--border-strong)] underline-offset-4 hover:decoration-[var(--accent)]">
				{copied ? 'Copied' : (label ?? email)}
			</span>
			{copied ? (
				<Check className="h-3.5 w-3.5 text-[var(--accent)]" aria-hidden="true" />
			) : (
				<Copy className="h-3 w-3 text-[var(--ink-muted)]" aria-hidden="true" />
			)}
			<span className="visually-hidden" role="status" aria-live="polite">
				{copied ? `${email} copied to clipboard` : ''}
			</span>
		</button>
	);
}
