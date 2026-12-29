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
    //✅usando api
    authLogin: async (data: authLoginData): Promise<AuthLoginResponse> => {
        try {

            delete data.rememberMe;
            const response = await apiClient.post('/auth/login', data);
            if (!response?.data) throw new Error("No se pudo obtener la respuesta del servidor.");
            return response.data as AuthLoginResponse;
        } catch (error: unknown) {
            catchErrorsMsg(error, 'Revisar credenciales');
        }
    },

    // Registro inicial: crea Organización + Sede Matriz + Staff con rol "owner"
    //✅usando api
    authRegister: async (data: AuthRegisterPayload): Promise<AuthRegisterResponse> => {
        try {
            const response = await apiClient.post('auth/register', data);
            if (response?.status !== 200) throw new Error('Error al registrar');
            return response.data as AuthRegisterResponse;

        } catch (error: unknown) {
            catchErrorsMsg(error, 'Error al registrar usuario');
        }
    },

    //✅usando api
    authLogout: async (): Promise<boolean> => {
        try {
            const response = await apiClient.post('/auth/logout');

            return response.status === 200;

        } catch (error: unknown) {
            catchErrorsMsg(error, 'Error al cerrar sesión');
        }
    },

    // Solicitud de recuperación de contraseña (envío de correo con enlace/token)
    // TODO: PENDIENTE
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
    // TODO: PENDIENTE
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
