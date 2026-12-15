// `sessionStorage` est propre à l'onglet : la marque ne passe pas d'un poste ou d'un onglet à
// l'autre, et disparaît quand on le ferme.
const MEMBER_CREATION_KEY = "poto:adhesion:member-just-created";

/**
 * Marque l'envoi du formulaire de création. Une marque restée d'un essai raté s'efface
 * d'abord : Paheko réaffiche ce formulaire quand la création échoue.
 */
export function markMemberCreation(form: HTMLFormElement) {
	sessionStorage.removeItem(MEMBER_CREATION_KEY);
	form.addEventListener("submit", () => {
		sessionStorage.setItem(MEMBER_CREATION_KEY, "1");
	});
}

/** Vrai sur la première page vue après la création d'un membre, faux ensuite. */
export function isMemberJustCreated(): boolean {
	const isMarked = sessionStorage.getItem(MEMBER_CREATION_KEY) !== null;
	sessionStorage.removeItem(MEMBER_CREATION_KEY);
	return isMarked;
}
