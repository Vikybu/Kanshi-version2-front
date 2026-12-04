
import { redirect } from '@sveltejs/kit';
import type { LayoutServerLoad } from './$types';
import { env } from '$env/dynamic/private';

export const load: LayoutServerLoad = async ({ cookies, fetch }) => {
    const token = cookies.get('kanshi_token');

    // Vérification de la présence du token
    if (!token) {
        throw redirect(303, '/login');
    }

    try {
        // Vérification du token auprès du backend
        const response = await fetch(`${env.API_URL}/api/auth/me`, {
            headers: {
                Authorization: `Bearer ${token}`
            }
        });

        if (!response.ok) {
            cookies.delete('kanshi_token', { path: '/' });
            throw redirect(303, '/login');
        }

        const user = await response.json();

        // Vérification du rôle
        if (user.role?.toLowerCase() !== 'admin') {
            throw redirect(303, '/login');
        }

        // Utilisateur autorisé
        return {
            user
        };

    } catch (error) {
        // Ne pas intercepter les redirections SvelteKit
        if (error && typeof error === 'object' && 'status' in error) {
            throw error;
        }

        console.error('Erreur lors de la vérification du token :', error);

        throw redirect(303, '/login');
    }
};
