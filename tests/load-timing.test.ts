import { expect, it, vi } from "vitest";

import type { BridgedConfig } from "../src/client/config";
import { initWebVitals } from "../src/client/index";
import { state } from "../src/client/state";

vi.mock("../src/client/metrics/vitals", () => ({
	measureWebVitals: vi.fn(() => Promise.resolve()),
}));

// Browsers set loadEventEnd only after every load handler has returned.
it("reports LOAD although loadEventEnd is still 0 inside the load handler", async () => {
	const entry = { startTime: 0, loadEventEnd: 0 };
	vi.spyOn(performance, "getEntriesByType").mockReturnValue([
		entry as PerformanceNavigationTiming,
	]);
	vi.spyOn(document, "readyState", "get").mockReturnValue("interactive");

	initWebVitals({
		consent: true,
		sampleRate: 1,
		headers: {},
	} as BridgedConfig);
	window.dispatchEvent(new Event("load"));
	entry.loadEventEnd = 545;

	await vi.waitFor(() => expect(state.vitals.LOAD).toBe(545));
});
