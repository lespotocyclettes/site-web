import { expect, it } from "vitest";
import { readMemberNumber } from "./fetchMemberNumber.ts";

// Extrait de la fiche d'un membre de la préprod, espaces compris.
const MEMBER_PAGE = `
	<dl class="describe">
		<dt>Catégorie</dt>
		<dd>Membres actifs</dd>
		<dt>
			Numéro de membre
		</dt>
		<dd>
			26013109
		</dd>
	</dl>`;

it("lit le numéro de membre sur la fiche", () => {
	expect(readMemberNumber(MEMBER_PAGE)).toBe("26013109");
});
