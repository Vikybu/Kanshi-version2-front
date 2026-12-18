import { json } from '@sveltejs/kit';
import type { RequestHandler } from './$types';
import { env } from '$env/dynamic/private';

export const POST: RequestHandler = async ({ request, cookies, fetch }) => {
	try {
		const token = cookies.get('kanshi_token');

		if (!token) {
			return json({ message: 'Vous devez être connecté pour créer un OF.' }, { status: 401 });
		}

		const {
			productionOrderNumber,
			machineId,
			usersId,
			finalProductId,
			rawMaterialId,
			rawMaterialQuantity,
			finalProductQuantity,
			startTime,
			endTime
		} = await request.json();

		// Vérification des données obligatoires
		if (
			!productionOrderNumber ||
			!machineId ||
			!usersId ||
			!finalProductId ||
			!rawMaterialId ||
			!rawMaterialQuantity ||
			!finalProductQuantity ||
			!startTime ||
			!endTime
		) {
			return json({ message: 'Certaines données obligatoires sont manquantes.' }, { status: 400 });
		}

		const response = await fetch(`${env.API_URL}/api/ProductionOrder`, {
			method: 'POST',
			headers: {
				'Content-Type': 'application/json',
				Authorization: `Bearer ${token}`
			},
			body: JSON.stringify({
				productionOrderNumber,
				machineId,
				usersId,
				finalProductId,
				rawMaterialId,
				rawMaterialQuantity,
				finalProductQuantity,
				startTime,
				endTime
			})
		});

		const responseText = await response.text();

		let data;
		try {
			data = JSON.parse(responseText);
		} catch {
			data = { message: responseText };
		}

		if (!response.ok) {
			console.error('Erreur backend :', response.status, data);

			return json(
				{
					message: data.message || "Erreur lors de la création de l'OF."
				},
				{ status: response.status }
			);
		}

		return json(
			{
				message: "L'ordre de fabrication a bien été créé !",
				data
			},
			{ status: 201 }
		);
	} catch (error) {
		console.error("Erreur pendant la création de l'OF :", error);

		return json({ message: 'Impossible de contacter le serveur backend.' }, { status: 500 });
	}
};
