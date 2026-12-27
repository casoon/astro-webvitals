import { afterEach, describe, expect, it } from "vitest";

import { browserInfo } from "../src/client/browser-info";
import { config } from "../src/client/config";
import { analyzeSEO } from "../src/client/seo";
import { state } from "../src/client/state";
import { getVitalsContent, renderMetricRow } from "../src/client/ui/debug-overlay";

describe("overlay content", () => {
	const { supported } = browserInfo;
	afterEach(() => {
		browserInfo.supported = supported;
		state.vitals = {};
		document.body.innerHTML = "";
	});

	it("lists every metric once", () => {
		config.performanceBudget = { LCP: 1, CLS: 1, FCP: 1, TTFB: 1, INP: 1 };
		state.vitals = { LCP: 1, CLS: 0, INP: 1, FCP: 1, TTFB: 1 };
		const view = document.createElement("div");
		view.innerHTML = getVitalsContent();
		const labels = [...view.querySelectorAll("span")]
			.map((span) => span.textContent)
			.filter((text) => /^(LCP|CLS|INP|FCP|TTFB)$/.test(text ?? ""));
		expect(labels).toEqual(["LCP", "CLS", "INP", "FCP", "TTFB"]);
	});

	it("does not rate a metric the browser cannot measure", () => {
		browserInfo.supported = { LCP: true, CLS: false, FCP: true, INP: true };
		expect(renderMetricRow("CLS")).toContain("Not supported");
		expect(renderMetricRow("CLS")).not.toContain("0.000");

		browserInfo.supported = { LCP: true, CLS: true, FCP: true, INP: true };
		expect(renderMetricRow("CLS")).toContain("0.000");
	});

	it("reports a missing alt attribute, not an empty one", () => {
		document.body.innerHTML = '<img src="/a.png" alt=""><img src="/b.png">';
		expect(analyzeSEO().missingAlt.map((image) => image.src)).toEqual(["/b.png"]);
	});
});
