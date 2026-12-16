import { fail } from "../lib/fail.ts";

const MEMBER_NUMBER_TERM = "Numéro de membre";

/**
 * Le numéro de membre, lu sur la fiche du membre. La fenêtre « Inscrire à une activité » ne
 * connaît que l'identifiant interne de Paheko, celui des adresses (`user=445`).
 */
export async function fetchMemberNumber(userId: string): Promise<string> {
	const url = new URL("/admin/users/details.php", location.origin);
	url.searchParams.set("id", userId);

	const response = await fetch(url);
	if (!response.ok) {
		throw new Error(`fiche du membre illisible : réponse ${response.status}`);
	}
	return readMemberNumber(await response.text());
}

/** La fiche liste ses champs en `<dt>` (le nom) suivi de `<dd>` (la valeur). */
export function readMemberNumber(html: string): string {
	const page = new DOMParser().parseFromString(html, "text/html");
	const term =
		[...page.querySelectorAll("dl.describe dt")].find((dt) => {
			return dt.textContent?.trim() === MEMBER_NUMBER_TERM;
		}) ?? fail(`« ${MEMBER_NUMBER_TERM} » absent de la fiche`);

	const memberNumber = term.nextElementSibling?.textContent?.trim();
	return memberNumber || fail("numéro de membre vide");
}
