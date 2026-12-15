import { afterEach, describe, expect, it, vi } from "vitest";
import { suggestArticles } from "./suggestArticles.ts";

const SALES = { id: "435", label: "707 — Ventes de marchandises" };
const SUPPLIES = { id: "1", label: "606 — Achats" };
const MEMBERSHIPS = { id: "2", label: "756 — Cotisations" };

afterEach(() => {
	document.body.innerHTML = "";
	vi.restoreAllMocks();
});

function addLabelInput(value = "") {
	const input = document.createElement("input");
	input.value = value;
	document.body.append(input);
	return input;
}

function getChips() {
	return [...document.querySelectorAll("button")];
}

// `createButton` affiche « Chargement… » le temps de l'action : on attend qu'il ait fini.
async function tapChip(article: string) {
	const chip = getChips().find(
		(button) => button.textContent === `+ ${article}`,
	);
	if (!chip) throw new Error(`pas de puce « ${article} »`);
	chip.click();
	await vi.waitFor(() => expect(chip.disabled).toBe(false));
}

describe("suggestArticles", () => {
	it("écrit dans le libellé l'article de la puce touchée", async () => {
		const input = addLabelInput("antivol");
		await suggestArticles(input, async () => [])(SALES);

		await tapChip("pneu");
		await tapChip("pneu");

		expect(input.value).toBe("antivol + 2x pneu");
	});

	it("propose la liste de départ quand le journal est illisible", async () => {
		vi.spyOn(console, "warn").mockImplementation(() => {});

		const showArticlesOf = suggestArticles(addLabelInput(), async () => {
			throw new Error("journal illisible");
		});
		await showArticlesOf(SALES);

		expect(getChips()).toHaveLength(10);
	});

	it("ne lit qu'une fois le journal de chaque compte", async () => {
		const fetchLabels = vi.fn(async () => ["rustines", "rustines"]);
		const showArticlesOf = suggestArticles(addLabelInput(), fetchLabels);

		await showArticlesOf(SUPPLIES);
		await showArticlesOf(SALES);
		await showArticlesOf(SUPPLIES);

		expect(fetchLabels.mock.calls).toEqual([["1"], ["435"]]);
		expect(getChips().map((chip) => chip.textContent)).toEqual(["+ rustines"]);
	});

	it("ne lit pas les comptes 75x, dont les libellés portent des noms", async () => {
		const fetchLabels = vi.fn(async () => [
			"Adhésion Camille",
			"Adhésion Camille",
		]);

		await suggestArticles(addLabelInput(), fetchLabels)(MEMBERSHIPS);

		expect(fetchLabels).not.toHaveBeenCalled();
		expect(getChips()).toEqual([]);
	});

	it("ignore le journal d'un compte quitté avant sa réponse", async () => {
		let answerSupplies = (_labels: string[]) => {};
		const showArticlesOf = suggestArticles(addLabelInput(), (accountId) => {
			if (accountId !== SUPPLIES.id) return Promise.resolve([]);
			return new Promise((resolve) => {
				answerSupplies = resolve;
			});
		});

		const supplies = showArticlesOf(SUPPLIES);
		await showArticlesOf(SALES);
		answerSupplies(["rustines", "rustines"]);
		await supplies;

		expect(getChips()).toHaveLength(10);
	});

	it("retire les puces quand aucun compte n'est choisi", async () => {
		const showArticlesOf = suggestArticles(addLabelInput(), async () => []);
		await showArticlesOf(SALES);

		await showArticlesOf(null);

		expect(getChips()).toEqual([]);
	});
});
