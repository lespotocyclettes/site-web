/**
 * Le jour au format `AAMMJJ` (16 décembre 2026 → `261216`), la base des numéros de membre et
 * des numéros de pièce de l'association.
 */
export function toDayPrefix(date: Date): string {
	const year = date.getFullYear() % 100;
	const month = date.getMonth() + 1;
	return [year, month, date.getDate()].map(toTwoDigits).join("");
}

export function toTwoDigits(value: number): string {
	return String(value).padStart(2, "0");
}
