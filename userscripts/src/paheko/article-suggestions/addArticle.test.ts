import { expect, it } from "vitest";
import { addArticle } from "./addArticle.ts";

it.each([
	// [libellé tapé, puce touchée, libellé obtenu]
	["", "vélo", "1x vélo"],
	["antivol ", "pneu", "antivol + 1x pneu"],
	["antivol +", "pneu", "antivol + 1x pneu"],
	["1x vélo", "vélo", "2x vélo"],
	["vélo", "vélo", "2x vélo"],
	["pneu + 2 vélo, antivol rouge", "vélo", "pneu + 3x vélo, antivol rouge"],
	["2 x VÉLO + pneu", "vélo", "3x VÉLO + pneu"],
	["velo", "vélo", "2x velo"],
	["2X chambres a air", "chambre à air", "3x chambres a air"],
	["2 xylophones", "xylophone", "3x xylophones"],
])("« %s » + %s donne « %s »", (label, article, expected) => {
	expect(addArticle(label, article)).toBe(expected);
});
