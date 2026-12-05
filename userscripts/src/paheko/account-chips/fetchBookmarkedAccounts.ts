import type { Account } from "../article-suggestions/suggestArticles.ts";

/**
 * Les comptes que la fenêtre « Sélectionner » de Paheko propose d'abord, sous l'onglet
 * « Comptes favoris et usuels ». `selectorUrl` est l'adresse de cette fenêtre, que le bouton
 * « Sélectionner » porte dans sa valeur.
 */
export async function fetchBookmarkedAccounts(
	selectorUrl: string,
): Promise<Account[]> {
	const url = new URL(selectorUrl);
	// Sans `_dialog`, Paheko n'écrit pas l'identifiant des comptes dans la page.
	url.searchParams.set("_dialog", "");
	url.searchParams.set("filter", "bookmarks");

	const response = await fetch(url);
	if (!response.ok) {
		throw new Error(`comptes favoris illisibles : réponse ${response.status}`);
	}
	return readBookmarkedAccounts(await response.text());
}

/** Chaque bouton « Sélectionner » de la fenêtre porte un compte : son identifiant et son libellé. */
export function readBookmarkedAccounts(html: string): Account[] {
	const page = new DOMParser().parseFromString(html, "text/html");
	const buttons = page.querySelectorAll<HTMLButtonElement>(
		".accounts-group button[value]",
	);

	return [...buttons].flatMap((button) => {
		const label = button.dataset.label;
		return label ? [{ id: button.value, label }] : [];
	});
}
