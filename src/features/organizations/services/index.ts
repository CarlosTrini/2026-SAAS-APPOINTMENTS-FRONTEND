import { apiClient } from "@/lib/axios";
import { catchErrorsMsg } from "@/lib/api/catchErrorsMsg";
import type { Organization } from "@/types/systemTypes";

export type UpdateOrganizationPayload = Partial<
    Pick<
        Organization,
        | "name"
        | "legalName"
        | "taxId"
        | "email"
        | "phone"
        | "logoUrl"
        | "defaultCurrency"
        | "defaultTimezone"
        | "countryCode"
    >
>;

export const OrganizationsActionService = {
    getCurrentOrganization: async function (): Promise<Organization> {
        try {
            const response = await apiClient.get<Organization>("/organizations/current");
            return response.data;
        } catch (error) {
            catchErrorsMsg(error, "No se pudo obtener la información de la organización");
        }
    },

    updateCurrentOrganization: async function (
        payload: UpdateOrganizationPayload
    ): Promise<Organization> {
        try {
            const response = await apiClient.patch<Organization>("/organizations/current", {
                name: payload.name,
                legalName: payload.legalName,
                taxId: payload.taxId,
                email: payload.email,
                phone: payload.phone,
                logoUrl: payload.logoUrl,
                defaultCurrency: payload.defaultCurrency,
                defaultTimezone: payload.defaultTimezone,
                countryCode: payload.countryCode,
            });
            return response.data;
        } catch (error) {
            catchErrorsMsg(error, "No se pudo actualizar la organización");
        }
    },
};
