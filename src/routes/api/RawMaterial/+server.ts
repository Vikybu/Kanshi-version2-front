
import { json } from '@sveltejs/kit';
import type { RequestHandler } from './$types';
import { env } from '$env/dynamic/private';

export const GET: RequestHandler = async ({ fetch }) => {
    try {
        const response = await fetch(
            `${env.API_URL}/api/RawMaterial`
        );

        // On récupère la réponse brute
        const responseText = await response.text();

        console.log('STATUS:', response.status);
        console.log('RESPONSE:', responseText);

        if (!response.ok) {
            return json(
                { message: responseText || 'Erreur API ASP.NET Core' },
                { status: response.status }
            );
        }

        // Vérifier que la réponse contient quelque chose
        if (!responseText) {
            return json(
                { message: 'La réponse de l’API est vide' },
                { status: 502 }
            );
        }

        const data = JSON.parse(responseText);

        return json(data);

    } catch (error) {
        console.error('Erreur API:', error);

        return json(
            { message: 'Impossible de contacter le serveur' },
            { status: 500 }
        );
    }
};
