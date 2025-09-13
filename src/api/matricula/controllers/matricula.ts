/**
 * matricula controller
 */

import { factories } from '@strapi/strapi';
import { errors } from '@strapi/utils';
const { ApplicationError } = errors;

interface CursoConMatriculas {
    id: number;
    capacidad_maxima?: number; // Con guion bajo, como en tu schema
    matriculas?: any[];
}

export default factories.createCoreController('api::matricula.matricula', ({ strapi }) => ({

    async matricular(ctx) {
        // 1. Obtenemos los datos con los NOMBRES CORRECTOS de tu schema
        const { FkCurso, FkEstudiante, periodoMatricula } = ctx.request.body;

        if (!FkCurso || !FkEstudiante || !periodoMatricula) {
            return ctx.badRequest('Se requiere FkCurso, FkEstudiante y periodoMatricula.');
        }

        // --- REGLA 1: Verificar duplicados ---
        const existingMatriculas = await strapi.entityService.findMany('api::matricula.matricula', {
            filters: {
                FkCurso: FkCurso,
                FkEstudiante: FkEstudiante,
                periodoMatricula: periodoMatricula,
            },
        });

        if (existingMatriculas.length > 0) {
            throw new ApplicationError('Este estudiante ya está matriculado en este curso para el periodo especificado.');
        }

        // --- REGLA 2: Verificar cupos ---
        const curso = await strapi.entityService.findOne('api::curso.curso', FkCurso, {
            populate: { matriculas: true },
        });

        if (!curso) {
            return ctx.notFound('El curso especificado no existe.');
        }

        const cursoTipado = curso as CursoConMatriculas;
        const matriculasActuales = cursoTipado.matriculas?.length || 0;
        const capacidadMaxima = cursoTipado.capacidad_maxima || 0; // Con guion bajo

        if (matriculasActuales >= capacidadMaxima) {
            throw new ApplicationError('El curso ha alcanzado su capacidad máxima.');
        }

        // --- Creación de la matrícula ---
        const nuevaMatricula = await strapi.entityService.create('api::matricula.matricula', {
            data: {
                fechaMatricula: new Date(),
                FkCurso: FkCurso,
                FkEstudiante: FkEstudiante,
                periodoMatricula: periodoMatricula,
                publishedAt: new Date(),
            },
        });

        return { data: nuevaMatricula };
    }
}));
