const MAX_ENTRIES = 100;

type Journal = Readonly<{ accountId: string; yearId: string }>;
type JournalEntry = Readonly<{ id: number; label: string }>;

/**
 * Les libellés des dernières écritures d'un compte, lus dans son journal. Paheko sait
 * l'exporter en JSON, même si l'écran ne propose que CSV, ODS et XLSX.
 */
export async function fetchAccountLabels({
	accountId,
	yearId,
}: Journal): Promise<string[]> {
	const query = new URLSearchParams({
		id: accountId,
		year: yearId,
		export: "json",
	});
	const response = await fetch(`/admin/acc/accounts/journal.php?${query}`);
	if (!response.ok) {
		throw new Error(`journal illisible : réponse ${response.status}`);
	}

	const entries: JournalEntry[] = await response.json();
	return readLatestLabels(entries);
}

export function readLatestLabels(entries: readonly JournalEntry[]): string[] {
	return [...entries]
		.sort((a, b) => b.id - a.id)
		.slice(0, MAX_ENTRIES)
		.map((entry) => entry.label);
}
