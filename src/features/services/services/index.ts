import { apiClient } from "@/lib/axios";
import { catchErrorsMsg } from "@/lib/api/catchErrorsMsg";
import type { Service, ServiceCategory } from "@/types/systemTypes";
import type {
    CreateServiceCategoryPayload,
    ResponseDataPaginated,
    ServiceMetrics,
    ServicePayload,
} from "@/types/apiTypes";

type RawServiceResponse = Service & {
    isAvailable?: boolean;
    imageUrl?: string | null;
    categoryName?: string | null;
};

// Normaliza ServiceResponseDto del backend (isAvailable -> available, imageUrl -> image)
const normalizeServiceResponse = (raw: RawServiceResponse): Service => ({
    ...raw,
    available: raw.available ?? raw.isAvailable ?? true,
    image: raw.image ?? raw.imageUrl ?? undefined,
    category: raw.category ?? raw.categoryName ?? undefined,
});

// Construye body estrictamente permitido por CreateServiceDto / UpdateServiceDto (forbidNonWhitelisted)
const buildServiceDtoBody = (data: ServicePayload): Record<string, unknown> => ({
    name: data.name.trim(),
    description: data.description?.trim() ?? "",
    categoryId: data.categoryId || null,
    price: Number(data.price),
    discountPercent: Number(data.discountPercent ?? 0),
    durationMinutes: Number(data.durationMinutes),
    imageUrl: data.image?.trim() ?? "",
    isAvailable: Boolean(data.available),
    idHeadquarters: data.idHeadquarters || [],
    idStaff: data.idStaff || [],
    ...(data.priceOverrides ? { priceOverrides: data.priceOverrides } : {}),
});

export const ServicesActionService = {
    getAllServices: async function (
        page: number = 1,
        limit: number = 10,
        idHq?: string,
        _idOrg?: string
    ): Promise<ResponseDataPaginated<Service>> {
        try {
            const response = await apiClient.get<ResponseDataPaginated<RawServiceResponse>>(
                "/services",
                {
                    params: {
                        page,
                        limit,
                        ...(idHq ? { idHeadquarter: idHq } : {}),
                    },
                }
            );

            return {
                ...response.data,
                docs: (response.data.docs || []).map(normalizeServiceResponse),
            };
        } catch (error) {
            catchErrorsMsg(error, "No se pudo obtener el listado de servicios");
        }
    },

    getServiceById: async function (id: string): Promise<Service> {
        try {
            if (!id) throw new Error("El id del servicio es necesario");
            const response = await apiClient.get<RawServiceResponse>(`/services/${id}`);
            return normalizeServiceResponse(response.data);
        } catch (error) {
            catchErrorsMsg(error, "No se pudo obtener el detalle del servicio");
        }
    },

    getServiceCategories: async function (_idOrg?: string): Promise<ServiceCategory[]> {
        try {
            const response = await apiClient.get<ServiceCategory[]>("/services/categories");
            return response.data;
        } catch (error) {
            catchErrorsMsg(error, "No se pudieron obtener las categorías de servicios");
        }
    },

    createServiceCategory: async function (
        payload: CreateServiceCategoryPayload
    ): Promise<ServiceCategory> {
        try {
            const cleanName = payload.name.trim();
            if (!cleanName) throw new Error("Ingresa el nombre de la categoría");

            const response = await apiClient.post<ServiceCategory>("/services/categories", {
                name: cleanName,
            });
            return response.data;
        } catch (error) {
            catchErrorsMsg(error, "No se pudo crear la categoría");
        }
    },

    getServiceMetrics: async function (_idHq?: string): Promise<ServiceMetrics> {
        try {
            const response = await apiClient.get<ServiceMetrics>("/services/metrics");
            return response.data;
        } catch (error) {
            catchErrorsMsg(error, "No se pudieron obtener las métricas de servicios");
        }
    },

    createService: async function (serviceData: ServicePayload): Promise<Service> {
        try {
            if (!serviceData) throw new Error("No se recibió la información del servicio");
            const response = await apiClient.post<RawServiceResponse>(
                "/services",
                buildServiceDtoBody(serviceData)
            );
            return normalizeServiceResponse(response.data);
        } catch (error) {
            catchErrorsMsg(error, "No se pudo registrar el servicio");
        }
    },

    updateService: async function (serviceUpdated: ServicePayload): Promise<Service> {
        try {
            if (!serviceUpdated || !serviceUpdated.id) {
                throw new Error("No se recibió el id o los datos del servicio");
            }
            const response = await apiClient.patch<RawServiceResponse>(
                `/services/${serviceUpdated.id}`,
                buildServiceDtoBody(serviceUpdated)
            );
            return normalizeServiceResponse(response.data);
        } catch (error) {
            catchErrorsMsg(error, "No se pudo actualizar el servicio");
        }
    },

    deleteService: async function (
        idService: string = "",
        _idHq?: string
    ): Promise<void> {
        try {
            if (!idService) throw new Error("No se recibió el id del servicio");
            await apiClient.delete(`/services/${idService}`);
        } catch (error) {
            catchErrorsMsg(error, "No se pudo eliminar el servicio");
        }
    },
};
