import { expect, it, vi } from "vitest";
import { createCache } from "./createCache.ts";

it("ne calcule qu'une fois par clé", () => {
	const cached = createCache<string, number>();
	const countSpokes = vi.fn(() => 36);

	cached("roue avant", countSpokes);
	cached("roue arrière", countSpokes);

	expect(cached("roue avant", countSpokes)).toBe(36);
	expect(countSpokes).toHaveBeenCalledTimes(2);
});
