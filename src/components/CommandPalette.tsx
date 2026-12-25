import { useEffect, useMemo, useRef, useState } from 'react';
import {
	ArrowUpRight,
	Briefcase,
	Check,
	Compass,
	Copy,
	FlaskConical,
	FolderKanban,
	Home,
	Laptop,
	Moon,
	NotebookPen,
	Search,
	Sun,
	X,
} from 'lucide-react';
import { setColorScheme, type ColorSchemePreference } from '../lib/theme';

interface CommandItem {
	id: string;
	group: 'Navigate' | 'Projects' | 'Actions' | 'Appearance';
	label: string;
	hint?: string;
	keywords?: string;
	href?: string;
	external?: boolean;
	action?: 'copy-email' | 'theme-light' | 'theme-dark' | 'theme-system';
	icon: string;
}

interface Props {
	email: string;
	githubUrl: string;
	linkedinUrl: string;
	dkexUrl: string;
	hasWriting: boolean;
	projects: { slug: string; title: string; shortTitle: string; category: string }[];
}

let cachedCanTransitionDisplay: boolean | undefined;

function canTransitionDisplay(): boolean {
	if (cachedCanTransitionDisplay !== undefined) return cachedCanTransitionDisplay;
	if (
		typeof window === 'undefined' ||
		!window.CSS?.supports?.('transition-behavior', 'allow-discrete') ||
		!document.body
	) {
		return false;
	}
	const probe = document.createElement('div');
	probe.style.cssText = 'transition: display 1s allow-discrete !important; display: block;';
	document.body.appendChild(probe);
	void getComputedStyle(probe).display;
	probe.style.display = 'none';
	cachedCanTransitionDisplay = getComputedStyle(probe).display === 'block';
	probe.remove();
	return cachedCanTransitionDisplay;
}

function supportsTopLayerExit(): boolean {
	return Boolean(window.CSS?.supports?.('overlay', 'auto') && canTransitionDisplay());
}

async function closeTopLayer(dialog: HTMLDialogElement): Promise<void> {
	if (!dialog.open) return;
	if (!supportsTopLayerExit()) {
		dialog.setAttribute('data-closing', '');
		const animations = dialog.getAnimations({ subtree: true });
		if (animations.length > 0) {
			await Promise.race([
				Promise.allSettled(animations.map((a) => a.finished)),
				new Promise((resolve) => window.setTimeout(resolve, 400)),
			]);
		}
		if (!dialog.hasAttribute('data-closing')) return;
		dialog.removeAttribute('data-closing');
	}
	dialog.close();
}

export default function CommandPalette({
	email,
	githubUrl,
	linkedinUrl,
	dkexUrl,
	hasWriting,
	projects,
}: Props) {
	const dialogRef = useRef<HTMLDialogElement>(null);
	const inputRef = useRef<HTMLInputElement>(null);
	const [query, setQuery] = useState('');
	const [activeIndex, setActiveIndex] = useState(0);
	const [copied, setCopied] = useState(false);

	const items = useMemo<CommandItem[]>(() => {
		const nav: CommandItem[] = [
			{ id: 'nav-home', group: 'Navigate', label: 'Home', hint: '/', href: '/', icon: 'home' },
			{
				id: 'nav-career',
				group: 'Navigate',
				label: 'Career & Resume',
				hint: '/career',
				keywords: 'experience google aws amazon capital one olympus northwestern resume cv c++',
				href: '/career',
				icon: 'career',
			},
			{
				id: 'nav-projects',
				group: 'Navigate',
				label: 'Projects',
				hint: '/projects',
				keywords: 'portfolio case studies work',
				href: '/projects',
				icon: 'projects',
			},
			{
				id: 'nav-lab',
				group: 'Navigate',
				label: 'Lab, Now & Uses',
				hint: '/lab',
				keywords: 'playground experiments sand ripple kelly ev uses neovim',
				href: '/lab',
				icon: 'lab',
			},
		];

		if (hasWriting) {
			nav.push({
				id: 'nav-writing',
				group: 'Navigate',
				label: 'Writing',
				hint: '/writing',
				keywords: 'notes essays blog rss',
				href: '/writing',
				icon: 'writing',
			});
		}

		const projectItems: CommandItem[] = projects.map((p) => ({
			id: `project-${p.slug}`,
			group: 'Projects',
			label: p.title,
			hint: p.category,
			keywords: `${p.shortTitle} ${p.slug} ${p.category}`,
			href: `/projects/${p.slug}`,
			icon: 'compass',
		}));

		const actions: CommandItem[] = [
			{
				id: 'action-dkex',
				group: 'Actions',
				label: 'Open dk.jerryhan.co (DKeX Live)',
				hint: 'External',
				keywords: 'draftkings predictions oracle vm tunnel',
				href: dkexUrl,
				external: true,
				icon: 'external',
			},
			{
				id: 'action-email',
				group: 'Actions',
				label: copied ? `Copied ${email}` : `Copy ${email}`,
				hint: 'Email',
				keywords: 'contact mail email address',
				action: 'copy-email',
				icon: copied ? 'check' : 'copy',
			},
			{
				id: 'action-github',
				group: 'Actions',
				label: 'GitHub (@jerry-hannn)',
				hint: 'External',
				href: githubUrl,
				external: true,
				icon: 'external',
			},
			{
				id: 'action-linkedin',
				group: 'Actions',
				label: 'LinkedIn (Gerald Han)',
				hint: 'External',
				href: linkedinUrl,
				external: true,
				icon: 'external',
			},
		];

		const appearance: CommandItem[] = [
			{
				id: 'theme-light',
				group: 'Appearance',
				label: 'Light theme',
				hint: 'Theme',
				keywords: 'light mode paper bright',
				action: 'theme-light',
				icon: 'sun',
			},
			{
				id: 'theme-dark',
				group: 'Appearance',
				label: 'Dark theme',
				hint: 'Theme',
				keywords: 'dark mode night charcoal',
				action: 'theme-dark',
				icon: 'moon',
			},
			{
				id: 'theme-system',
				group: 'Appearance',
				label: 'System theme',
				hint: 'Theme',
				keywords: 'auto system default os',
				action: 'theme-system',
				icon: 'laptop',
			},
		];

		return [...nav, ...projectItems, ...actions, ...appearance];
	}, [projects, hasWriting, email, githubUrl, linkedinUrl, dkexUrl, copied]);

	const filtered = useMemo(() => {
		const q = query.trim().toLowerCase();
		if (!q) return items;
		return items.filter((item) => {
			const hay = `${item.label} ${item.group} ${item.hint ?? ''} ${item.keywords ?? ''}`.toLowerCase();
			return hay.includes(q);
		});
	}, [items, query]);

	useEffect(() => {
		setActiveIndex(0);
	}, [query]);

	const openPalette = () => {
		const dialog = dialogRef.current;
		if (!dialog || dialog.open) return;
		dialog.removeAttribute('data-closing');
		setQuery('');
		setActiveIndex(0);
		dialog.showModal();
		window.requestAnimationFrame(() => {
			inputRef.current?.focus();
		});
	};

	const closePalette = () => {
		const dialog = dialogRef.current;
		if (dialog) void closeTopLayer(dialog);
	};

	useEffect(() => {
		const handleGlobalKeydown = (event: KeyboardEvent) => {
			if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
				event.preventDefault();
				const dialog = dialogRef.current;
				if (dialog?.open) {
					void closeTopLayer(dialog);
				} else {
					openPalette();
				}
			}
		};

		const handleOpenEvent = () => openPalette();

		window.addEventListener('keydown', handleGlobalKeydown);
		window.addEventListener('jerryhan:open-palette', handleOpenEvent);
		return () => {
			window.removeEventListener('keydown', handleGlobalKeydown);
			window.removeEventListener('jerryhan:open-palette', handleOpenEvent);
		};
	}, []);

	// Wire native cancel (Esc / closedby) and Safari backdrop light-dismiss fallback
	useEffect(() => {
		const dialog = dialogRef.current;
		if (!dialog) return;

		const handleCancel = (event: Event) => {
			if (!supportsTopLayerExit()) {
				event.preventDefault();
				void closeTopLayer(dialog);
			}
		};

		const handleBackdropClick = (event: MouseEvent) => {
			if ('closedBy' in HTMLDialogElement.prototype) return;
			if (event.target !== dialog) return;
			const rect = dialog.getBoundingClientRect();
			const inside =
				rect.top <= event.clientY &&
				event.clientY <= rect.top + rect.height &&
				rect.left <= event.clientX &&
				event.clientX <= rect.left + rect.width;
			if (!inside) {
				void closeTopLayer(dialog);
			}
		};

		dialog.addEventListener('cancel', handleCancel);
		dialog.addEventListener('click', handleBackdropClick);
		return () => {
			dialog.removeEventListener('cancel', handleCancel);
			dialog.removeEventListener('click', handleBackdropClick);
		};
	}, []);

	async function executeItem(item: CommandItem) {
		if (item.action === 'copy-email') {
			try {
				await navigator.clipboard.writeText(email);
				setCopied(true);
				window.setTimeout(() => {
					setCopied(false);
					closePalette();
				}, 700);
			} catch {
				window.location.href = `mailto:${email}`;
				closePalette();
			}
			return;
		}

		if (item.action?.startsWith('theme-')) {
			const pref = item.action.replace('theme-', '') as ColorSchemePreference;
			setColorScheme(pref);
			closePalette();
			return;
		}

		if (item.href) {
			closePalette();
			if (item.external) {
				window.open(item.href, '_blank', 'noopener,noreferrer');
			} else {
				try {
					const { navigate } = await import('astro:transitions/client');
					await navigate(item.href);
				} catch {
					window.location.assign(item.href);
				}
			}
		}
	}

	function handleInputKeyDown(event: React.KeyboardEvent<HTMLInputElement>) {
		if (filtered.length === 0) return;
		if (event.key === 'ArrowDown') {
			event.preventDefault();
			setActiveIndex((prev) => (prev + 1) % filtered.length);
		} else if (event.key === 'ArrowUp') {
			event.preventDefault();
			setActiveIndex((prev) => (prev - 1 + filtered.length) % filtered.length);
		} else if (event.key === 'Enter') {
			event.preventDefault();
			const selected = filtered[activeIndex];
			if (selected) void executeItem(selected);
		}
	}

	const grouped = useMemo(() => {
		const map = new Map<CommandItem['group'], CommandItem[]>();
		for (const item of filtered) {
			const list = map.get(item.group) ?? [];
			list.push(item);
			map.set(item.group, list);
		}
		return Array.from(map.entries());
	}, [filtered]);

	function renderIcon(name: string) {
		const cls = 'h-4 w-4 shrink-0 text-[var(--ink-muted)]';
		switch (name) {
			case 'home':
				return <Home className={cls} aria-hidden="true" />;
			case 'career':
				return <Briefcase className={cls} aria-hidden="true" />;
			case 'projects':
				return <FolderKanban className={cls} aria-hidden="true" />;
			case 'lab':
				return <FlaskConical className={cls} aria-hidden="true" />;
			case 'writing':
				return <NotebookPen className={cls} aria-hidden="true" />;
			case 'compass':
				return <Compass className={cls} aria-hidden="true" />;
			case 'copy':
				return <Copy className={cls} aria-hidden="true" />;
			case 'check':
				return <Check className="h-4 w-4 shrink-0 text-[var(--accent)]" aria-hidden="true" />;
			case 'sun':
				return <Sun className={cls} aria-hidden="true" />;
			case 'moon':
				return <Moon className={cls} aria-hidden="true" />;
			case 'laptop':
				return <Laptop className={cls} aria-hidden="true" />;
			default:
				return <ArrowUpRight className={cls} aria-hidden="true" />;
		}
	}

	let runningIndex = -1;

	return (
		<dialog
			ref={dialogRef}
			id="command-palette"
			className="cmd-dialog"
			aria-labelledby="cmd-palette-title"
			{...({ closedby: 'any' } as Record<string, string>)}
		>
			<div className="flex flex-col max-h-[min(32rem,calc(100dvh-4rem))]">
				<h2 id="cmd-palette-title" className="visually-hidden">
					Command palette
				</h2>

				<div className="flex items-center gap-3 border-b border-[var(--border-subtle)] px-4 py-3.5">
					<Search className="h-4 w-4 shrink-0 text-[var(--ink-muted)]" aria-hidden="true" />
					<label htmlFor="cmd-palette-input" className="visually-hidden">
						Search pages, projects, and actions
					</label>
					<input
						ref={inputRef}
						id="cmd-palette-input"
						type="text"
						value={query}
						onChange={(e) => setQuery(e.target.value)}
						onKeyDown={handleInputKeyDown}
						placeholder="Jump to a page, project, or theme…"
						autoComplete="off"
						spellCheck={false}
						className="w-full bg-transparent text-sm text-[var(--ink-primary)] placeholder:text-[var(--ink-muted)] focus:outline-none"
					/>
					<button
						type="button"
						onClick={closePalette}
						aria-label="Close command palette"
						className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-md text-[var(--ink-muted)] hover:bg-[var(--bg-subtle)] hover:text-[var(--ink-primary)] transition-colors cursor-pointer"
					>
						<X className="h-4 w-4" aria-hidden="true" />
					</button>
				</div>

				<div className="overflow-y-auto px-2 py-2.5" role="region" aria-label="Results">
					{grouped.length === 0 ? (
						<p className="px-3 py-8 text-center text-sm text-[var(--ink-muted)]">
							No matching pages or actions for &ldquo;{query}&rdquo;.
						</p>
					) : (
						grouped.map(([groupName, groupItems]) => (
							<div key={groupName} className="mb-2 last:mb-0">
								<div className="px-3 py-1.5 font-mono text-[11px] uppercase tracking-[0.08em] text-[var(--ink-muted)]">
									{groupName}
								</div>
								<ul className="space-y-0.5">
									{groupItems.map((item) => {
										runningIndex += 1;
										const idx = runningIndex;
										const isActive = idx === activeIndex;
										return (
											<li key={item.id}>
												<button
													type="button"
													onMouseEnter={() => setActiveIndex(idx)}
													onClick={() => void executeItem(item)}
													className={`flex w-full items-center justify-between gap-3 rounded-lg px-3 py-2.5 text-left text-sm transition-colors cursor-pointer ${
														isActive
															? 'bg-[var(--bg-subtle)] text-[var(--ink-primary)]'
															: 'text-[var(--ink-secondary)] hover:bg-[var(--bg-hover)]'
													}`}
												>
													<span className="flex items-center gap-3 min-w-0">
														{renderIcon(item.icon)}
														<span className="truncate">{item.label}</span>
													</span>
													{item.hint && (
														<span className="font-mono text-[11px] text-[var(--ink-muted)] shrink-0">
															{item.hint}
														</span>
													)}
												</button>
											</li>
										);
									})}
								</ul>
							</div>
						))
					)}
				</div>

				<div className="flex items-center justify-between border-t border-[var(--border-subtle)] bg-[var(--bg-surface)] px-4 py-2.5 text-[11px] font-mono text-[var(--ink-muted)]">
					<span className="flex items-center gap-3">
						<span>↑↓ Navigate</span>
						<span>↵ Select</span>
					</span>
					<span>Esc Close</span>
				</div>
			</div>
		</dialog>
	);
}
