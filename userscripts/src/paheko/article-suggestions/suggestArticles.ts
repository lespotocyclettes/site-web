import { createButton } from "../../lib/createButton.ts";
import { createCache } from "../../lib/createCache.ts";
import { takeLatest } from "../../lib/takeLatest.ts";
import { addArticle } from "./addArticle.ts";
import { rankArticles } from "./rankArticles.ts";

/** Un compte de Paheko. Son libellé commence par son numéro : « 707 — Ventes de marchandises ». */
export type Account = Readonly<{ id: string; label: string }>;

const MAX_CHIPS = 8;

// Adhésions et dons : leurs libellés portent des noms de personnes, à ne pas afficher.
const PERSON_NAMES_ACCOUNT_PREFIX = "75";
const GOODS_SALES_ACCOUNT_NUMBER = "707";

/** Les articles proposés même sans historique, par numéro de compte. */
const STARTER_ARTICLES_BY_ACCOUNT_NUMBER = new Map<string, readonly string[]>([
	[
		GOODS_SALES_ACCOUNT_NUMBER,
		[
			"chambre à air",
			"pneu",
			"lumière",
			"sonnette",
			"poignées",
			"vélo",
			"câble de frein",
			"câble de dérailleur",
			"gaine de frein",
			"gaine de dérailleur",
			"patins de frein",
		],
	],
]);

// La hauteur de deux rangées est réservée d'avance : la page ne saute pas quand les puces
// arrivent.
export const articleSuggestionsStyles = `
.poto-article-suggestions {
	min-height: 48px + 0.5rem);
	padding-top: 0.5rem;
	gap: 0.5rem;
	display: flex;
	flex-direction: row;
	flex-wrap: wrap;
	max-width: 100%;
}

.poto-article-suggestions button {
	min-height: 48px;
	white-space: no-wrap;
	margin: 0;
}
`;

/**
 * Réserve sous le champ la place des puces : des petits boutons qui ajoutent leur article au
 * libellé. Renvoie la fonction qui affiche les articles les plus fréquents d'un compte, ou
 * retire les puces si on lui donne `null`.
 */
export function suggestArticles(
	labelInput: HTMLInputElement,
	fetchLabels: (accountId: Account["id"]) => Promise<string[]>,
): (account: Account | null) => Promise<void> {
	const container = document.createElement("div");
	container.className = "poto-article-suggestions";
	container.setAttribute("role", "group");
	container.setAttribute("aria-label", "Ajouter un article au libellé");
	labelInput.after(container);

	const cached = createCache<Account["id"], Promise<string[]>>();

	function getCachedArticles(account: Account | null): Promise<string[]> {
		if (!account) return Promise.resolve([]);
		return cached(account.id, () => getArticles(account, fetchLabels));
	}

	const showLatestArticles = takeLatest(getCachedArticles, (articles) => {
		renderChips(container, articles, labelInput);
	});

	return function showArticlesOf(account) {
		// Les puces de l'ancien compte partent tout de suite, sans attendre le nouveau.
		container.replaceChildren();
		return showLatestArticles(account);
	};
}

/** Sans journal lisible, la liste de départ suffit : la saisie ne doit pas en dépendre. */
async function getArticles(
	account: Account,
	fetchLabels: (accountId: Account["id"]) => Promise<string[]>,
): Promise<string[]> {
	const accountNumber = getAccountNumber(account);
	const hasPersonNames = accountNumber.startsWith(PERSON_NAMES_ACCOUNT_PREFIX);
	if (hasPersonNames) return [];

	const rankOptions = {
		starterArticles:
			STARTER_ARTICLES_BY_ACCOUNT_NUMBER.get(accountNumber) ?? [],
		limit: MAX_CHIPS,
	};

	try {
		return rankArticles(await fetchLabels(account.id), rankOptions);
	} catch (error) {
		console.warn("[poto] articles proposés sans l'historique :", error);
		return rankArticles([], rankOptions);
	}
}

function getAccountNumber(account: Account): string {
	const accountNumber = account.label.match(/^\d+/)?.[0];
	if (!accountNumber) throw new Error(`numéro introuvable : ${account.label}`);
	return accountNumber;
}

function renderChips(
	container: HTMLElement,
	articles: readonly string[],
	labelInput: HTMLInputElement,
) {
	const chips = articles.map((article) => createChip(article, labelInput));
	container.replaceChildren(...chips);
}

function createChip(article: string, labelInput: HTMLInputElement) {
	return createButton({
		label: `+ ${article}`,
		title: `Ajouter « ${article} » au libellé`,
		// Sans `focus()` sur le champ : il ouvrirait le clavier de l'iPad.
		onClick() {
			labelInput.value = addArticle(labelInput.value, article);
		},
	});
}
