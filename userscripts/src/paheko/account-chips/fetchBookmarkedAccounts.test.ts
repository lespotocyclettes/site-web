import { expect, it } from "vitest";
import { readBookmarkedAccounts } from "./fetchBookmarkedAccounts.ts";

// Extrait de la fenêtre « Sélectionner » de la préprod, ouverte avec `_dialog`.
const SELECTOR_HTML = `
<section class="accounts-group">
	<h2 class="ruler">Banque</h2>
	<table class="list"><tbody><tr class="account">
		<td class="num">512A</td><th scope="row">Compte courant</th>
		<td class="actions"><button value="545" data-label="512A — Compte courant" type="button">Sélectionner</button></td>
	</tr></tbody></table>
</section>
<section class="accounts-group">
	<h2 class="ruler">Caisse</h2>
	<table class="list"><tbody><tr class="account">
		<td class="num">530</td><th scope="row">Caisse</th>
		<td class="actions"><button value="250" data-label="530 — Caisse" type="button">Sélectionner</button></td>
	</tr></tbody></table>
</section>
<p class="alert block no-results hidden">Aucun compte ne correspond à la recherche.</p>
`;

it("lit l'identifiant et le libellé de chaque compte proposé", () => {
	expect(readBookmarkedAccounts(SELECTOR_HTML)).toEqual([
		{ id: "545", label: "512A — Compte courant" },
		{ id: "250", label: "530 — Caisse" },
	]);
});
