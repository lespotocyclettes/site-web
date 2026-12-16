import { expect, it } from "vitest";
import { nextMemberNumber } from "./memberNumber.ts";

// Le 16 décembre 2026, en heure locale.
const TODAY = new Date(2026, 11, 16);

it.each([
	// [proposition de Paheko, numéro écrit]
	["2026121603", "2026121603"],
	["2026013112", "2026121601"],
	["", "2026121601"],
	["202612160", "2026121601"],
	// L'ancien format, à 8 chiffres : il ne compte plus comme un rang du jour.
	["26121603", "2026121601"],
])("Paheko propose « %s », on écrit %s", (pahekoSuggestion, expected) => {
	expect(nextMemberNumber(pahekoSuggestion, TODAY)).toBe(expected);
});

it("écrit le mois et le jour sur deux chiffres", () => {
	expect(nextMemberNumber("", new Date(2027, 0, 5))).toBe("2027010501");
});
