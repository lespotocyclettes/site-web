import { expect, it } from "vitest";
import {
	membershipReference,
	parsePahekoDate,
	saleReference,
} from "./accountingReference.ts";

it("date une adhésion au jour du paiement, pour qu'une réadhésion ait sa propre pièce", () => {
	const firstYear = membershipReference(new Date(2026, 11, 16), "2026121601");
	const nextYear = membershipReference(new Date(2027, 11, 10), "2026121601");

	expect([firstYear, nextYear]).toEqual([
		"20261216-ADH-2026121601",
		"20271210-ADH-2026121601",
	]);
});

it("date une vente au jour de l'écriture et à l'heure de la saisie", () => {
	const yesterday = new Date(2026, 11, 15);
	const savedAt = new Date(2026, 11, 16, 9, 5);

	expect(saleReference(yesterday, savedAt)).toBe("20261215-VTE-0905");
});

it("lit une date de Paheko, mais pas une date en cours de saisie", () => {
	expect(parsePahekoDate("16/12/2026")).toEqual(new Date(2026, 11, 16));
	expect(parsePahekoDate("16/1")).toBeUndefined();
});
