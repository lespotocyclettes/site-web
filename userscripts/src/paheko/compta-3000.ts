import { createButton } from "../lib/createButton.ts";
import { createOptionally } from "../lib/createOptionally.ts";
import { fail } from "../lib/fail.ts";
import { getElement } from "../lib/getElement.ts";
import { defineUserScript } from "../lib/runUserScripts.ts";
import { waitQuerySelector, watchSelector } from "../lib/watchSelector.ts";
import { accountSuggestionsStyles } from "./account-chips/suggestAccounts.ts";
import { suggestBookmarkedAccounts } from "./account-chips/suggestBookmarkedAccounts.ts";
import { saleReference } from "./accountingReference.ts";
import { stepAmount } from "./amount-stepper/stepAmount.ts";
import { fetchAccountLabels } from "./article-suggestions/fetchAccountLabels.ts";
import {
	type Account,
	articleSuggestionsStyles,
	suggestArticles,
} from "./article-suggestions/suggestArticles.ts";
import { fillAccount } from "./fillAccount.ts";
import { prefillReference } from "./prefillReference.ts";
import { rememberProject } from "./project-memory.ts";

// `id` est l'identifiant interne de Paheko, le même en préprod et en prod.
const GOODS_SALES_ACCOUNT = {
	id: "435",
	label: "707 — Ventes de marchandises",
};

const SELECTORS = {
	checkedType: '[name="type"]:checked',
	incomeType: '[name="type"][value="1"]',
	incomeFieldset: 'fieldset[data-types="t1"]',
	incomeAccountButton: '[data-caption="Type de recette"]',
	paymentAccountButton: '[data-caption="Compte d\'encaissement"]',
	// Le champ caché que Paheko ajoute quand on choisit un « Type de recette », « de dépense »…
	chosenAccount:
		'fieldset[data-types]:not(.hidden) [data-caption^="Type de"] ~ .label input',
	label: '[name="label"]',
	// Son adresse porte l'identifiant de l'exercice en cours.
	accountSelectorButton: '[data-name="lines[account_selector][]"]',
	project: '[name="id_project"]',
	projectLabel: 'label[for="f_id_project"]',
	amount: '[name="amount"]',
	date: '[name="date"]',
	reference: '[name="reference"]',
};

/*
 * Réduit le temps de saisie d'une écriture et le risque d'erreur : préremplit le formulaire
 * et replie ce qui sert rarement.
 */
export default defineUserScript({
	name: "compta-3000",
	match: (url) => url.pathname === "/admin/acc/transactions/new.php",
	styles: `
		${articleSuggestionsStyles}
		${accountSuggestionsStyles}
	`,
	async run() {
		const isPrefilled = document.querySelector(SELECTORS.checkedType) !== null;
		if (isPrefilled) return;

		await waitForPahekoInit();
		await selectIncomeType();
		optionally(collapseTypes);
		selectIncomeAccount(GOODS_SALES_ACCOUNT);
		optionally(requireProject);
		optionally(rememberProjectOfThisDevice);
		optionally(suggestArticlesOfChosenAccount);
		void optionally(suggestPaymentAccounts);
		optionally(installAmountInputSpinner);
		optionally(prefillSaleReference);
	},
});

const optionally = createOptionally("compta-3000");

/*
 * `data-disabled` ne veut pas dire « désactivé » : Paheko y note l'état d'origine du bouton
 * quand il masque son bloc. Il le fait juste après avoir branché les radios : avant, cocher
 * « Recette » n'aurait aucun effet.
 */
async function waitForPahekoInit() {
	(await waitQuerySelector(
		document,
		`${SELECTORS.incomeAccountButton}[data-disabled]`,
	)) ?? fail("Paheko n'a pas initialisé le formulaire");
}

async function selectIncomeType() {
	const incomeType = getElement<HTMLInputElement>(SELECTORS.incomeType);
	incomeType.click();

	(await waitQuerySelector(
		document,
		`${SELECTORS.incomeFieldset}:not(.hidden)`,
	)) ?? fail("le bloc « Recette » est resté masqué");
}

function selectIncomeAccount(account: Account) {
	fillAccount(getElement(SELECTORS.incomeAccountButton), account);
}

function collapseTypes() {
	const fieldset =
		getElement(SELECTORS.incomeType).closest("fieldset") ??
		fail("bloc des types introuvable");

	collapse([fieldset], "Changer de type d'écriture");
}

function requireProject() {
	const select = getElement<HTMLSelectElement>(SELECTORS.project);
	select.required = true;

	const optionalMention =
		getElement(SELECTORS.projectLabel).parentElement?.querySelector("i") ??
		fail("mention « (facultatif) » du projet introuvable");

	// La même mention que Paheko met à côté de ses champs obligatoires.
	const requiredMention = document.createElement("b");
	requiredMention.title = "Champ obligatoire";
	requiredMention.textContent = "(obligatoire)";
	optionalMention.replaceWith(requiredMention);

	// Paheko l'intitule « Détails facultatifs », ce qui n'est plus vrai.
	const legend =
		select.closest("fieldset")?.querySelector("legend") ??
		fail("titre du bloc du projet introuvable");
	legend.textContent = "Détails";
}

function rememberProjectOfThisDevice() {
	rememberProject(getElement<HTMLSelectElement>(SELECTORS.project));
}

/** Propose sous le libellé les articles les plus fréquents du compte choisi. */
function suggestArticlesOfChosenAccount() {
	const labelInput = getElement<HTMLInputElement>(SELECTORS.label);
	const yearId = getYearId();

	const showArticlesOf = suggestArticles(labelInput, (accountId) =>
		fetchAccountLabels({ accountId, yearId }),
	);
	function refresh() {
		void showArticlesOf(getChosenAccount());
	}

	watchSelector(document, SELECTORS.chosenAccount, refresh);

	// Un type dont aucun compte n'est choisi ne fait rien apparaître : `watchSelector` se tait.
	const form = labelInput.form ?? fail("formulaire introuvable");
	form.addEventListener("change", (event) => {
		const isTypeChange =
			event.target instanceof HTMLInputElement && event.target.name === "type";
		if (isTypeChange) refresh();
	});
}

/** Propose sous « Compte d'encaissement » les « Comptes favoris et usuels » de Paheko. */
async function suggestPaymentAccounts() {
	await suggestBookmarkedAccounts(
		getElement<HTMLButtonElement>(SELECTORS.paymentAccountButton),
	);
}

/** Le compte du type d'écriture affiché, ou `null` si aucun n'est choisi. */
function getChosenAccount(): Account | null {
	const input = document.querySelector<HTMLInputElement>(
		SELECTORS.chosenAccount,
	);
	if (!input) return null;

	// Paheko écrit l'identifiant dans le nom du champ : `simple[1][credit][435]`.
	const id =
		input.name.match(/\[(\d+)\]$/)?.[1] ??
		fail("identifiant du compte introuvable");
	return { id, label: input.value };
}

function getYearId(): string {
	const button = getElement<HTMLButtonElement>(SELECTORS.accountSelectorButton);
	const yearId = new URL(button.value).searchParams.get("id_year");
	return yearId ?? fail("exercice introuvable");
}

/**
 * Numérote la vente : `20261216-VTE-1432`, le jour de l'écriture et l'heure de la saisie. Une
 * écriture qui n'est pas une recette n'est pas une vente : sa pièce se vide.
 */
function prefillSaleReference() {
	const incomeType = getElement<HTMLInputElement>(SELECTORS.incomeType);
	const refresh = prefillReference(
		getElement<HTMLInputElement>(SELECTORS.reference),
		getElement<HTMLInputElement>(SELECTORS.date),
		(entryDate) => {
			return incomeType.checked
				? saleReference(entryDate, new Date())
				: undefined;
		},
	);

	const form = incomeType.form ?? fail("formulaire introuvable");
	form.addEventListener("change", (event) => {
		const isTypeChange =
			event.target instanceof HTMLInputElement && event.target.name === "type";
		if (isTypeChange) refresh();
	});
}

/** Ajoute des boutons « + » et « - » de part et d'autre du champ « Montant ». */
function installAmountInputSpinner() {
	const input = getElement<HTMLInputElement>(SELECTORS.amount);

	const plusButton = createButton({
		label: "+",
		title: "Ajouter 1 €",
		onClick() {
			input.value = stepAmount(input.value, 1);
		},
	});

	const minusButton = createButton({
		label: "-",
		title: "Retirer 1 €",
		onClick() {
			input.value = stepAmount(input.value, -1);
		},
	});

	input.before(minusButton);
	input.after(plusButton);
}

/** Replie des éléments voisins sous un titre, à la place du premier. */
function collapse(elements: [Element, ...Element[]], title: string) {
	const summary = document.createElement("summary");
	summary.textContent = title;

	const details = document.createElement("details");
	elements[0].before(details);
	details.append(summary, ...elements);
}
