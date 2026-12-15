import { expect, it } from "vitest";
import { nextMemberNumber } from "./memberNumber.ts";

// Le 16 décembre 2026, en heure locale.
const TODAY = new Date(2026, 11, 16);

it.each([
	// [proposition de Paheko, numéro écrit]
	["26121603", "26121603"],
	["26013112", "26121601"],
	["", "26121601"],
	["2612160", "26121601"],
])("Paheko propose « %s », on écrit %s", (pahekoSuggestion, expected) => {
	expect(nextMemberNumber(pahekoSuggestion, TODAY)).toBe(expected);
});

it("écrit le mois et le jour sur deux chiffres", () => {
	expect(nextMemberNumber("", new Date(2027, 0, 5))).toBe("27010501");
});
