import { afterEach, expect, it } from "vitest";
import { prefillReference } from "./prefillReference.ts";

afterEach(() => {
	document.body.innerHTML = "";
});

function addInputs(reference: string) {
	document.body.innerHTML = `
		<input name="reference" value="${reference}">
		<input name="date" value="16/12/2026">`;
	const [referenceInput, dateInput] = document.querySelectorAll("input");
	if (!referenceInput || !dateInput) throw new Error("champs manquants");
	return { referenceInput, dateInput };
}

function toDayReference(date: Date) {
	return `PIÈCE-${date.getDate()}`;
}

function changeDate(dateInput: HTMLInputElement, text: string) {
	dateInput.value = text;
	dateInput.dispatchEvent(new Event("change"));
}

it("remplit la pièce, puis la fait suivre la date", () => {
	const { referenceInput, dateInput } = addInputs("");
	prefillReference(referenceInput, dateInput, toDayReference);
	expect(referenceInput.value).toBe("PIÈCE-16");

	changeDate(dateInput, "15/12/2026");
	expect(referenceInput.value).toBe("PIÈCE-15");
});

it("ne touche plus à une pièce modifiée à la main", () => {
	const { referenceInput, dateInput } = addInputs("");
	prefillReference(referenceInput, dateInput, toDayReference);

	referenceInput.value = "REÇU-42";
	changeDate(dateInput, "15/12/2026");

	expect(referenceInput.value).toBe("REÇU-42");
});

it("laisse une pièce déjà écrite", () => {
	const { referenceInput, dateInput } = addInputs("REÇU-42");
	prefillReference(referenceInput, dateInput, toDayReference);

	expect(referenceInput.value).toBe("REÇU-42");
});

it("vide la pièce quand le calcul n'en donne plus, et la remet ensuite", () => {
	const { referenceInput, dateInput } = addInputs("");
	let isSale = true;
	const refresh = prefillReference(referenceInput, dateInput, (date) => {
		return isSale ? toDayReference(date) : undefined;
	});

	isSale = false;
	refresh();
	expect(referenceInput.value).toBe("");

	isSale = true;
	refresh();
	expect(referenceInput.value).toBe("PIÈCE-16");
});
