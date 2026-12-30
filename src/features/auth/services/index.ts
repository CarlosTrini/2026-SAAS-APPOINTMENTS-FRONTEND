import type { authLoginData } from "../signin/schemas/authLoginSchema";
import type {
    AuthLoginResponse,
    AuthRegisterPayload,
    AuthRegisterResponse,
    ForgotPasswordResponse,
    ResetPasswordPayload,
    ResetPasswordResponse,
} from "@/types/apiTypes";
import { apiClient } from "@/lib/axios";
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
    requestPasswordReset: async (email: string): Promise<ForgotPasswordResponse> => {
        try {
            const normalizedEmail = email.toLowerCase().trim();
            if (!normalizedEmail) {
                throw new Error("Ingresa un correo electrónico válido.");
            }

            const response = await apiClient.post<ForgotPasswordResponse>("/auth/forgot-password", {
                email: normalizedEmail,
            });
            return response.data;
        } catch (error: unknown) {
            catchErrorsMsg(error, "No se pudo procesar la solicitud de recuperación.");
        }
    },

    // Restablecimiento de contraseña usando token recibido por correo
    resetPassword: async (payload: ResetPasswordPayload): Promise<ResetPasswordResponse> => {
        try {
            if (!payload.token.trim()) {
                throw new Error("El enlace de recuperación es inválido o ha expirado.");
            }
            if (!payload.password || payload.password.length < 8) {
                throw new Error("La nueva contraseña debe tener al menos 8 caracteres.");
            }

            const response = await apiClient.post<ResetPasswordResponse>("/auth/reset-password", {
                token: payload.token.trim(),
                password: payload.password,
            });
            return response.data;
        } catch (error: unknown) {
            catchErrorsMsg(error, "No se pudo restablecer tu contraseña.");
        }
    },
};
