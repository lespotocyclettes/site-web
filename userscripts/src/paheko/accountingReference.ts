import { toDayPrefix, toTwoDigits } from "./dayPrefix.ts";

/*
 * Le numéro de pièce comptable : le type, puis le jour, puis ce qui distingue la pièce.
 * Paheko les trie par ordre alphabétique : les adhésions se suivent, puis les ventes.
 */

/** `ADH-261216-26121601` : le jour du paiement change à chaque réadhésion. */
export function membershipReference(
	paymentDate: Date,
	memberNumber: string,
): string {
	return `ADH-${toDayPrefix(paymentDate)}-${memberNumber}`;
}

/** `VTE-261216-1432` : le jour de l'écriture, l'heure de la saisie. */
export function saleReference(entryDate: Date, savedAt: Date): string {
	const time =
		toTwoDigits(savedAt.getHours()) + toTwoDigits(savedAt.getMinutes());
	return `VTE-${toDayPrefix(entryDate)}-${time}`;
}

/** Les champs de date de Paheko s'écrivent `16/12/2026`. Une date incomplète n'en donne aucune. */
export function parsePahekoDate(text: string): Date | undefined {
	const [, day, month, year] =
		text.trim().match(/^(\d{2})\/(\d{2})\/(\d{4})$/) ?? [];
	if (!day || !month || !year) return undefined;

	return new Date(Number(year), Number(month) - 1, Number(day));
}
