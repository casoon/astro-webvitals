/** Reads page URLs for the dashboard's sitemap pass. */

async function readLocations(
	url: string,
): Promise<{ isIndex: boolean; urls: string[] }> {
	const response = await fetch(url, { cache: "no-store" });
	if (!response.ok) throw new Error(`Sitemap returned ${response.status}`);
	const xml = new DOMParser().parseFromString(
		await response.text(),
		"application/xml",
	);
	return {
		isIndex: xml.documentElement.localName === "sitemapindex",
		// Sitemaps name the production host; the pass stays on this origin.
		urls: Array.from(xml.getElementsByTagName("loc"), (loc) => {
			const { pathname, search } = new URL(loc.textContent?.trim() ?? "");
			return new URL(`${pathname}${search}`, window.location.origin).href;
		}),
	};
}

/** Pages of a sitemap, or of all sitemaps a sitemap index lists. */
export async function readSitemapUrls(url: string): Promise<string[]> {
	const { isIndex, urls } = await readLocations(url);
	if (!isIndex) return urls;
	const sitemaps = await Promise.all(urls.map(readLocations));
	return sitemaps.flatMap((sitemap) => sitemap.urls);
}
