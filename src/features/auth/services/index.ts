import type { authLoginData } from "../signin/schemas/authLoginSchema";
// FAKE DATA
import {
    mockDelay,
    mockHeadquarters,
    mockOrganizations,
    mockStaff,
} from "@/utils/fakeData";
import { DEFAULT_HERO_IMAGE, PERMISSIONS_OWNER } from "@/utils/constants";
import { getDateInfo } from "@/utils/dates";
import { buildStaffSchedule } from "@/utils/schedulesBuilder";
import type {
    AuthLoginResponse,
    AuthRegisterPayload,
    AuthRegisterResponse,
    ForgotPasswordResponse,
    ResetPasswordPayload,
    ResetPasswordResponse,
} from "@/types/apiTypes";
import type { Organization, Staff } from "@/types/systemTypes";
import type { Headquarters } from "@/types/headquarters";
import { apiClient } from "@/lib/axios";
import axios from "axios";
import { catchErrorsMsg } from "@/lib/api/catchErrorsMsg";

const slugify = (value: string): string =>
    value
        .toLowerCase()
        .normalize("NFD")
        .replace(/[\u0300-\u036f]/g, "")
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/^-+|-+$/g, "") || "mi-negocio";

export const AuthActionService = {
    authLogin: async (data: authLoginData): Promise<AuthLoginResponse> => {
        try {

            delete data.rememberMe;
            const response = await apiClient.post('/auth/login', data);
            if (!response?.data) throw new Error("No se pudo obtener la respuesta del servidor.");
            return response.data as AuthLoginResponse;

            // const staffMember = mockStaff.find(
            //     (item) =>
            //         item.email.toLocaleLowerCase().trim() ===
            //         data.email.toLocaleLowerCase().trim()
            // );

            // // Por mock se evalúa solo el email; en backend real se valida password_hash
            // if (!staffMember) throw new Error("Credenciales inválidas.");

            // const organization =
            //     mockOrganizations.find((org) => org.id === staffMember.idOrganization) || null;

            // return {
            //     user: {
            //         id: staffMember.id,
            //         idOrganization: staffMember.idOrganization,
            //         token: "soy-un-token-fake",
            //         idHeadquarters: staffMember.idHeadquarters,
            //         name: staffMember.name,
            //         lastName: staffMember.lastName,
            //         email: staffMember.email,
            //         emailVerified: staffMember.emailVerified ?? false,
            //         role: staffMember.role,
            //         permissions: staffMember.permissions ?? [],
            //         image: staffMember.image,
            //         status: staffMember.status,
            //     },
            //     organization,
            // };
        } catch (error: unknown) {
            catchErrorsMsg(error, 'Revisar credenciales');
        }
    },

    // Registro inicial: crea Organización + Sede Matriz + Staff con rol "owner"
    authRegister: async (data: AuthRegisterPayload): Promise<AuthRegisterResponse> => {
        await mockDelay(450);
        try {
            const normalizedEmail = data.email.toLowerCase().trim();
            const existing = mockStaff.find(
                (item) => item.email.toLowerCase().trim() === normalizedEmail
            );
            if (existing) {
                throw new Error("Ya existe una cuenta registrada con este correo electrónico.");
            }

            const now = getDateInfo().iso;
            const suffix = Date.now().toString(36);
            const orgId = `org-${suffix}`;
            const hqId = `hq-${suffix}`;
            const staffId = `staff-${suffix}`;

            const newOrg: Organization = {
                id: orgId,
                name: data.organizationName.trim(),
                slug: `${slugify(data.organizationName)}-${suffix}`,
                email: normalizedEmail,
                phone: data.phone.trim(),
                defaultCurrency: data.defaultCurrency,
                defaultTimezone: data.defaultTimezone,
                countryCode: data.countryCode,
                status: "trial",
                createdAt: now,
                updatedAt: now,
            };

            const defaultSchedules = buildStaffSchedule(
                ["sunday"],
                "09:00",
                "18:00",
                "14:00",
                "15:00"
            );

            const newHq: Headquarters = {
                id: hqId,
                idOrganization: orgId,
                name: data.headquarterName.trim(),
                slug: `${slugify(data.headquarterName)}-${suffix}`,
                isMain: true,
                street: data.headquarterAddress.trim(),
                extNumber: "S/N",
                city: data.headquarterCity.trim(),
                state: data.headquarterState.trim(),
                zipCode: "00000",
                countryCode: data.countryCode,
                phone: data.phone.trim(),
                email: normalizedEmail,
                timezone: data.defaultTimezone,
                image: DEFAULT_HERO_IMAGE,
                status: "active",
                schedules: defaultSchedules,
                createdAt: now,
                updatedAt: now,
            };

            const newOwner: Staff = {
                id: staffId,
                idOrganization: orgId,
                idHeadquarters: [hqId],
                name: data.name.trim(),
                lastName: data.lastName.trim(),
                email: normalizedEmail,
                emailVerified: false,
                phone: data.phone.trim(),
                jobPosition: "Propietario",
                status: "active",
                role: "owner",
                permissions: [...PERMISSIONS_OWNER],
                street: data.headquarterAddress.trim(),
                city: data.headquarterCity.trim(),
                state: data.headquarterState.trim(),
                zipCode: "00000",
                countryCode: data.countryCode,
                schedules: defaultSchedules,
                createdAt: now,
                updatedAt: now,
            };

            mockOrganizations.push(newOrg);
            mockHeadquarters.push(newHq);
            mockStaff.push(newOwner);

            return {
                user: {
                    id: newOwner.id,
                    idOrganization: newOrg.id,
                    token: `token-owner-${suffix}`,
                    idHeadquarters: [newHq.id],
                    name: newOwner.name,
                    lastName: newOwner.lastName,
                    email: newOwner.email,
                    emailVerified: false,
                    role: newOwner.role,
                    permissions: newOwner.permissions,
                    image: newOwner.image,
                    status: newOwner.status,
                },
                organization: newOrg,
                headquarter: newHq,
            };
        } catch (error: unknown) {
            console.error("AUTH-REGISTER ==>", error);
            const message =
                error instanceof Error ? error.message : "No se pudo completar el registro.";
            throw new Error(message);
        }
    },

    authLogout: async (): Promise<boolean> => {
        try {
            const response = await apiClient.post('/auth/logout');

            return response.status === 200;

        } catch (error: unknown) {
            catchErrorsMsg(error, 'Error al cerrar sesión');
        }
    },

    // Solicitud de recuperación de contraseña (envío de correo con enlace/token)
    requestPasswordReset: async (email: string): Promise<ForgotPasswordResponse> => {
        await mockDelay(450);
        try {
            const normalizedEmail = email.toLowerCase().trim();
            if (!normalizedEmail) {
                throw new Error("Ingresa un correo electrónico válido.");
            }

            // En producción siempre se responde de forma genérica para no revelar si el correo existe
            const mockResetToken = btoa(`${normalizedEmail}|${Date.now()}`);
            return {
                message:
                    "Si el correo está registrado, recibirás un enlace para restablecer tu contraseña en unos minutos.",
                mockResetToken,
            };
        } catch (error: unknown) {
            console.error("AUTH-FORGOT-PASSWORD ==>", error);
            const message =
                error instanceof Error
                    ? error.message
                    : "No se pudo procesar la solicitud de recuperación.";
            throw new Error(message);
        }
    },

    // Restablecimiento de contraseña usando token recibido por correo
    resetPassword: async (payload: ResetPasswordPayload): Promise<ResetPasswordResponse> => {
        await mockDelay(450);
        try {
            if (!payload.token.trim()) {
                throw new Error("El enlace de recuperación es inválido o ha expirado.");
            }
            if (!payload.password || payload.password.length < 8) {
                throw new Error("La nueva contraseña debe tener al menos 8 caracteres.");
            }

            // Con backend real: POST /auth/reset-password valida el token y actualiza staff.password_hash
            return {
                message: "Tu contraseña se actualizó correctamente. Ya puedes iniciar sesión.",
            };
        } catch (error: unknown) {
            console.error("AUTH-RESET-PASSWORD ==>", error);
            const message =
                error instanceof Error
                    ? error.message
                    : "No se pudo restablecer tu contraseña.";
            throw new Error(message);
        }
    },
};
