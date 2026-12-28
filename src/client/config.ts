/**
 * Resolved runtime configuration for the WebVitals client.
 *
 * Populated once at init from the config object bridged over from Astro's
 * frontmatter as inert JSON (see bridge.ts and WebVitals.astro).
 */

export interface PerformanceBudget {
	LCP?: number;
	CLS?: number;
	FCP?: number;
	TTFB?: number;
	INP?: number;
}

export interface BridgedConfig {
	debug: boolean;
	consoleDock: boolean;
	endpoint?: string;
	position: "top-right" | "top-left" | "bottom-right" | "bottom-left";
	desktopPositions: Record<string, string>;
	mobilePosition: string;
	batchReporting: boolean;
	batchInterval: number;
	checkAccessibility: boolean;
	highlightAccessibility: boolean;
	extendedMetrics: boolean;
	/** @deprecated Has no effect; removed in 1.0. */
	smartDetection: boolean;
	performanceBudget: Required<PerformanceBudget>;
	headers: Record<string, string>;
	sessionId?: string;
	userId?: string;
	sampleRate: number;
	trackSoftNavigations: boolean;
	attribution: boolean;
	trackLongTasks: boolean;
	maxBatchSize: number;
	retryFailedMetrics: boolean;
	respectDnt: boolean;
	consent: boolean;
	dashboard: boolean;
	fullUrl: boolean;
	includeUserAgent: boolean;
	/** Route of the rendered page, e.g. `/blog/[slug]`; not known before Astro 5. */
	routePattern?: string;
}

export interface WebVitalsConfig extends BridgedConfig {
	finalSessionId: string;
}

export const config: WebVitalsConfig = {} as WebVitalsConfig;

export function initConfig(bridged: BridgedConfig): void {
	Object.assign(config, bridged);
	config.finalSessionId =
		bridged.sessionId ||
		`session_${Date.now()}_${Math.random().toString(36).substring(2, 11)}`;
}
