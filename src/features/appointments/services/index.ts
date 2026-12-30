import { apiClient } from "@/lib/axios";
import { catchErrorsMsg } from "@/lib/api/catchErrorsMsg";
import type {
    AppointmentServiceItem,
    StatusAppointment,
} from "@/types/systemTypes";
import type {
    AddPaymentPayload,
    AppointmentEnriched,
    AppointmentMetrics,
    AppointmentPayload,
    ResponseDataPaginated,
} from "@/types/apiTypes";

type RawAppointmentResponse = AppointmentEnriched & {
    items?: AppointmentServiceItem[];
};

// Normaliza items[] del backend -> services[] para compatibilidad con la UI actual
const normalizeAppointment = (raw: RawAppointmentResponse): AppointmentEnriched => ({
    ...raw,
    services: raw.services ?? raw.items ?? [],
    payments: raw.payments ?? [],
});

const mapServicesToDtoItems = (services: AppointmentServiceItem[]) =>
    (services || []).map((item) => ({
        idService: item.idService,
        quantity: Number(item.quantity || 1),
        discountPercent: Number(item.discountPercent ?? 0),
    }));

export const AppointmentsActionService = {
    getAllAppointments: async function (
        page: number = 1,
        limit: number = 10,
        idHq?: string,
        _idOrg?: string
    ): Promise<ResponseDataPaginated<AppointmentEnriched>> {
        try {
            const response = await apiClient.get<
                ResponseDataPaginated<RawAppointmentResponse>
            >("/appointments", {
                params: {
                    page,
                    limit,
                    ...(idHq ? { idHeadquarter: idHq } : {}),
                },
            });

            return {
                ...response.data,
                docs: (response.data.docs || []).map(normalizeAppointment),
            };
        } catch (error) {
            catchErrorsMsg(error, "No se pudo obtener el listado de citas");
        }
    },

    getAppointmentsCalendar: async function (
        idHq?: string,
        _idOrg?: string,
        idStaff?: string
    ): Promise<AppointmentEnriched[]> {
        try {
            const response = await apiClient.get<
                ResponseDataPaginated<RawAppointmentResponse>
            >("/appointments", {
                params: {
                    page: 1,
                    limit: 100,
                    ...(idHq ? { idHeadquarter: idHq } : {}),
                    ...(idStaff ? { idStaff } : {}),
                },
            });
            return (response.data.docs || []).map(normalizeAppointment);
        } catch (error) {
            catchErrorsMsg(error, "No se pudieron obtener las citas del calendario");
        }
    },

    getAppointmentMetrics: async function (
        idHq?: string,
        _idOrg?: string
    ): Promise<AppointmentMetrics> {
        try {
            const response = await apiClient.get<AppointmentMetrics>(
                "/appointments/metrics",
                {
                    params: {
                        ...(idHq ? { idHeadquarter: idHq } : {}),
                    },
                }
            );
            return response.data;
        } catch (error) {
            catchErrorsMsg(error, "No se pudieron obtener las métricas de citas");
        }
    },

    createAppointment: async function (
        payload: AppointmentPayload
    ): Promise<AppointmentEnriched> {
        try {
            if (!payload) throw new Error("No se recibió la información de la cita");

            const response = await apiClient.post<RawAppointmentResponse>("/appointments", {
                idHeadquarter: payload.idHeadquarter,
                idClient: payload.idClient,
                idStaff: payload.idStaff,
                startAt: payload.startAt,
                endAt: payload.endAt ?? null,
                source: payload.source || "admin",
                discountPercent: Number(payload.discountPercent ?? 0),
                notes: payload.notes?.trim() ?? "",
                rescheduledFromId: payload.rescheduledFromId ?? null,
                items: mapServicesToDtoItems(payload.services),
            });

            const created = normalizeAppointment(response.data);

            // Si se capturó un anticipo al agendar, registrarlo en /appointments/:id/payments
            if (payload.initialPaymentAmount && payload.initialPaymentAmount > 0) {
                const paymentRes = await apiClient.post<RawAppointmentResponse>(
                    `/appointments/${created.id}/payments`,
                    {
                        kind: "payment",
                        method: payload.initialPaymentMethod || "cash",
                        amount: Number(payload.initialPaymentAmount),
                        notes: "Pago inicial al agendar",
                    }
                );
                return normalizeAppointment(paymentRes.data);
            }

            return created;
        } catch (error) {
            catchErrorsMsg(error, "No se pudo agendar la cita");
        }
    },

    updateAppointment: async function (
        payload: AppointmentPayload
    ): Promise<AppointmentEnriched> {
        try {
            if (!payload?.id) throw new Error("El id de la cita es requerido");

            const response = await apiClient.patch<RawAppointmentResponse>(
                `/appointments/${payload.id}`,
                {
                    idStaff: payload.idStaff,
                    startAt: payload.startAt,
                    endAt: payload.endAt ?? null,
                    discountPercent: Number(payload.discountPercent ?? 0),
                    notes: payload.notes?.trim() ?? "",
                    items: mapServicesToDtoItems(payload.services),
                }
            );
            return normalizeAppointment(response.data);
        } catch (error) {
            catchErrorsMsg(error, "No se pudo actualizar la cita");
        }
    },

    updateAppointmentStatus: async function (
        idAppointment: string,
        status: StatusAppointment,
        cancellationReason?: string
    ): Promise<AppointmentEnriched> {
        try {
            if (!idAppointment) throw new Error("El id de la cita es requerido");
            const response = await apiClient.patch<RawAppointmentResponse>(
                `/appointments/${idAppointment}/status`,
                {
                    status,
                    ...(cancellationReason?.trim()
                        ? { cancellationReason: cancellationReason.trim() }
                        : {}),
                }
            );
            return normalizeAppointment(response.data);
        } catch (error) {
            catchErrorsMsg(error, "No se pudo actualizar el estatus de la cita");
        }
    },

    updateAppointmentServices: async function (
        idAppointment: string,
        services: AppointmentServiceItem[]
    ): Promise<AppointmentEnriched> {
        try {
            if (!idAppointment) throw new Error("El id de la cita es requerido");
            if (!services || services.length === 0) {
                throw new Error("La cita debe incluir al menos un servicio");
            }

            const response = await apiClient.patch<RawAppointmentResponse>(
                `/appointments/${idAppointment}`,
                {
                    items: mapServicesToDtoItems(services),
                }
            );
            return normalizeAppointment(response.data);
        } catch (error) {
            catchErrorsMsg(error, "No se pudieron actualizar los servicios de la cita");
        }
    },

    addAppointmentPayment: async function (
        payload: AddPaymentPayload
    ): Promise<AppointmentEnriched> {
        try {
            if (!payload.idAppointment) throw new Error("El id de la cita es requerido");
            if (!payload.amount || payload.amount <= 0) {
                throw new Error("El monto debe ser mayor a 0");
            }

            const response = await apiClient.post<RawAppointmentResponse>(
                `/appointments/${payload.idAppointment}/payments`,
                {
                    kind: payload.kind || "payment",
                    method: payload.method,
                    amount: Number(payload.amount),
                    ...(payload.reference?.trim()
                        ? { reference: payload.reference.trim() }
                        : {}),
                    ...(payload.notes?.trim() ? { notes: payload.notes.trim() } : {}),
                }
            );
            return normalizeAppointment(response.data);
        } catch (error) {
            catchErrorsMsg(error, "No se pudo registrar el pago");
        }
    },

    deleteAppointment: async function (idAppointment: string): Promise<void> {
        try {
            if (!idAppointment) throw new Error("No se recibió el id de la cita");
            await apiClient.delete(`/appointments/${idAppointment}`);
        } catch (error) {
            catchErrorsMsg(error, "No se pudo eliminar la cita");
        }
    },
};
