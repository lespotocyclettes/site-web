import { describe, expect, it } from "vitest";
import { rankArticles } from "./rankArticles.ts";

// Les ventes de novembre et décembre 2026, telles que saisies dans Paheko.
const SALES_LABELS = [
	"Vente Velo Diamant Granat 26090507",
	"Chambre a air",
	"Test piece",
	"Vente pneu",
	"Vente pneu + chambre a air",
	"lumieres",
	"vente vélo",
	"vente poignées",
	"lumiere",
	"lumières",
	"lumières",
	"lumiere",
	"lumières + sonnettes",
	"sonnette",
];

describe("rankArticles", () => {
	it("classe la liste de départ d'après les ventes, avec sa propre orthographe", () => {
		const starterArticles = ["chambre à air", "câble", "poignées", "lumière"];

		expect(rankArticles(SALES_LABELS, { starterArticles, limit: 4 })).toEqual([
			"lumière",
			"chambre à air",
			"pneu",
			"sonnettes",
		]);
	});

	it("ignore un article vendu une seule fois, sauf s'il est dans la liste de départ", () => {
		const articles = rankArticles(SALES_LABELS, {
			starterArticles: ["vélo"],
			limit: 20,
		});

		expect(articles).toEqual([
			"lumières",
			"Chambre a air",
			"pneu",
			"sonnettes",
			"vélo",
		]);
	});

	it("propose la liste de départ dans son ordre quand il n'y a aucune vente", () => {
		const starterArticles = ["pneu", "câble"];

		expect(rankArticles([], { starterArticles, limit: 8 })).toEqual([
			"pneu",
			"câble",
		]);
	});

	it("retire la quantité, mais garde les dimensions", () => {
		const labels = ["2x pneus 700x25, 1 rustine", "pneu 700x25 + 3 rustines"];

		expect(rankArticles(labels, { starterArticles: [], limit: 8 })).toEqual([
			"pneus 700x25",
			"rustine",
		]);
	});
});
