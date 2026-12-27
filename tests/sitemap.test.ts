import { afterEach, describe, expect, it, vi } from "vitest";

import { readSitemapUrls } from "../src/client/sitemap";

const files: Record<string, string> = {
	"/sitemap.xml": `<?xml version="1.0"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"><url><loc> https://example.com/a/?x=1&amp;y=2 </loc></url></urlset>`,
	"/index.xml": `<?xml version="1.0"?><sitemapindex xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"><sitemap><loc>https://example.com/sitemap.xml</loc></sitemap><sitemap><loc>https://example.com/two.xml</loc></sitemap></sitemapindex>`,
	"/two.xml": `<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"><url><loc>https://example.com/b/</loc></url></urlset>`,
};

describe("sitemap", () => {
	const { origin } = window.location;
	const stubFetch = () =>
		vi.stubGlobal(
			"fetch",
			vi.fn(async (url: string) => {
				const body = files[new URL(url, origin).pathname];
				return new Response(body ?? "", { status: body ? 200 : 404 });
			}),
		);
	afterEach(() => vi.unstubAllGlobals());

	it("maps pages to the current origin and decodes entities", async () => {
		stubFetch();
		expect(await readSitemapUrls("/sitemap.xml")).toEqual([`${origin}/a/?x=1&y=2`]);
	});

	it("follows a sitemap index to the pages of its sitemaps", async () => {
		stubFetch();
		expect(await readSitemapUrls("/index.xml")).toEqual([
			`${origin}/a/?x=1&y=2`,
			`${origin}/b/`,
		]);
	});

	it("fails with the status when a sitemap is missing", async () => {
		stubFetch();
		await expect(readSitemapUrls("/none.xml")).rejects.toThrow("404");
	});
});
