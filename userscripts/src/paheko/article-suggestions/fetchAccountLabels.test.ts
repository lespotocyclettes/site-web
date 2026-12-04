import { describe, expect, it } from "vitest";
import { readLatestLabels } from "./fetchAccountLabels.ts";

describe("readLatestLabels", () => {
	it("donne les libellés, de l'écriture la plus récente à la plus ancienne", () => {
		const entries = [
			{ id: 1, label: "pneu + chambre a air" },
			{ id: 3, label: '2 sonnettes, câble "long"' },
			{ id: 2, label: "lumières" },
		];

		expect(readLatestLabels(entries)).toEqual([
			'2 sonnettes, câble "long"',
			"lumières",
			"pneu + chambre a air",
		]);
	});

	it("s'arrête aux 100 dernières écritures", () => {
		const entries = Array.from({ length: 150 }, (_, id) => {
			return { id, label: `écriture ${id}` };
		});

		const labels = readLatestLabels(entries);

		expect(labels).toHaveLength(100);
		expect(labels[0]).toBe("écriture 149");
	});
});
