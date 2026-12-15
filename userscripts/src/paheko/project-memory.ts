import { fail } from "../lib/fail.ts";

// Le projet se choisit à la première saisie : ce navigateur le repropose ensuite, en compta comme
// à l'adhésion. Un même poste reste au même endroit.
const LAST_PROJECT_KEY = "preferences:transactions:id_project";

/** Repropose le dernier projet enregistré depuis ce navigateur, et retient celui qu'on enregistre. */
export function rememberProject(select: HTMLSelectElement) {
	const form = select.form ?? fail("formulaire introuvable");

	const lastProjectId = localStorage.getItem(LAST_PROJECT_KEY);
	const shouldRestore = select.value === "" && lastProjectId !== null;
	if (shouldRestore) select.value = lastProjectId;

	form.addEventListener("submit", () => {
		if (select.value) localStorage.setItem(LAST_PROJECT_KEY, select.value);
	});
}
