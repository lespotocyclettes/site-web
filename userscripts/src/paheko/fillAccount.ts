import type { Account } from "./article-suggestions/suggestArticles.ts";

// La boîte à outils de Paheko, définie dans son fichier global.js.
declare const g: {
	current_list_input: Element | null;
	inputListSelected: (value: string, label: string) => void;
};

/** Remplit le compte comme le ferait la fenêtre « Sélectionner » de Paheko, sans l'ouvrir. */
export function fillAccount(accountButton: Element, account: Account) {
	g.current_list_input = accountButton.parentElement;
	g.inputListSelected(account.id, account.label);
}
