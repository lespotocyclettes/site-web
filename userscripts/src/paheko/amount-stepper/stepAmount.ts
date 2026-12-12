const CENTS_PER_EURO = 100;

/**
 * Ajoute `stepInEuros` au montant tapé, sans descendre sous zéro. Lit le montant comme Paheko
 * l'accepte (« 1 200,5 », « 9.50 ») et l'écrit à la française (« 10,50 »). Un montant
 * illisible compte pour zéro.
 */
export function stepAmount(typed: string, stepInEuros: number): string {
	// En centimes : 0,1 + 0,2 ne tombe pas juste en euros, il tombe juste en centimes.
	const cents = Math.round(readEuros(typed) * CENTS_PER_EURO);
	const nextCents = Math.max(0, cents + stepInEuros * CENTS_PER_EURO);
	return formatEuros(nextCents);
}

function readEuros(typed: string): number {
	const euros = Number(typed.replace(/\s/g, "").replace(",", "."));
	return Number.isFinite(euros) ? euros : 0;
}

function formatEuros(cents: number): string {
	const hasCents = cents % CENTS_PER_EURO !== 0;
	const euros = cents / CENTS_PER_EURO;
	return hasCents ? euros.toFixed(2).replace(".", ",") : String(euros);
}
