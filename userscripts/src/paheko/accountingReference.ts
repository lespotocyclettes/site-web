import { toDayPrefix, toTwoDigits } from "./dayPrefix.ts";

/*
 * Le numéro de pièce comptable : le jour, puis le type, puis ce qui distingue la pièce. Le
 * jour en tête range les pièces dans l'ordre du journal, et s'écrit comme dans le numéro de
 * membre.
 */

/** `20261216-ADH-2026121601` : le jour du paiement change à chaque réadhésion. */
export function membershipReference(
	paymentDate: Date,
	memberNumber: string,
): string {
	return `${toDayPrefix(paymentDate)}-ADH-${memberNumber}`;
}

/** `20261216-VTE-1432` : le jour de l'écriture, l'heure de la saisie. */
export function saleReference(entryDate: Date, savedAt: Date): string {
	const time =
		toTwoDigits(savedAt.getHours()) + toTwoDigits(savedAt.getMinutes());
	return `${toDayPrefix(entryDate)}-VTE-${time}`;
}

/** Les champs de date de Paheko s'écrivent `16/12/2026`. Une date incomplète n'en donne aucune. */
export function parsePahekoDate(text: string): Date | undefined {
	const [, day, month, year] =
		text.trim().match(/^(\d{2})\/(\d{2})\/(\d{4})$/) ?? [];
	if (!day || !month || !year) return undefined;

	return new Date(Number(year), Number(month) - 1, Number(day));
}
