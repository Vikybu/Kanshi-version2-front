export async function login(registrationNumber: string, password: string) {
	const response = await fetch('/api/auth/login', {
		method: 'POST',
		headers: {
			'Content-Type': 'application/json'
		},
		body: JSON.stringify({
			registrationNumber,
			password
		})
	});

	const responseText = await response.text();

	console.log("Réponse brute de l'API :", responseText);

	let data;

	try {
		data = JSON.parse(responseText);
	} catch {
		throw new Error("L'API a renvoyé une réponse qui n'est pas du JSON : " + responseText);
	}
	if (!response.ok) {
		throw new Error(data.message || 'Erreur lors de la connexion');
	}

	return data;
}
