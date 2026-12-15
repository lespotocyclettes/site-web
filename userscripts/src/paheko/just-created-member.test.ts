import { afterEach, expect, it } from "vitest";
import {
	isMemberJustCreated,
	markMemberCreation,
} from "./just-created-member.ts";

afterEach(() => {
	sessionStorage.clear();
});

it("ne reconnaît la création qu'une fois, sur la page qui suit l'envoi", () => {
	const form = document.createElement("form");
	markMemberCreation(form);
	form.dispatchEvent(new Event("submit"));

	expect(isMemberJustCreated()).toBe(true);
	expect(isMemberJustCreated()).toBe(false);
});

it("oublie un envoi raté quand le formulaire de création se réaffiche", () => {
	const failedForm = document.createElement("form");
	markMemberCreation(failedForm);
	failedForm.dispatchEvent(new Event("submit"));

	markMemberCreation(document.createElement("form"));

	expect(isMemberJustCreated()).toBe(false);
});
