import { apiClient } from "@/lib/axios";
import { catchErrorsMsg } from "@/lib/api/catchErrorsMsg";
import { makePagination } from "@/lib/api/paginationApi";
import type { Client } from "@/types/systemTypes";
import type {
    AppointmentDetailEnriched,
    ClientHistoryEnriched,
    ClientHistoryPayload,
    ClientMetrics,
    ClientPayload,
    ResponseDataPaginated,
} from "@/types/apiTypes";

type RawClientHistory = ClientHistoryEnriched & {
    attachments?: Array<{ fileUrl: string }>;
};

// Normaliza attachments[] del backend -> images[] para compatibilidad con ClientProfile
const normalizeHistoryItem = (item: RawClientHistory): ClientHistoryEnriched => ({
    ...item,
    images:
        item.images ??
        (item.attachments ? item.attachments.map((att) => att.fileUrl) : []),
});

// Construye body estrictamente permitido por CreateClientDto / UpdateClientDto (forbidNonWhitelisted)
const buildClientDtoBody = (data: ClientPayload): Record<string, unknown> => ({
    name: data.name.trim(),
    lastName: data.lastName.trim(),
    phone: data.phone.trim(),
    email: data.email?.trim() ?? "",
    whatsapp: data.whatsapp?.trim() ?? "",
    birthDate: data.birthDate?.trim() ?? "",
    notes: data.notes?.trim() ?? "",
    status: data.status || "active",
    ...(data.preferredHeadquarterId ? { idHeadquarter: data.preferredHeadquarterId } : {}),
    tags: data.tags || [],
});

export const ClientsActionService = {
    getAllClients: async function (
        page: number = 1,
        limit: number = 10,
        _idOrg?: string
    ): Promise<ResponseDataPaginated<Client>> {
        try {
            const response = await apiClient.get<ResponseDataPaginated<Client>>("/clients", {
                params: { page, limit },
            });
            return response.data;
        } catch (error) {
            catchErrorsMsg(error, "No se pudo obtener el listado de clientes");
        }
    },

    getClientById: async function (id: string): Promise<Client> {
        try {
            if (!id) throw new Error("El id del cliente es necesario");
            const response = await apiClient.get<Client>(`/clients/${id}`);
            return response.data;
        } catch (error) {
            catchErrorsMsg(error, "No se pudo obtener el perfil del cliente");
        }
    },

    // Nota: el backend aún no expone GET /clients/metrics; se derivan desde GET /clients
    getClientMetrics: async function (_idOrg?: string): Promise<ClientMetrics> {
        try {
            const response = await apiClient.get<ResponseDataPaginated<Client>>("/clients", {
                params: { page: 1, limit: 100 },
            });
            const docs = response.data.docs || [];
            const total = response.data.totalDocs ?? docs.length;
            const active = docs.filter((c) => c.status === "active").length;
            const inactive = docs.filter((c) => c.status === "inactive").length;
            const blocked = docs.filter((c) => c.status === "blocked").length;
            const withNoShows = docs.filter((c) => (c.noShowCount || 0) > 0).length;

            return {
                total,
                active,
                inactive,
                blocked,
                withNoShows,
                activePercentage: total > 0 ? Math.round((active / total) * 100) : 0,
            };
        } catch (error) {
            catchErrorsMsg(error, "No se pudieron obtener las métricas de clientes");
        }
    },

    getClientHistory: async function (
        idClient: string,
        page: number = 1,
        limit: number = 5
    ): Promise<ResponseDataPaginated<ClientHistoryEnriched>> {
        try {
            if (!idClient) throw new Error("El id del cliente es necesario");
            const response = await apiClient.get<RawClientHistory[]>(
                `/clients/${idClient}/history`
            );
            const normalized = (response.data || []).map(normalizeHistoryItem);
            return makePagination<ClientHistoryEnriched>({
                items: normalized,
                page,
                limit,
            });
        } catch (error) {
            catchErrorsMsg(error, "No se pudo obtener el expediente del cliente");
        }
    },

    getAppointmentDetailById: async function (
        idAppointment: string
    ): Promise<AppointmentDetailEnriched> {
        try {
            if (!idAppointment) throw new Error("El id de la cita es necesario");
            const response = await apiClient.get<AppointmentDetailEnriched>(
                `/appointments/${idAppointment}`
            );
            return response.data;
        } catch (error) {
            catchErrorsMsg(error, "No se pudo obtener el detalle de la cita vinculada");
        }
    },

    createClient: async function (clientData: ClientPayload): Promise<Client> {
        try {
            if (!clientData) throw new Error("No se recibió la información del cliente");
            const response = await apiClient.post<Client>(
                "/clients",
                buildClientDtoBody(clientData)
            );
            return response.data;
        } catch (error) {
            catchErrorsMsg(error, "No se pudo registrar el cliente");
        }
    },

    updateClient: async function (clientUpdated: ClientPayload): Promise<Client> {
        try {
            if (!clientUpdated || !clientUpdated.id) {
                throw new Error("No se recibió el id o los datos del cliente");
            }
            const response = await apiClient.patch<Client>(
                `/clients/${clientUpdated.id}`,
                buildClientDtoBody(clientUpdated)
            );
            return response.data;
        } catch (error) {
            catchErrorsMsg(error, "No se pudo actualizar el cliente");
        }
    },

    deleteClient: async function (idClient: string = ""): Promise<void> {
        try {
            if (!idClient) throw new Error("No se recibió el id del cliente");
            await apiClient.delete(`/clients/${idClient}`);
        } catch (error) {
            catchErrorsMsg(error, "No se pudo eliminar el cliente");
        }
    },

    getOrgTags: async function (_idOrg?: string): Promise<string[]> {
        try {
            const response = await apiClient.get<Array<string | { name: string }>>(
                "/clients/tags"
            );
            return (response.data || []).map((tag) =>
                typeof tag === "string" ? tag : tag.name
            );
        } catch (error) {
            catchErrorsMsg(error, "No se pudieron obtener las etiquetas");
        }
    },

    addClientHistory: async function (
        entry: ClientHistoryPayload
    ): Promise<ClientHistoryEnriched> {
        try {
            if (!entry || !entry.idClient) {
                throw new Error("La información del expediente es requerida");
            }

            const attachments = (entry.images || []).map((fileUrl, index) => ({
                fileUrl,
                sortOrder: index,
            }));

            const response = await apiClient.post<RawClientHistory>(
                `/clients/${entry.idClient}/history`,
                {
                    idHeadquarter: entry.idHeadquarter,
                    ...(entry.idStaff ? { idStaff: entry.idStaff } : {}),
                    ...(entry.idAppointment ? { idAppointment: entry.idAppointment } : {}),
                    ...(entry.idService ? { idService: entry.idService } : {}),
                    title: entry.title.trim(),
                    description: entry.description.trim(),
                    notes: entry.notes?.trim() ?? "",
                    nextVisitRecommendation: entry.nextVisitRecommendation?.trim() ?? "",
                    ...(entry.performedAt ? { performedAt: entry.performedAt } : {}),
                    ...(attachments.length > 0 ? { attachments } : {}),
                }
            );
            return normalizeHistoryItem(response.data);
        } catch (error) {
            catchErrorsMsg(error, "No se pudo guardar el registro en el expediente");
        }
    },

    deleteClientHistory: async function (
        idClient: string,
        historyId: string
    ): Promise<void> {
        try {
            if (!idClient || !historyId) {
                throw new Error("El id del cliente y del registro son requeridos");
            }
            await apiClient.delete(`/clients/${idClient}/history/${historyId}`);
        } catch (error) {
            catchErrorsMsg(error, "No se pudo eliminar el registro del expediente");
        }
    },
};
