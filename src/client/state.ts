/**
 * Shared mutable state for the WebVitals client runtime.
 *
 * Anything that is read/written across more than one module lives here.
 * Values that are local to a single function (e.g. CLS session-window
 * arrays, INP's interaction map) stay local to that function.
 */

export interface ConsoleEntry {
	type: string;
	message: string;
	timestamp: string;
}

/** One finding of the barrierlab rule engine. UNTESTED is never a pass. */
export interface A11yFinding {
	ruleId: string;
	outcome: "fail" | "review" | "untested";
	severity: "low" | "medium" | "high" | "critical";
	message: string;
	/** Short element label, e.g. `<img src="a.png">`. */
	element: string;
	elementRef: Element | null;
	wcag: string[];
	helpUrl?: string;
}

/** A rule that did not run, with the reason; never counted as passed. */
export interface A11yNotRun {
	ruleId: string;
	reason: string;
}

export interface A11yState {
	/** idle: not scanned yet; failed: engine could not be loaded or run. */
	status: "idle" | "loading" | "done" | "failed";
	findings: A11yFinding[];
	notRun: A11yNotRun[];
	/** Same-origin frames scanned / frames that could not be inspected. */
	untestedScopes: number;
	rulesRun: number;
	error?: string;
}

export interface MetricEntry {
	name: string;
	value: number;
	delta: number;
	id: string;
	rating?: "good" | "needs-improvement" | "poor";
	navigationType?: string;
	attribution?: MetricAttribution;
	/** Page the metric belongs to (origin + path unless `fullUrl`). */
	url: string;
	timestamp: number;
}

export interface MetricAttribution {
	target?: string;
	url?: string;
	largestShiftTime?: number;
	largestShiftValue?: number;
	interactionType?: string;
}

export interface SeoImage {
	idx: number;
	src: string;
	/** null without the attribute; an empty alt marks a decorative image. */
	alt: string | null;
	width: string | null;
	height: string | null;
	naturalWidth: number;
	naturalHeight: number;
}

export interface SeoHeading {
	tag: string;
	text: string;
	empty: boolean;
}

export interface SeoLdResult {
	index: number;
	raw: string;
	/** Parse error; the block is otherwise assessed by web-checks. */
	error: string | null;
	/** Schema types of the block's nodes. */
	types: string[];
	/** Missing required properties, vocabulary and structure problems. */
	issues: string[];
	/** Missing recommended properties. */
	hints: string[];
	/** Features Google no longer shows a rich result for. */
	info: string[];
}

export interface SeoInfo {
	analyzedAt: string;
	title: string;
	metaDescription: string;
	canonical: string;
	robotsMeta: string;
	viewport: string;
	lang: string;
	dir: string;
	h1Count: number;
	emptyHeadings: SeoHeading[];
	headings: SeoHeading[];
	ldResults: SeoLdResult[];
	/** Types that appear in more than one JSON-LD block. */
	ldDuplicates: string[];
	/** Set when the web-checks rules are not available (loading or failed). */
	ldNote: string;
	og: {
		title: string;
		description: string;
		image: string;
		url: string;
		type: string;
	};
	twitter: { card: string; title: string; description: string; image: string };
	images: SeoImage[];
	missingAlt: SeoImage[];
	missingDimensions: SeoImage[];
	heroMissingDimensions: boolean;
	hasNoindex: boolean;
	xRobots: string | null;
	indexable: boolean;
}

export interface WebVitalsState {
	/** Collection has started once in this document (listeners registered). */
	started: boolean;
	/** Metrics are recorded and sent; false while consent is missing or withdrawn. */
	active: boolean;
	/** Consent set at runtime with setWebVitalsConsent(); wins over the prop. */
	consentOverride: boolean | undefined;
	/** URL of the full page load; metrics without their own URL belong to it. */
	documentUrl: string;
	/** Astro route pattern per visited page (origin + path) of this document. */
	routes: Map<string, string>;
	/** Identifies this full page load in navigation timing metric ids. */
	pageLoadId: string;
	vitals: Record<string, number>;
	a11y: A11yState;
	metricsBuffer: MetricEntry[];
	debugContainer: HTMLElement | null;
	batchTimer: ReturnType<typeof setTimeout> | null;
	isExpanded: boolean;
	activeTab: string;
	isMobile: boolean;
	consoleErrors: ConsoleEntry[];
	consoleDockEnabled: boolean;
	consoleDockHeight: number;
	consoleDockEl: HTMLElement | null;
	consoleDockLogEl: HTMLElement | null;
	highlightedNodes: Set<Element>;
	highlightEnabled: boolean;
	seoInfo: SeoInfo | null;
	lcpUnsupported: boolean;
	expandedIssues: Set<string>;
	/**
	 * Re-renders the debug overlay. Registered by the lazily loaded debug
	 * features, so always-loaded modules can refresh the overlay without
	 * statically importing it (which would pull it into the entry chunk).
	 */
	refreshDebugOverlay: (() => void) | null;
}

export const state: WebVitalsState = {
	started: false,
	active: false,
	consentOverride: undefined,
	documentUrl: typeof window !== "undefined" ? window.location.href : "",
	routes: new Map(),
	pageLoadId: "",
	vitals: {},
	a11y: {
		status: "idle",
		findings: [],
		notRun: [],
		untestedScopes: 0,
		rulesRun: 0,
	},
	metricsBuffer: [],
	debugContainer: null,
	batchTimer: null,
	isExpanded: false,
	activeTab: "vitals", // vitals, seo, accessibility, details, console
	isMobile: typeof window !== "undefined" && window.innerWidth < 700,
	consoleErrors: [],
	consoleDockEnabled: false,
	consoleDockHeight: 160,
	consoleDockEl: null,
	consoleDockLogEl: null,
	highlightedNodes: new Set(),
	highlightEnabled: false,
	seoInfo: null,
	lcpUnsupported: false,
	expandedIssues: new Set(),
	refreshDebugOverlay: null,
};
