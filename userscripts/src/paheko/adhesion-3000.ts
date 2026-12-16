import { createOptionally } from "../lib/createOptionally.ts";
import { fail } from "../lib/fail.ts";
import { getElement } from "../lib/getElement.ts";
import { defineUserScript } from "../lib/runUserScripts.ts";
import { accountSuggestionsStyles } from "./account-chips/suggestAccounts.ts";
import { suggestBookmarkedAccounts } from "./account-chips/suggestBookmarkedAccounts.ts";
import { membershipReference } from "./accountingReference.ts";
import { fetchMemberNumber } from "./fetchMemberNumber.ts";
import {
	isMemberJustCreated,
	markMemberCreation,
} from "./just-created-member.ts";
import { nextMemberNumber } from "./memberNumber.ts";
import { prefillReference } from "./prefillReference.ts";
import { rememberProject } from "./project-memory.ts";

// La création d'un membre, sa fiche, et la fenêtre « Inscrire à une activité » qu'elle ouvre
// par-dessus.
const NEW_MEMBER_PAGE_PATH = "/admin/users/new.php";
const MEMBER_PAGE_PATH = "/admin/users/details.php";
const SUBSCRIBE_PAGE_PATH = "/admin/services/user/subscribe.php";

const SELECTORS = {
	memberCreationForm: `form[action="${NEW_MEMBER_PAGE_PATH}"]`,
	memberNumber: '[name="numero"]',
	subscribeLink: `a[href*="${SUBSCRIBE_PAGE_PATH}"]`,
	paymentAccountButton: '[data-caption="Compte de règlement"]',
	project: '[name="id_project"]',
	paymentDate: '[name="date"]',
	reference: '[name="reference"]',
};

/*
 * Réduit le temps d'inscription d'un membre : met en avant le bouton qui l'inscrit, puis
 * préremplit ce qui se répète d'une adhésion à l'autre.
 */
export default defineUserScript({
	name: "adhesion-3000",
	match: (url) => {
		return [
			NEW_MEMBER_PAGE_PATH,
			MEMBER_PAGE_PATH,
			SUBSCRIBE_PAGE_PATH,
		].includes(url.pathname);
	},
	styles: `
		${accountSuggestionsStyles}

		/* Le bouton grossit, puis s'enfonce comme sous un doigt. */
		@keyframes poto-press-reminder {
			40% {
				transform: scale(1.08);
				box-shadow: 0 0 0 8px rgba(var(--gSecondColor), 0.4);
			}
			80% {
				transform: scale(1);
			}
			100% {
				transform: scale(0.94);
			}
		}

		.poto-press-reminder {
			animation: poto-press-reminder 500ms ease-in-out;
		}
	`,
	run() {
		if (location.pathname === NEW_MEMBER_PAGE_PATH) {
			optionally(fillMemberNumber);
			optionally(markCreationOnSubmit);
			return;
		}

		if (location.pathname === MEMBER_PAGE_PATH) {
			optionally(highlightSubscribeLink);
			return;
		}

		optionally(rememberProjectOfThisDevice);
		void optionally(suggestPaymentAccounts);
		void optionally(prefillMembershipReference);
	},
});

const optionally = createOptionally("adhesion-3000");

/** Remplace la proposition de Paheko par le numéro du jour, à la convention de l'association. */
function fillMemberNumber() {
	const input = getElement<HTMLInputElement>(SELECTORS.memberNumber);
	input.value = nextMemberNumber(input.value, new Date());
}

function markCreationOnSubmit() {
	markMemberCreation(getElement<HTMLFormElement>(SELECTORS.memberCreationForm));
}

/**
 * Donne à « Inscrire à une activité » l'allure du bouton principal de Paheko. Après la création
 * du membre, le bouton s'anime puis s'ouvre : les bénévoles le retrouveront à la réadhésion.
 */
function highlightSubscribeLink() {
	const link = getElement<HTMLAnchorElement>(SELECTORS.subscribeLink);
	link.classList.add("main");

	if (isMemberJustCreated()) remindThenOpen(link);
}

/** Le réglage « moins d'animations » de l'appareil passe l'animation, pas l'ouverture. */
function remindThenOpen(link: HTMLAnchorElement) {
	const prefersReducedMotion = matchMedia(
		"(prefers-reduced-motion: reduce)",
	).matches;
	if (prefersReducedMotion) {
		link.click();
		return;
	}

	link.addEventListener("animationend", () => link.click(), { once: true });
	link.classList.add("poto-press-reminder");
}

function rememberProjectOfThisDevice() {
	rememberProject(getElement<HTMLSelectElement>(SELECTORS.project));
}

/** Numérote l'adhésion : `20261216-ADH-2026121601`, le jour du paiement et le numéro de membre. */
async function prefillMembershipReference() {
	const userId =
		new URL(location.href).searchParams.get("user") ??
		fail("identifiant du membre absent de l'adresse");
	const memberNumber = await fetchMemberNumber(userId);

	prefillReference(
		getElement<HTMLInputElement>(SELECTORS.reference),
		getElement<HTMLInputElement>(SELECTORS.paymentDate),
		(paymentDate) => membershipReference(paymentDate, memberNumber),
	);
}

/** Propose sous « Compte de règlement » les « Comptes favoris et usuels » de Paheko. */
async function suggestPaymentAccounts() {
	await suggestBookmarkedAccounts(
		getElement<HTMLButtonElement>(SELECTORS.paymentAccountButton),
	);
}
