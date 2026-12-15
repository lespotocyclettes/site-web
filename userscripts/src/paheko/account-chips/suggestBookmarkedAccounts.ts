import { fillAccount } from "../fillAccount.ts";
import { fetchBookmarkedAccounts } from "./fetchBookmarkedAccounts.ts";
import { suggestAccounts } from "./suggestAccounts.ts";

/** Propose sous un bouton « Sélectionner » de Paheko ses « Comptes favoris et usuels ». */
export async function suggestBookmarkedAccounts(
	accountButton: HTMLButtonElement,
) {
	const showAccounts = suggestAccounts(accountButton, (account) => {
		fillAccount(accountButton, account);
	});

	showAccounts(await fetchBookmarkedAccounts(accountButton.value));
}
