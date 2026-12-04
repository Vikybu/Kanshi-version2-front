
import { json } from '@sveltejs/kit';
import type { RequestHandler } from './$types';
import { env } from '$env/dynamic/private';

export const POST: RequestHandler = async ({
    request,
    cookies,
    fetch
}) => {
    try {
        const token = cookies.get('kanshi_token');

        if (!token) {
            return json(
                { message: `Vous devez être connecté en tant qu'admin pour créer un OF.` },
                { status: 401 }
            );
        }

        const {
            reference,
            machine,
            rawMaterial,
            rawMaterialQuantity,
            finalProduct,
            finalProductQuantity,
            startTime
        } = await request.json();

        const response = await fetch(`${env.API_URL}/api/OF`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${token}`
            },
            body: JSON.stringify({
                reference,
                machine,
                rawMaterial,
                rawMaterialQuantity,
                finalProduct,
                finalProductQuantity,
                startTime
            })
        });

        const data = await response.json();

        if (!response.ok) {
            return json(
                {
                    message: data.message || "Erreur lors de la création de l'OF"
                },
                { status: response.status }
            );
        }

        return json(data, { status: response.status });

    } catch (error) {
        console.error("Erreur pendant la création de l'OF :", error);

        return json(
            { message: "Impossible de contacter le serveur backend." },
            { status: 500 }
        );
    }
};
