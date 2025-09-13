/**
 * Ruta personalizada para matrículas
 */

export default {
    routes: [
        {
            method: 'POST',
            path: '/matricular', // La URL será /api/matricular
            handler: 'matricula.matricular', // Llama a la función 'matricular' en el controller de matricula
            config: {
                // Aquí podrías añadir políticas de seguridad si quisieras
            },
        },
    ],
};


// Controlares personalizados para