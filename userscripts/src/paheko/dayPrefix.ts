/**
 * Le jour au format `AAAAMMJJ` (16 décembre 2026 → `20261216`), la base des numéros de membre
 * et des numéros de pièce de l'association.
 */
export function toDayPrefix(date: Date): string {
	const monthAndDay = [date.getMonth() + 1, date.getDate()].map(toTwoDigits);
	return [date.getFullYear(), ...monthAndDay].join("");
}

export function toTwoDigits(value: number): string {
	return String(value).padStart(2, "0");
}
