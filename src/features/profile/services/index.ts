import { apiClient } from "@/lib/axios";
import { catchErrorsMsg } from "@/lib/api/catchErrorsMsg";
import type { ProfileResponse, UpdateProfilePayload } from "@/types/apiTypes";

export const ProfileActionService = {
    getMyProfile: async function (_idStaff?: string): Promise<ProfileResponse> {
        try {
            const response = await apiClient.get<ProfileResponse>("/profile/me");
            return response.data;
        } catch (error) {
            catchErrorsMsg(error, "No se pudo obtener la información de tu perfil");
        }
    },

    updateMyProfile: async function (
        payload: UpdateProfilePayload
    ): Promise<ProfileResponse> {
        try {
            if (!payload) {
                throw new Error("No se recibió la información del perfil");
            }

            // Solo enviamos campos permitidos por UpdateProfileDto (forbidNonWhitelisted: true)
            const body: Record<string, unknown> = {
                name: payload.name.trim(),
                lastName: payload.lastName.trim(),
                email: payload.email.trim(),
                phone: payload.phone.trim(),
                emergencyContactName: payload.emergencyContactName?.trim() ?? "",
                emergencyContactPhone: payload.emergencyContactPhone?.trim() ?? "",
                street: payload.street.trim(),
                city: payload.city.trim(),
                state: payload.state.trim(),
                zipCode: payload.zipCode.trim(),
                countryCode: payload.countryCode,
            };

            if (payload.password?.trim()) {
                body.password = payload.password.trim();
            }

            const response = await apiClient.patch<ProfileResponse>("/profile/me", body);
            return response.data;
        } catch (error) {
            catchErrorsMsg(error, "No se pudo actualizar tu perfil");
        }
    },

    // Solicita verificación de correo y refresca el perfil actualizado
    verifyMyEmail: async function (_idStaff?: string): Promise<ProfileResponse> {
        try {
            await apiClient.post<{ message: string }>("/profile/me/verify-email");
            const profileRes = await apiClient.get<ProfileResponse>("/profile/me");
            return profileRes.data;
        } catch (error) {
            catchErrorsMsg(error, "No se pudo solicitar la verificación de tu correo");
        }
    },

    // Actualiza la foto de perfil (acepta File vía multipart/form-data o URL en JSON)
    updateMyAvatar: async function (
        _idStaff: string,
        imageOrFile: string | File
    ): Promise<ProfileResponse> {
        try {
            if (!imageOrFile) {
                throw new Error("No se recibió ninguna imagen válida");
            }

            if (imageOrFile instanceof File) {
                const formData = new FormData();
                formData.append("file", imageOrFile);
                const response = await apiClient.post<ProfileResponse>(
                    "/profile/me/avatar",
                    formData,
                    { headers: { "Content-Type": "multipart/form-data" } }
                );
                return response.data;
            }

            const response = await apiClient.post<ProfileResponse>("/profile/me/avatar", {
                imageUrl: imageOrFile,
            });
            return response.data;
        } catch (error) {
            catchErrorsMsg(error, "No se pudo actualizar tu foto de perfil");
        }
    },
};
