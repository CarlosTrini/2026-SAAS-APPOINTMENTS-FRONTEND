
import type { HeadquarterClosure, Headquarters } from "@/types/headquarters";
import type { CreateHeadquarterClosurePayload } from "@/types/apiTypes";

// FAKE DATA
import { mockDelay, mockHeadquarterClosures, mockHeadquarters } from "@/utils/fakeData";
import { AddUpdateHeadquartersData } from "../schemas/AddUpdateHeadquartersSchema";
import { getDateInfo } from "@/utils/dates";
import { apiClient } from "@/lib/axios";
import { catchErrorsMsg } from "@/lib/api/catchErrorsMsg";

export const HeadquartersActionService = {

    getAllHqByIdOrg: async (idOrg: string): Promise<Headquarters[]> => {

        try {
            await mockDelay();

            if (!idOrg) throw new Error('El id de la organización es necesario');

            const hqsFounded = mockHeadquarters.filter(hq => hq.idOrganization == idOrg);

            if (!hqsFounded) throw new Error('No se encontro la sede con el id proporcionado')

            return hqsFounded;

        } catch (error) {
            console.error('getHqByIdOrg', error)
            throw error;
        }
    },

    getHqsById: async (idHq: string): Promise<Headquarters> => {
        try {
            const response = await apiClient.get(`/headquarters/${idHq}`);
            return response.data;

            // await mockDelay();

            // if (!idHq) {
            //     throw new Error('El id de la sede es necesario')
            // }

            // const sedeFounded = mockHeadquarters.find(hq => idHq == hq.id);

            // if (!sedeFounded) throw new Error('No se encontro la sede con el id proporcionado')

            // return sedeFounded;

        } catch (error) {
            catchErrorsMsg(error, 'No se pudo obtener la sede');
        }
    },

    updateHeadquarter: async (hq: AddUpdateHeadquartersData) => {
        try {

            await mockDelay();
            hq.updatedAt = getDateInfo().iso;


            if (!hq || !hq.id) {
                throw new Error('El id de la sede es necesario');
            }

            const sedeFounded = mockHeadquarters.find(item => item.id == hq.id);

            if (!sedeFounded) throw new Error('No se encontro la sede con el id proporcionado');

            return { ...sedeFounded, ...hq };

        } catch (error) {
            console.error('update hq', error);
            throw error;
        }
    },

    createHeadquarter: async (hq: AddUpdateHeadquartersData) => {
        try {

            await mockDelay();

            if (!hq) {
                throw new Error('No se recibió la información de la sede');
            }

            const newHeadquarter: AddUpdateHeadquartersData = {
                ...hq,
                id: crypto.randomUUID(),
                createdAt: getDateInfo().iso,
                updatedAt: getDateInfo().iso,
            };

            return newHeadquarter;

        } catch (error) {
            console.error('create hq', error);
            throw error;
        }
    },
    deleteHeadquarter: async function (idHq: string = '') {
        try {

            await mockDelay();
            // if (!idHq) throw new Error('No se recibió id del personal o sede');



            return mockHeadquarters;
        } catch (error) {
            console.error('update staff ==>', error);
            throw error;
        }
    },

    getHeadquarterClosures: async function (idHeadquarter: string): Promise<HeadquarterClosure[]> {
        await mockDelay(200);
        return mockHeadquarterClosures
            .filter((c) => c.idHeadquarter === idHeadquarter)
            .sort((a, b) => new Date(b.startsAt).getTime() - new Date(a.startsAt).getTime());
    },

    createHeadquarterClosure: async function (
        payload: CreateHeadquarterClosurePayload
    ): Promise<HeadquarterClosure> {
        await mockDelay(300);
        if (new Date(payload.endsAt) <= new Date(payload.startsAt)) {
            throw new Error("La fecha de fin debe ser posterior a la de inicio");
        }
        const now = getDateInfo().iso;
        const entry: HeadquarterClosure = {
            ...payload,
            id: crypto.randomUUID(),
            createdAt: now,
            updatedAt: now,
        };
        mockHeadquarterClosures.unshift(entry);
        return entry;
    },

    deleteHeadquarterClosure: async function (idClosure: string): Promise<void> {
        await mockDelay(200);
        const idx = mockHeadquarterClosures.findIndex((c) => c.id === idClosure);
        if (idx !== -1) {
            mockHeadquarterClosures.splice(idx, 1);
        }
    },

}