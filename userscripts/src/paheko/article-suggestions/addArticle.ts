import { ARTICLE_SEPARATOR, articleToKey } from "./rankArticles.ts";

// Les parenthèses gardent les séparateurs dans le découpage, pour les recopier tels quels.
const SEPARATOR_KEPT = new RegExp(`(${ARTICLE_SEPARATOR.source})`);

/**
 * Compte l'article s'il est déjà écrit, sinon l'ajoute avec « + » : « pneu + vélo » et
 * « vélo » donnent « pneu + 2 vélo ». Le reste du libellé est recopié tel quel.
 */
export function addArticle(label: string, article: string): string {
	const parts = label.split(SEPARATOR_KEPT);
	const countedIndex = parts.findIndex((part) => {
		return isSameArticle(readCountedArticle(part).article, article);
	});
	if (countedIndex === -1) return appendArticle(label, article);

	return parts
		.map((part, index) =>
			index === countedIndex ? incrementCount(part) : part,
		)
		.join("");
}

/** Même clé que le classement : « 2 chambres a air » compte pour « chambre à air ». */
function isSameArticle(typed: string, article: string): boolean {
	return articleToKey(typed) === articleToKey(article);
}

/** « 2 vélo » compte 2 vélos, « vélo » seul en compte 1. */
function readCountedArticle(part: string): { count: number; article: string } {
	const typed = part.trim();
	const [, count, article] = typed.match(/^(\d+)\s+(.+)$/) ?? [];
	if (!count || !article) return { count: 1, article: typed };

	return { count: Number(count), article };
}

/** « vélo » devient « 2 vélo », « 2 Vélo » devient « 3 Vélo » : l'écriture tapée reste. */
function incrementCount(part: string): string {
	const typed = part.trim();
	const { count, article } = readCountedArticle(typed);
	return part.replace(typed, `${count + 1} ${article}`);
}

function appendArticle(label: string, article: string): string {
	const typed = label.trim();
	if (typed === "") return article;

	const isWaitingForArticle = typed.endsWith("+");
	return isWaitingForArticle ? `${typed} ${article}` : `${typed} + ${article}`;
}
