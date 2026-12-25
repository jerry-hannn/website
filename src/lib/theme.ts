export type ColorSchemePreference = 'system' | 'light' | 'dark';

const STORAGE_KEY = 'color-scheme';

function getMetaElement(): HTMLMetaElement | null {
	return document.querySelector<HTMLMetaElement>('meta[name="color-scheme"]');
}

export function getStoredScheme(): 'light' | 'dark' | null {
	try {
		const raw = window.localStorage.getItem(STORAGE_KEY);
		if (raw === 'light' || raw === 'dark') return raw;
	} catch {
		// Ignore storage restrictions (private mode / blocked site data)
	}
	return null;
}

export function getSystemScheme(): 'light' | 'dark' {
	return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
}

export function getResolvedScheme(): 'light' | 'dark' {
	return getStoredScheme() ?? getSystemScheme();
}

export function getSchemePreference(): ColorSchemePreference {
	return getStoredScheme() ?? 'system';
}

export function applyMetaScheme(scheme: 'light' | 'dark' | null): void {
	const meta = getMetaElement();
	if (meta) {
		meta.content = scheme ?? 'light dark';
	}
}

export function setColorScheme(preference: ColorSchemePreference): void {
	const valueToStore = preference === 'system' ? null : preference;

	try {
		if (valueToStore === null) {
			window.localStorage.removeItem(STORAGE_KEY);
		} else {
			window.localStorage.setItem(STORAGE_KEY, valueToStore);
		}
	} catch {
		// Still apply to current document even if persistence is blocked
	}

	applyMetaScheme(valueToStore);
	window.dispatchEvent(new CustomEvent('jerryhan:theme-change', { detail: { preference } }));
}

/**
 * Two-state toggle following modern dark-mode-toggle semantics:
 * flips from the currently rendered scheme; if the target matches
 * the OS preference, removes the override so the site returns to System.
 */
export function toggleColorScheme(): ColorSchemePreference {
	const currentRendered = getResolvedScheme();
	const target: 'light' | 'dark' = currentRendered === 'dark' ? 'light' : 'dark';
	const system = getSystemScheme();

	const nextPreference: ColorSchemePreference = target === system ? 'system' : target;
	setColorScheme(nextPreference);
	return nextPreference;
}
