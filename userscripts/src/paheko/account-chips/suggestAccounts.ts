import { createButton } from "../../lib/createButton.ts";
import type { Account } from "../article-suggestions/suggestArticles.ts";

// Une seule rangée réservée d'avance : la page ne saute pas quand les puces arrivent.
export const accountSuggestionsStyles = `
.poto-account-suggestions {
	min-height: calc(48px + 0.5rem);
	margin-top: 0.5rem;
}

.poto-account-suggestions button {
	min-height: 48px;
	margin: 0 0.5rem 0.5rem 0;
}
`;

/**
 * Ajoute sous un bouton « Sélectionner » de Paheko une puce par compte : la toucher choisit
 * ce compte, sans ouvrir la fenêtre. La place est réservée tout de suite ; la fonction renvoyée
 * pose les puces une fois les comptes connus.
 */
export function suggestAccounts(
	accountButton: HTMLElement,
	selectAccount: (account: Account) => void,
): (accounts: readonly Account[]) => void {
	const container = document.createElement("div");
	container.className = "poto-account-suggestions";
	container.setAttribute("role", "group");
	container.setAttribute("aria-label", "Choisir un compte");
	// Paheko ajoute le compte choisi dans le parent du bouton : les puces vont après.
	(accountButton.parentElement ?? accountButton).after(container);

	return function showAccounts(accounts) {
		const chips = accounts.map((account) => {
			return createButton({
				label: getAccountName(account),
				title: `Choisir « ${account.label} »`,
				onClick: () => selectAccount(account),
			});
		});
		container.replaceChildren(...chips);
	};
}

/** « 530 — Caisse » donne « Caisse » : Paheko affiche déjà le libellé entier une fois choisi. */
function getAccountName(account: Account): string {
	return account.label.replace(/^\S+\s+—\s+/, "");
}
