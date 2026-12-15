/** Fabrique le lanceur des étapes de confort d'un script : si l'une échoue, les suivantes continuent. */
export function createOptionally(scriptName: string) {
	function optionally(step: () => void): void;
	function optionally(step: () => Promise<void>): Promise<void>;
	function optionally(step: () => void | Promise<void>): void | Promise<void> {
		const onError = (error: unknown) =>
			console.warn(`[poto] ${scriptName}, étape ${step.name} ignorée :`, error);
		try {
			const result = step();
			if (result instanceof Promise) {
				return result.catch(onError);
			}
			return result;
		} catch (error) {
			onError(error);
		}
	}

	return optionally;
}
