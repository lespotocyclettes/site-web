import { expect, it } from "vitest";
import { stepAmount } from "./stepAmount.ts";

it.each([
	// [montant tapé, pas en euros, montant obtenu]
	["", 1, "1"],
	["9", 1, "10"],
	["9,50", 1, "10,50"],
	["9.5", 1, "10,50"],
	["1 200", 1, "1201"],
	["0,30", -1, "0"],
	["2,10", -1, "1,10"],
	["douze", 1, "1"],
])("« %s » avec %d € donne « %s »", (typed, stepInEuros, expected) => {
	expect(stepAmount(typed, stepInEuros)).toBe(expected);
});
