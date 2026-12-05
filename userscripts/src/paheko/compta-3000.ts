import { createButton } from "../lib/createButton.ts";
import { defineUserScript } from "../lib/runUserScripts.ts";
import { waitQuerySelector, watchSelector } from "../lib/watchSelector.ts";
import { fetchBookmarkedAccounts } from "./account-chips/fetchBookmarkedAccounts.ts";
import {
	accountSuggestionsStyles,
	suggestAccounts,
} from "./account-chips/suggestAccounts.ts";
import { fetchAccountLabels } from "./article-suggestions/fetchAccountLabels.ts";
import {
	type Account,
	articleSuggestionsStyles,
	suggestArticles,
} from "./article-suggestions/suggestArticles.ts";

// La boîte à outils de Paheko, définie dans son fichier global.js.
declare const g: {
	current_list_input: Element | null;
	inputListSelected: (value: string, label: string) => void;
};

// `id` est l'identifiant interne de Paheko, le même en préprod et en prod.
const GOODS_SALES_ACCOUNT = {
	id: "435",
	label: "707 — Ventes de marchandises",
};

// Le projet se choisit à la première saisie : ce navigateur le repropose ensuite.
const LAST_PROJECT_KEY = "preferences:transactions:id_project";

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
	reference: '[name="reference"]',
	referenceLabel: 'label[for="f_reference"]',
	referenceHelp: "#help_f_reference",

	amountInput: "#f_amount",
};

/*
 * Réduit le temps de saisie d'une écriture et le risque d'erreur : préremplit le formulaire
 * et replie ce qui sert rarement.
 */
export default defineUserScript({
	name: "compta-3000",
	match: (url) => url.pathname === "/admin/acc/transactions/new.php",
	styles: articleSuggestionsStyles + accountSuggestionsStyles,
	async run() {
		const isPrefilled = document.querySelector(SELECTORS.checkedType) !== null;
		if (isPrefilled) return;

		await waitForPahekoInit();
		await selectIncomeType();
		optionally(collapseTypes);
		optionally(collapseReference);
		optionally(collapseOptionalDetails);
		selectIncomeAccount(GOODS_SALES_ACCOUNT);
		optionally(requireProject);
		optionally(fillProject);
		optionally(rememberProjectOnSubmit);
		optionally(suggestArticlesOfChosenAccount);
		void optionally(suggestPaymentAccounts);
		optionally(installAmountInputSpinner);
	},
});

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

/** Remplit le compte comme le ferait la fenêtre « Sélectionner » de Paheko, sans l'ouvrir. */
function fillAccount(accountButton: Element, account: Account) {
	g.current_list_input = accountButton.parentElement;
	g.inputListSelected(account.id, account.label);
}

function collapseTypes() {
	const fieldset =
		getElement(SELECTORS.incomeType).closest("fieldset") ??
		fail("bloc des types introuvable");

	collapse([fieldset], "Changer de type d'écriture");
}

function collapseReference() {
	const term =
		getElement(SELECTORS.referenceLabel).closest("dt") ??
		fail("libellé du numéro de pièce introuvable");
	const field =
		getElement(SELECTORS.reference).closest("dd") ??
		fail("champ du numéro de pièce introuvable");
	const help = getElement(SELECTORS.referenceHelp);

	collapse([term, field, help], "Numéro de pièce comptable");
}

/** Replie le bloc « Détails facultatifs », sauf la liste qui contient le projet. */
function collapseOptionalDetails() {
	const projectList =
		getElement(SELECTORS.project).closest("dl") ??
		fail("liste du projet introuvable");
	const fieldset =
		projectList.closest("fieldset") ??
		fail("bloc des détails facultatifs introuvable");

	const [firstList, ...otherLists] = [
		...fieldset.querySelectorAll("dl"),
	].filter((list) => list !== projectList);
	if (!firstList) fail("aucun détail facultatif à replier");

	collapse([firstList, ...otherLists], "Paiement, membres, remarques…");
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

/** Choisit le dernier projet enregistré depuis ce navigateur, s'il y en a un. */
function fillProject() {
	const select = getElement<HTMLSelectElement>(SELECTORS.project);
	if (select.value) return;

	const lastProjectId = localStorage.getItem(LAST_PROJECT_KEY);
	if (lastProjectId) {
		select.value = lastProjectId;
	}
}

function rememberProjectOnSubmit() {
	const select = getElement<HTMLSelectElement>(SELECTORS.project);
	const form = select.form ?? fail("formulaire introuvable");

	form.addEventListener("submit", () => {
		if (select.value) localStorage.setItem(LAST_PROJECT_KEY, select.value);
	});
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
	const button = getElement<HTMLButtonElement>(SELECTORS.paymentAccountButton);
	const showAccounts = suggestAccounts(button, (account) => {
		fillAccount(button, account);
	});

	showAccounts(await fetchBookmarkedAccounts(button.value));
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

/** Ajoute des boutons "+" et "-" à côté de l'input du prix */
function installAmountInputSpinner() {
	const input = getElement<HTMLInputElement>(SELECTORS.amountInput);

	const plusButton = createButton({
		label: "+",
		title: "Ajouter 1€",
		onClick() {
			const currentValue = Number.parseFloat(input.value) || 0;
			const nextValue = currentValue + 1;
			input.value = String(nextValue);
		},
	});

	const minusButton = createButton({
		label: "-",
		title: "retirer 1€",
		onClick() {
			const currentValue = Number.parseFloat(input.value) || 0;
			const nextValue = Math.max(0, currentValue - 1);
			input.value = String(nextValue);
		},
	});

	input.before(minusButton);
	input.after(plusButton);
}

/** Lance une étape de confort : si elle échoue, les suivantes continuent. */
function optionally(step: () => void): void;
function optionally(step: () => Promise<void>): Promise<void>;
function optionally(step: () => void | Promise<void>): void | Promise<void> {
	const onError = (error: unknown) =>
		console.warn(`[poto] compta-3000, étape ${step.name} ignorée :`, error);
	try {
		const result = step();
		if (result instanceof Promise) {
			return result.catch(onError);
		}
		return result;
	} catch (error) {
		onError(error);
	}
}

/** Replie des éléments voisins sous un titre, à la place du premier. */
function collapse(elements: [Element, ...Element[]], title: string) {
	const summary = document.createElement("summary");
	summary.textContent = title;

	const details = document.createElement("details");
	elements[0].before(details);
	details.append(summary, ...elements);
}

function getElement<T extends Element = Element>(selector: string): T {
	return document.querySelector<T>(selector) ?? fail(`${selector} introuvable`);
}

function fail(message: string): never {
	throw new Error(message);
}
