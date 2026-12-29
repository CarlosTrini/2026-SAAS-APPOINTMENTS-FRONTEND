
import type { HeadquarterClosure, Headquarters } from "@/types/headquarters";
import type { CreateHeadquarterClosurePayload } from "@/types/apiTypes";

// FAKE DATA
import { mockDelay, mockHeadquarterClosures, mockHeadquarters } from "@/utils/fakeData";
import { AddUpdateHeadquartersData } from "../schemas/AddUpdateHeadquartersSchema";
import { getDateInfo } from "@/utils/dates";
import { apiClient } from "@/lib/axios";
import { catchErrorsMsg } from "@/lib/api/catchErrorsMsg";

export const HeadquartersActionService = {

    //✅usando api
    getAllHqByIdOrg: async (idOrg: string): Promise<Headquarters[]> => {

        try {
            const response = await apiClient.get('/headquarters');
            if (!idOrg) throw new Error('El id de la organización es necesario');
            return response.data?.docs || [];

        } catch (error) {
            catchErrorsMsg(error, 'No se pudieron obtener las sedes')
        }
    },

    //✅usando api
    getHqsById: async (idHq: string): Promise<Headquarters> => {
        try {
            const response = await apiClient.get(`/headquarters/${idHq}`);
            return response.data;
        } catch (error) {
            catchErrorsMsg(error, 'No se pudo obtener la sede');
        }
    },

    //✅usando api
    updateHeadquarter: async (hq: AddUpdateHeadquartersData) => {
        try {

            if (!hq || !hq.id) {
                throw new Error('El id de la sede es necesario');
            }

            // no los recibe el back... updatedAt se actualiza solo al actualizar y la bd...
            delete hq.createdAt;
            delete hq.updatedAt;
            const response = await apiClient.patch(`/headquarters/${hq.id}`, hq);


        } catch (error) {
            catchErrorsMsg(error, 'No se pudo actualizar la sede');
        }
    },

    //✅usando api
    createHeadquarter: async (hq: AddUpdateHeadquartersData) => {
        try {
            const response = await apiClient.post('/headquarters', hq);
        } catch (error) {
            catchErrorsMsg(error, 'No se pudo registrar la sede')
        }
    },

    //✅usando api
    deleteHeadquarter: async function (idHq: string = '') {
        try {
            if (!idHq) throw new Error('No se recibió id del personal o sede');

            const response = await apiClient.delete(`/headquarters/${idHq}`);

            return mockHeadquarters;
        } catch (error) {
            catchErrorsMsg(error, 'No se pudo eliminar la sede');
        }
    },

    //✅usando api
    getHeadquarterClosures: async function (idHeadquarter: string): Promise<HeadquarterClosure[]> {
        try {
            if (!idHeadquarter) throw new Error('El id de la sede es necesario');
            const response = await apiClient.get(`/headquarters/${idHeadquarter}/closures`);
            return response.data;
        } catch (error) {
            catchErrorsMsg(error, "No se pudo obtener los cierres especiales de la sede");
        }
    },

    //✅usando api
    createHeadquarterClosure: async function (
        data: CreateHeadquarterClosurePayload
    ): Promise<HeadquarterClosure> {
        try {
            const { idHeadquarter, ...payload } = data;
            const response = await apiClient.post<HeadquarterClosure>(
                `/headquarters/${idHeadquarter}/closures`,
                payload
            );
            return response.data;
        } catch (error) {
            catchErrorsMsg(error, "No se pudo registrar el cierre de la sede");
        }
    },

    //✅usando api
    deleteHeadquarterClosure: async function (idHq: string, idClosure: string): Promise<void> {
        try {
            if (!idClosure || !idHq) throw new Error('El id de la sede es necesario');
            const response = await apiClient.delete(`/headquarters/${idHq}/closures/${idClosure}`);
            return response.data;
        } catch (error) {
            catchErrorsMsg(error, "No se pudo obtener los cierres especiales de la sede");
        }

    },

}