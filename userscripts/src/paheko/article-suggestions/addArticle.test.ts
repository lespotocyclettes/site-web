import { expect, it } from "vitest";
import { addArticle } from "./addArticle.ts";

it.each([
	// [libellé tapé, puce touchée, libellé obtenu]
	["", "vélo", "vélo"],
	["antivol ", "pneu", "antivol + pneu"],
	["antivol +", "pneu", "antivol + pneu"],
	["vélo", "vélo", "2 vélo"],
	["pneu + 2 vélo, antivol rouge", "vélo", "pneu + 3 vélo, antivol rouge"],
	["2 VÉLO + pneu", "vélo", "3 VÉLO + pneu"],
	["velo", "vélo", "2 velo"],
	["2 chambres a air", "chambre à air", "3 chambres a air"],
])("« %s » + %s donne « %s »", (label, article, expected) => {
	expect(addArticle(label, article)).toBe(expected);
});
