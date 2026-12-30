import { apiClient } from "@/lib/axios";
import { catchErrorsMsg } from "@/lib/api/catchErrorsMsg";
import type { Staff, StaffTimeOff } from "@/types/systemTypes";
import type { StaffMetrics } from "../types/index";
import type { AddUpdateStaffData } from "../schemas/AddUpdateStaffSchema";
import type { CreateStaffTimeOffPayload, ResponseDataPaginated } from "@/types/apiTypes";

// Normaliza StaffResponseDto del backend (imageUrl -> image) para compatibilidad con la UI actual
const normalizeStaffResponse = (
    raw: Staff & { imageUrl?: string | null }
): Staff => ({
    ...raw,
    image: raw.image ?? raw.imageUrl ?? undefined,
});

// Construye body estrictamente permitido por CreateStaffDto / UpdateStaffDto (forbidNonWhitelisted)
const buildStaffDtoBody = (data: AddUpdateStaffData): Record<string, unknown> => {
    const body: Record<string, unknown> = {
        name: data.name.trim(),
        lastName: data.lastName.trim(),
        email: data.email.trim(),
        phone: data.phone.trim(),
        role: data.role,
        status: data.status,
        jobPosition: data.jobPosition.trim(),
        imageUrl: data.image?.trim() ?? "",
        emergencyContactName: data.emergencyContactName?.trim() ?? "",
        emergencyContactPhone: data.emergencyContactPhone?.trim() ?? "",
        street: data.street.trim(),
        city: data.city.trim(),
        state: data.state.trim(),
        zipCode: data.zipCode.trim(),
        countryCode: data.countryCode,
        idHeadquarters: data.idHeadquarters,
        permissions: data.permissions,
        schedules: data.schedules.map((s) => ({
            dayOfWeek: s.dayOfWeek,
            isActive: s.isActive,
            startTime: s.startTime,
            endTime: s.endTime,
            ...(s.breakStartTime ? { breakStartTime: s.breakStartTime } : {}),
            ...(s.breakEndTime ? { breakEndTime: s.breakEndTime } : {}),
        })),
    };

    if (data.password?.trim()) {
        body.password = data.password.trim();
    }

    return body;
};

export const StaffActionService = {
    getAllStaff: async function (
        page: number = 1,
        limit: number = 10,
        idHq?: string
    ): Promise<ResponseDataPaginated<Staff>> {
        try {
            const response = await apiClient.get<
                ResponseDataPaginated<Staff & { imageUrl?: string | null }>
            >("/staff", {
                params: {
                    page,
                    limit,
                    ...(idHq ? { idHeadquarter: idHq } : {}),
                },
            });

            return {
                ...response.data,
                docs: (response.data.docs || []).map(normalizeStaffResponse),
            };
        } catch (error) {
            catchErrorsMsg(error, "No se pudo obtener el listado de personal");
        }
    },

    getStaffById: async function (id: string): Promise<Staff> {
        try {
            if (!id) throw new Error("El id del personal es necesario");
            const response = await apiClient.get<Staff & { imageUrl?: string | null }>(
                `/staff/${id}`
            );
            return normalizeStaffResponse(response.data);
        } catch (error) {
            catchErrorsMsg(error, "No se pudo obtener la información del colaborador");
        }
    },

    getStaffMetrics: async function (_idHq?: string): Promise<StaffMetrics> {
        try {
            const response = await apiClient.get<
                StaffMetrics & {
                    active?: number;
                    inactive?: number;
                    onLeave?: number;
                }
            >("/staff/metrics");

            const data = response.data;
            // Si el backend ya devuelve el shape anidado de StaffMetrics, retornarlo directo
            if (data.status && data.staffActive) {
                return data;
            }

            // Adaptador si el backend devuelve métricas planas { total, active, inactive, onLeave }
            const total = data.total ?? 0;
            const active = data.active ?? 0;
            return {
                total,
                status: {
                    active,
                    inactive: data.inactive ?? 0,
                    leave: data.onLeave ?? 0,
                    dayOff: 0,
                },
                staffActive: {
                    percentaje: total > 0 ? Math.round((active / total) * 100) : 0,
                },
            };
        } catch (error) {
            catchErrorsMsg(error, "No se pudieron obtener las métricas de personal");
        }
    },

    getStaffTimeOff: async function (idStaff: string): Promise<StaffTimeOff[]> {
        try {
            if (!idStaff) throw new Error("El id del colaborador es necesario");
            const response = await apiClient.get<StaffTimeOff[]>(
                `/staff/${idStaff}/time-off`
            );
            return response.data;
        } catch (error) {
            catchErrorsMsg(error, "No se pudieron obtener las ausencias del colaborador");
        }
    },

    createStaffTimeOff: async function (
        payload: CreateStaffTimeOffPayload
    ): Promise<StaffTimeOff> {
        try {
            if (!payload.idStaff) throw new Error("El id del colaborador es necesario");
            const response = await apiClient.post<StaffTimeOff>(
                `/staff/${payload.idStaff}/time-off`,
                {
                    type: payload.type,
                    startsAt: payload.startsAt,
                    endsAt: payload.endsAt,
                    reason: payload.reason?.trim() || undefined,
                }
            );
            return response.data;
        } catch (error) {
            catchErrorsMsg(error, "No se pudo registrar la ausencia");
        }
    },

    deleteStaffTimeOff: async function (
        idStaff: string,
        idTimeOff: string
    ): Promise<void> {
        try {
            if (!idStaff || !idTimeOff) {
                throw new Error("El id del colaborador y de la ausencia son necesarios");
            }
            await apiClient.delete(`/staff/${idStaff}/time-off/${idTimeOff}`);
        } catch (error) {
            catchErrorsMsg(error, "No se pudo eliminar la ausencia");
        }
    },

    createStaff: async function (staffData: AddUpdateStaffData): Promise<Staff> {
        try {
            if (!staffData) throw new Error("No se recibió data del personal");
            const response = await apiClient.post<Staff & { imageUrl?: string | null }>(
                "/staff",
                buildStaffDtoBody(staffData)
            );
            return normalizeStaffResponse(response.data);
        } catch (error) {
            catchErrorsMsg(error, "No se pudo registrar al colaborador");
        }
    },

    updateStaff: async function (staffUpdated: AddUpdateStaffData): Promise<Staff> {
        try {
            if (!staffUpdated || !staffUpdated.id) {
                throw new Error("No se recibió el id o data del personal");
            }
            const response = await apiClient.patch<Staff & { imageUrl?: string | null }>(
                `/staff/${staffUpdated.id}`,
                buildStaffDtoBody(staffUpdated)
            );
            return normalizeStaffResponse(response.data);
        } catch (error) {
            catchErrorsMsg(error, "No se pudo actualizar al colaborador");
        }
    },

    deleteStaff: async function (idStaff: string = "", _idHq?: string): Promise<void> {
        try {
            if (!idStaff) throw new Error("No se recibió el id del colaborador");
            await apiClient.delete(`/staff/${idStaff}`);
        } catch (error) {
            catchErrorsMsg(error, "No se pudo eliminar al colaborador");
        }
    },
};
