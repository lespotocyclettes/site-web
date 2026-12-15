// La convention de l'association : `AAMMJJNN`, la date de création puis le rang du membre
// dans la journée. `26121601` est le premier membre créé le 16 décembre 2026.
const FIRST_OF_THE_DAY = "01";

/**
 * Paheko propose le plus grand numéro existant plus 1. S'il commence par la date du jour,
 * c'est déjà le rang suivant ; sinon, le membre est le premier de la journée.
 */
export function nextMemberNumber(
	pahekoSuggestion: string,
	today: Date,
): string {
	const dayPrefix = toDayPrefix(today);
	const isNextOfToday =
		pahekoSuggestion.startsWith(dayPrefix) &&
		pahekoSuggestion.length === dayPrefix.length + FIRST_OF_THE_DAY.length;
	return isNextOfToday ? pahekoSuggestion : `${dayPrefix}${FIRST_OF_THE_DAY}`;
}

/** 16 décembre 2026 → `261216`. */
function toDayPrefix(date: Date): string {
	const year = date.getFullYear() % 100;
	const month = date.getMonth() + 1;
	return [year, month, date.getDate()]
		.map((part) => String(part).padStart(2, "0"))
		.join("");
}
