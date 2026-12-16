import { parsePahekoDate } from "./accountingReference.ts";

/**
 * Remplit le « Numéro de pièce comptable » s'il est vide, puis le fait suivre la date de
 * l'écriture tant que personne ne l'a modifié. Une pièce tapée à la main ne bouge plus.
 * Quand `toReference` ne donne aucune pièce, le champ se vide.
 *
 * Renvoie `refresh`, pour recalculer la pièce quand autre chose que la date change.
 */
export function prefillReference(
	referenceInput: HTMLInputElement,
	dateInput: HTMLInputElement,
	toReference: (date: Date) => string | undefined,
): () => void {
	let writtenReference = "";

	function refresh() {
		const isUntouched = referenceInput.value === writtenReference;
		if (!isUntouched) return;

		const date = parsePahekoDate(dateInput.value);
		if (!date) return;

		writtenReference = toReference(date) ?? "";
		referenceInput.value = writtenReference;
	}

	refresh();
	dateInput.addEventListener("change", refresh);
	return refresh;
}
