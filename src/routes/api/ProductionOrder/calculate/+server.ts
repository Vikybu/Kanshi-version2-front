import { json } from '@sveltejs/kit';
import type { RequestHandler } from './$types';
import { env } from '$env/dynamic/private';

export const POST: RequestHandler = async ({ request, fetch }) => {
	try {
		const data = await request.json();

		const response = await fetch(`${env.API_URL}/api/ProductionOrder/calculate`, {
			method: 'POST',
			headers: {
				'Content-Type': 'application/json'
			},
			body: JSON.stringify(data)
		});

		// On récupère la réponse sous forme de texte
		const responseText = await response.text();

		console.log('Statut backend :', response.status);
		console.log('Réponse backend :', responseText);

		// Si le backend ne renvoie aucun contenu
		if (!responseText) {
			return json(
				{ message: 'Le backend a renvoyé une réponse vide.' },
				{ status: response.status || 502 }
			);
		}

		// Conversion en JSON
		let result;

		try {
			result = JSON.parse(responseText);
		} catch {
			return json(
				{
					message: 'La réponse du backend n’est pas un JSON valide.',
					details: responseText
				},
				{ status: 502 }
			);
		}

		return json(result, { status: response.status });
	} catch (error) {
		console.error('Erreur API .NET :', error);

		return json({ message: 'Impossible de contacter le serveur .NET.' }, { status: 500 });
	}
};
