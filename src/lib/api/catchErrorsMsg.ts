import axios from "axios";

export function catchErrorsMsg(
    error: unknown,
    fallbackMessage: string = "Algo salió mal"
): never {
    if (axios.isAxiosError(error)) {
        const status = error.response?.status;
        const apiMsg = error.response?.data?.message;
        const endpoint = error.config?.url || "API";

        console.error(`[${endpoint}] (${status ?? "NETWORK"}) ==>`, { apiMsg, error });

        // En errores 4xx mostramos el mensaje controlado del backend; en 5xx/red usamos el fallback
        if (status && status >= 400 && status < 500 && apiMsg) {
            const userMsg = Array.isArray(apiMsg) ? apiMsg[0] : String(apiMsg);
            throw new Error(userMsg);
        }

        throw new Error(fallbackMessage);
    }

    console.error("[UNEXPECTED] ==>", error);
    throw new Error(error instanceof Error ? error.message : fallbackMessage);
};