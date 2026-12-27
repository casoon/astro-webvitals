import { beforeEach, describe, expect, it, vi } from "vitest";

import { config } from "../src/client/config";
import { pushConsoleEntry } from "../src/client/console-capture";
import { state } from "../src/client/state";
import { createConsoleDock, initConsoleDock } from "../src/client/ui/console-dock";

const lastMessage = () => state.consoleErrors.at(-1)?.message;

describe("console capture", () => {
	beforeEach(() => {
		state.consoleErrors.length = 0;
	});

	it("never throws into the page's own console call", () => {
		const circular: Record<string, unknown> = {};
		circular.self = circular;
		const throwing = {
			get broken() {
				throw new Error("getter");
			},
		};

		expect(() => pushConsoleEntry("log", [circular])).not.toThrow();
		expect(() => pushConsoleEntry("log", [throwing])).not.toThrow();
		expect(() => pushConsoleEntry("log", [Object.create(null)])).not.toThrow();
		expect(state.consoleErrors).toHaveLength(3);
	});

	it("shows BigInt values and errors readably", () => {
		pushConsoleEntry("log", [10n, { total: 1n }]);
		expect(lastMessage()).toContain("10");
		expect(lastMessage()).toContain('"total": "1n"');

		pushConsoleEntry("error", [new TypeError("boom")]);
		expect(lastMessage()).toContain("TypeError: boom");

		pushConsoleEntry("error", [{ cause: new TypeError("nested") }]);
		expect(lastMessage()).toContain("TypeError: nested");
	});
});

describe("console dock", () => {
	it("counts the logs and copies the clicked line beyond 150 entries", () => {
		config.consoleDock = false;
		state.consoleErrors.length = 0;
		initConsoleDock();
		createConsoleDock();
		const writeText = vi.fn(() => new Promise<void>(() => {}));
		Object.defineProperty(navigator, "clipboard", {
			configurable: true,
			value: { writeText },
		});

		for (let i = 0; i < 170; i++) pushConsoleEntry("log", [`line ${i}`]);

		const dock = state.consoleDockEl as HTMLElement;
		expect(dock.textContent).toContain("170 Logs");
		const buttons = dock.querySelectorAll<HTMLButtonElement>(
			'[data-webvitals-action="copyConsoleLine"]',
		);
		expect(buttons).toHaveLength(150);
		buttons[149].click();
		expect(writeText).toHaveBeenCalledWith(expect.stringMatching(/line 169$/));
	});
});
