import { beforeEach, describe, expect, it } from "vitest";

import { config } from "../src/client/config";
import { inspectCurrentPage } from "../src/client/page-audit";

describe("page audit", () => {
	beforeEach(() => {
		document.documentElement.lang = "";
		document.head.innerHTML = "";
		document.body.innerHTML = "";
	});

	it("captures rendered metadata and lightweight page checks", () => {
		document.documentElement.lang = "en";
		document.head.innerHTML = `
      <title>Example page</title>
      <meta name="description" content="A concise page description." />
      <meta name="robots" content="index, follow" />
      <link rel="canonical" href="https://example.com/" />
      <meta property="og:title" content="Example page" />
      <meta property="og:description" content="A concise page description." />
      <meta property="og:image" content="https://example.com/og.png" />
      <script type="application/ld+json">{"@context":"https://schema.org"}</script>
    `;
		document.body.innerHTML = `
      <a href="#main">Skip to content</a>
      <main id="main"><h1>Example page</h1><img alt="Decorative detail" src="/image.png" /></main>
      <form><label for="email">Email</label><input id="email" /></form>
    `;

		const audit = inspectCurrentPage();

		expect(audit.metadata).toEqual(
			expect.objectContaining({
				title: "Example page",
				description: "A concise page description.",
				canonical: "https://example.com/",
				lang: "en",
			}),
		);
		expect(audit.checks.filter((check) => check.state === "issue")).toEqual([]);
	});

	it("flags missing audit essentials without treating absent structured data as an error", () => {
		document.body.innerHTML = "<h1>One</h1><h1>Two</h1><img src=\"/missing-alt.png\" />";

		const checks = inspectCurrentPage().checks;

		expect(checks).toEqual(
			expect.arrayContaining([
				expect.objectContaining({ name: "Title", state: "issue" }),
				expect.objectContaining({ name: "H1", state: "advice" }),
				expect.objectContaining({ name: "Open Graph", state: "advice" }),
				expect.objectContaining({ name: "Image alt", state: "issue" }),
				expect.objectContaining({ name: "Skip link", state: "info" }),
				expect.objectContaining({ name: "Structured data", state: "info" }),
			]),
		);
	});

	const skipLink = () =>
		inspectCurrentPage().checks.find((check) => check.name === "Skip link");

	it("accepts a skip link to any id that leads into the main landmark", () => {
		document.body.innerHTML = `
      <a href="#content">Skip to content</a>
      <div id="content"><main><h1>Page</h1></main></div>
    `;
		expect(skipLink()?.state).toBe("pass");

		document.body.innerHTML = `
      <a href="#start">Skip</a>
      <div role="main"><h1 id="start">Page</h1></div>
    `;
		expect(skipLink()?.state).toBe("pass");
	});

	it("does not take a table of contents inside main for a skip link", () => {
		document.body.innerHTML = `
      <main><a href="#s">Section</a><h2 id="s">Section</h2></main>
    `;
		expect(skipLink()?.state).toBe("advice");
	});

	it("survives a fragment that is not valid percent-encoding", () => {
		document.body.innerHTML = `
      <a href="#100%">Offer</a><a href="#caf%C3%A9">Skip</a>
      <main id="café"><h1>Page</h1></main>
    `;
		expect(skipLink()?.state).toBe("pass");
	});

	it("does not ask for a label on buttons that name themselves", () => {
		const formLabels = () =>
			inspectCurrentPage().checks.find((check) => check.name === "Form labels");
		document.body.innerHTML = `
      <input type="submit"><input type="reset">
      <input type="button" value="Go"><input type="image" alt="Search" src="/s.png">
    `;
		expect(formLabels()?.state).toBe("pass");

		document.body.innerHTML = `
      <input type="button"><input type="image" src="/s.png"><input type="text">
    `;
		expect(formLabels()?.detail).toBe("3 unlabelled controls");
	});

	it("stores the page under the same URL as its metrics", () => {
		window.history.replaceState(null, "", "/page?utm=1#top");
		expect(inspectCurrentPage().url).toBe(`${window.location.origin}/page`);

		config.fullUrl = true;
		expect(inspectCurrentPage().url).toBe(window.location.href);
		config.fullUrl = false;
	});

	it("recommends a skip link when no same-page link reaches main", () => {
		document.body.innerHTML = `
      <a href="#footer">To footer</a>
      <main><h1>Page</h1></main>
      <footer id="footer"></footer>
    `;
		expect(skipLink()?.state).toBe("advice");
	});
});
