/**
 * Accessibility checks via the barrierlab rule engine (`@casoon/a11y-browser`
 * collector + `@casoon/a11y-wasm` rules), plus highlight toggling.
 *
 * The engine loads once, on the first scan, and only here in the overlay chunk;
 * it never reaches the production path. The scan is the basic structural one:
 * the rendering pass (computed styles, contrast) and the probes that touch the
 * page (focus, paste, text spacing, media) stay off, so the rules that need
 * them are reported as untested / not run, never as passed.
 */

import type { Finding, Report } from "@casoon/a11y-browser/report";
import type { ScanResult } from "@casoon/a11y-browser/scan";
import { config } from "./config";
import type { A11yFinding, A11yNotRun } from "./state";
import { state } from "./state";
import { preserveContentScroll, updateDebugOverlay } from "./ui/debug-overlay";

type Engine = typeof import("@casoon/a11y-browser/scan");

let engine: Engine | null = null;
let engineLoading: Promise<Engine> | null = null;
let scanning = false;

function loadEngine(): Promise<Engine> {
	engineLoading ??= (async () => {
		const [core, wasm, scanModule] = await Promise.all([
			import("@casoon/a11y-wasm"),
			import("@casoon/a11y-wasm/a11y_wasm_bg.wasm?url"),
			import("@casoon/a11y-browser/scan"),
		]);
		await core.default({ module_or_path: wasm.default });
		engine = scanModule;
		return scanModule;
	})();
	// A failed load must not block the next attempt.
	engineLoading.catch(() => {
		engineLoading = null;
	});
	return engineLoading;
}

export function clearAccessibilityHighlights(): void {
	state.highlightedNodes.forEach((node) => {
		if (node?.classList) {
			node.classList.remove("wv-a11y-highlight");
		}
	});
	state.highlightedNodes.clear();
}

function elementLabel(element: Element | undefined, finding: Finding): string {
	if (!element) return finding.location?.selector ?? "(element not resolved)";
	const tag = element.localName;
	const attr = (name: string) => element.getAttribute(name);
	const hint =
		attr("id") !== null
			? ` id="${attr("id")}"`
			: attr("src") !== null
				? ` src="${(attr("src") as string).slice(0, 40)}"`
				: attr("href") !== null
					? ` href="${(attr("href") as string).slice(0, 40)}"`
					: attr("name") !== null
						? ` name="${attr("name")}"`
						: "";
	return `<${tag}${hint}>`;
}

// The overlay, the console dock and the Astro dev toolbar are tools around the
// page, not the page: skip findings inside them (including their shadow roots).
function isOverlay(element: Element | undefined): boolean {
	let node: Element | null | undefined = element;
	while (node) {
		if (
			node === state.debugContainer ||
			node === state.consoleDockEl ||
			node.id === "dev-toolbar-root" ||
			node.localName === "astro-dev-toolbar"
		)
			return true;
		node = node.parentElement ?? (node.getRootNode() as ShadowRoot).host;
	}
	return false;
}

/** Findings and not-run rules of all scanned documents, as overlay state. */
export function summarizeScan(result: ScanResult): {
	findings: A11yFinding[];
	notRun: A11yNotRun[];
	untestedScopes: number;
	rulesRun: number;
} {
	const findings: A11yFinding[] = [];
	const notRun = new Map<string, A11yNotRun>();
	let untestedScopes = 0;
	let rulesRun = 0;

	for (const doc of result.documents) {
		const report: Report = doc.report;
		untestedScopes += doc.untested.length;
		for (const finding of report.findings) {
			if (finding.outcome === "pass") continue;
			const nodeId = finding.location?.node;
			const element =
				nodeId === undefined ? undefined : doc.idToElement.get(Number(nodeId));
			if (isOverlay(element)) continue;
			findings.push({
				ruleId: finding.rule_id,
				outcome: finding.outcome,
				severity: finding.severity,
				message: finding.message,
				element: elementLabel(element, finding),
				elementRef: element ?? null,
				wcag: finding.wcag ?? [],
				helpUrl: finding.help_url,
			});
		}
		for (const run of report.rule_runs) {
			if (run.not_run === undefined) {
				rulesRun++;
				continue;
			}
			const reason = run.reason ? `${run.not_run}: ${run.reason}` : run.not_run;
			if (!notRun.has(run.rule_id))
				notRun.set(run.rule_id, { ruleId: run.rule_id, reason });
		}
	}
	return { findings, notRun: [...notRun.values()], untestedScopes, rulesRun };
}

function applyHighlights(): void {
	if (!state.highlightEnabled) return;
	for (const finding of state.a11y.findings) {
		if (finding.outcome === "untested") continue;
		finding.elementRef?.classList.add("wv-a11y-highlight");
		if (finding.elementRef) state.highlightedNodes.add(finding.elementRef);
	}
}

// Accessibility check. Never throws: a failed engine load or scan is shown as
// a note in the tab.
export async function checkWCAG(): Promise<void> {
	if (!config.checkAccessibility || scanning) return;
	scanning = true;
	// Highlights are class mutations on the inspected tree; remove them before
	// the scan so the engine reads the page unchanged, re-apply after.
	clearAccessibilityHighlights();
	const first = state.a11y.status === "idle";
	if (first || engine === null) {
		state.a11y.status = "loading";
		updateDebugOverlay();
	}
	try {
		const { scan } = engine ?? (await loadEngine());
		const result = scan(document.documentElement);
		state.a11y = { status: "done", ...summarizeScan(result) };
		applyHighlights();
	} catch (error) {
		state.a11y = {
			status: "failed",
			findings: [],
			notRun: [],
			untestedScopes: 0,
			rulesRun: 0,
			error:
				error instanceof Error ? error.message.slice(0, 200) : String(error),
		};
	} finally {
		scanning = false;
	}
	preserveContentScroll(updateDebugOverlay);
}
