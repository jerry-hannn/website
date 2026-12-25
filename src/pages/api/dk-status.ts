import type { APIRoute } from 'astro';

export const prerender = false;

const UPSTREAM_HEALTH_URL = 'https://dk.jerryhan.co/healthz';
const APP_URL = 'https://dk.jerryhan.co';

interface HealthPayload {
	status?: string;
	version?: string;
}

export const GET: APIRoute = async () => {
	const checkedAt = new Date().toISOString();
	const started = Date.now();

	try {
		const response = await fetch(UPSTREAM_HEALTH_URL, {
			method: 'GET',
			headers: {
				Accept: 'application/json',
				'User-Agent': 'jerryhan.co-status-probe/1.0',
			},
			signal: AbortSignal.timeout(3500),
		});

		const latencyMs = Math.max(1, Date.now() - started);

		if (!response.ok) {
			return jsonResponse(
				{
					online: false,
					status: 'degraded',
					version: null,
					latencyMs,
					checkedAt,
					url: APP_URL,
				},
				15,
			);
		}

		const data = (await response.json()) as HealthPayload;
		const ok = data.status === 'ok';

		return jsonResponse(
			{
				online: ok,
				status: ok ? 'ok' : 'degraded',
				version: typeof data.version === 'string' ? data.version : null,
				latencyMs,
				checkedAt,
				url: APP_URL,
			},
			ok ? 45 : 15,
		);
	} catch {
		return jsonResponse(
			{
				online: false,
				status: 'offline',
				version: null,
				latencyMs: null,
				checkedAt,
				url: APP_URL,
			},
			15,
		);
	}
};

function jsonResponse(body: Record<string, unknown>, maxAgeSeconds: number): Response {
	return new Response(JSON.stringify(body), {
		status: 200,
		headers: {
			'Content-Type': 'application/json; charset=utf-8',
			'Cache-Control': `public, max-age=${maxAgeSeconds}, s-maxage=${maxAgeSeconds * 2}, stale-while-revalidate=120`,
		},
	});
}
