/**
 * Enchaîne une tâche qui prend du temps et ce qu'on fait de son résultat, mais seulement pour
 * la dernière demande : une réponse arrivée après une demande plus récente est écartée. Sans
 * ça, un réseau lent afficherait la réponse d'hier par-dessus celle d'aujourd'hui.
 *
 * Le nom vient de redux-saga ; RxJS appelle le même geste `switchMap`.
 */
export function takeLatest<A, R>(
	task: (arg: A) => Promise<R>,
	onLatest: (result: R) => void,
): (arg: A) => Promise<void> {
	let latestCall: symbol | undefined;

	return async function runLatest(arg) {
		const call = Symbol();
		latestCall = call;

		const result = await task(arg);
		const isOutdated = latestCall !== call;
		if (isOutdated) return;

		onLatest(result);
	};
}
