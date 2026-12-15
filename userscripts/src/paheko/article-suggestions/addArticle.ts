import {
	ARTICLE_SEPARATOR,
	articleToKey,
	COUNT_PREFIX,
} from "./rankArticles.ts";

// Les parenthèses gardent les séparateurs dans le découpage, pour les recopier tels quels.
const SEPARATOR_KEPT = new RegExp(`(${ARTICLE_SEPARATOR.source})`);

/**
 * Compte l'article s'il est déjà écrit, sinon l'ajoute avec « + » : « 1x pneu + 1x vélo » et
 * « vélo » donnent « 1x pneu + 2x vélo ». Le reste du libellé est recopié tel quel.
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

/** « 2x vélo » et « 2 vélo » comptent 2 vélos, « vélo » seul en compte 1. */
function readCountedArticle(part: string): { count: number; article: string } {
	const typed = part.trim();
	const [prefix, count] = typed.match(COUNT_PREFIX) ?? [];
	if (!prefix || !count) return { count: 1, article: typed };

	return { count: Number(count), article: typed.slice(prefix.length) };
}

/** « vélo » devient « 2x vélo », « 2 Vélo » devient « 3x Vélo » : l'article garde son écriture. */
function incrementCount(part: string): string {
	const typed = part.trim();
	const { count, article } = readCountedArticle(typed);
	return part.replace(typed, `${count + 1}x ${article}`);
}

function appendArticle(label: string, article: string): string {
	const typed = label.trim();
	const counted = `1x ${article}`;
	if (typed === "") return counted;

	const isWaitingForArticle = typed.endsWith("+");
	return isWaitingForArticle ? `${typed} ${counted}` : `${typed} + ${counted}`;
}
