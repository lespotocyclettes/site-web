import { toDayPrefix } from "./dayPrefix.ts";

// La convention de l'association : `AAAAMMJJNN`, la date de création puis le rang du membre
// dans la journée. `2026121601` est le premier membre créé le 16 décembre 2026. Les anciens
// numéros à 8 chiffres (`AAMMJJNN`) restent en place : plus petits, ils ne gênent pas la
// proposition de Paheko.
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
