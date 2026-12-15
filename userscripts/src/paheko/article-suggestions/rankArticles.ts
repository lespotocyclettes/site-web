type RankOptions = Readonly<{
	/** Toujours proposés, et leur orthographe l'emporte sur celle des libellés. */
	starterArticles: readonly string[];
	limit: number;
}>;

/** Ce qui sépare deux articles dans un libellé : « pneu + câble », « pneu, câble ». */
export const ARTICLE_SEPARATOR = /\+|,\s/;

/** La quantité devant un article : « 2 pneu », « 2x pneu », « 2 x pneu ». */
export const COUNT_PREFIX = /^(\d+)(?:\s*x)?\s+/i;

// En dessous, un article hors de la liste de départ peut être une faute de frappe, une
// référence de vélo ou un nom de personne.
const MIN_USES = 2;

/** Les articles les plus fréquents d'abord, d'après les libellés des écritures. */
export function rankArticles(
	labels: readonly string[],
	{ starterArticles, limit }: RankOptions,
): string[] {
	const spellingsByKey = groupByKey(labels.flatMap(splitArticles));
	const starterKeys = new Set(starterArticles.map(articleToKey));

	const starters = starterArticles.map((article) => {
		return {
			article,
			uses: spellingsByKey.get(articleToKey(article))?.length ?? 0,
		};
	});
	const others = [...spellingsByKey]
		.filter(([key, spellings]) => {
			return !starterKeys.has(key) && spellings.length >= MIN_USES;
		})
		.map(([, spellings]) => {
			return { article: mostFrequent(spellings), uses: spellings.length };
		});

	return [...starters, ...others]
		.sort((a, b) => b.uses - a.uses)
		.slice(0, limit)
		.map(({ article }) => article);
}

/** « Vente pneu + 2 chambres à air » donne « pneu » et « chambres à air ». */
function splitArticles(label: string): string[] {
	return label
		.replace(/^\s*vente\s+/i, "")
		.split(ARTICLE_SEPARATOR)
		.map((part) => part.trim().replace(COUNT_PREFIX, ""))
		.filter((article) => article !== "");
}

/** Ce qui est pareil à l'oreille a la même clé : « Lumières » et « lumiere ». */
export function articleToKey(article: string): string {
	return article
		.normalize("NFD")
		.replace(/\p{Diacritic}/gu, "")
		.toLowerCase()
		.split(/\s+/)
		.map((word) => word.replace(/[sx]$/, ""))
		.join(" ");
}

function groupByKey(articles: readonly string[]): Map<string, string[]> {
	const articlesByKey = new Map<string, string[]>();
	for (const article of articles) {
		const key = articleToKey(article);
		articlesByKey.set(key, [...(articlesByKey.get(key) ?? []), article]);
	}
	return articlesByKey;
}

function mostFrequent(spellings: readonly string[]): string {
	const count = (spelling: string) =>
		spellings.filter((each) => each === spelling).length;

	return spellings.reduce((best, spelling) =>
		count(spelling) > count(best) ? spelling : best,
	);
}
