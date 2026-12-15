import { createOptionally } from "../lib/createOptionally.ts";
import { getElement } from "../lib/getElement.ts";
import { defineUserScript } from "../lib/runUserScripts.ts";
import { accountSuggestionsStyles } from "./account-chips/suggestAccounts.ts";
import { suggestBookmarkedAccounts } from "./account-chips/suggestBookmarkedAccounts.ts";
import { rememberProject } from "./project-memory.ts";

// La fiche d'un membre, et la fenêtre « Inscrire à une activité » qu'elle ouvre par-dessus.
const MEMBER_PAGE_PATH = "/admin/users/details.php";
const SUBSCRIBE_PAGE_PATH = "/admin/services/user/subscribe.php";

const SELECTORS = {
	subscribeLink: `a[href*="${SUBSCRIBE_PAGE_PATH}"]`,
	paymentAccountButton: '[data-caption="Compte de règlement"]',
	project: '[name="id_project"]',
};

/*
 * Réduit le temps d'inscription d'un membre : met en avant le bouton qui l'inscrit, puis
 * préremplit ce qui se répète d'une adhésion à l'autre.
 */
export default defineUserScript({
	name: "adhesion-3000",
	match: (url) => {
		return [MEMBER_PAGE_PATH, SUBSCRIBE_PAGE_PATH].includes(url.pathname);
	},
	styles: `
		${accountSuggestionsStyles}
	`,
	run() {
		if (location.pathname === MEMBER_PAGE_PATH) {
			optionally(highlightSubscribeLink);
			return;
		}

		optionally(rememberProjectOfThisDevice);
		void optionally(suggestPaymentAccounts);
	},
});

const optionally = createOptionally("adhesion-3000");

/** Donne à « Inscrire à une activité » l'allure du bouton principal de Paheko. */
function highlightSubscribeLink() {
	getElement(SELECTORS.subscribeLink).classList.add("main");
}

function rememberProjectOfThisDevice() {
	rememberProject(getElement<HTMLSelectElement>(SELECTORS.project));
}

/** Propose sous « Compte de règlement » les « Comptes favoris et usuels » de Paheko. */
async function suggestPaymentAccounts() {
	await suggestBookmarkedAccounts(
		getElement<HTMLButtonElement>(SELECTORS.paymentAccountButton),
	);
}
