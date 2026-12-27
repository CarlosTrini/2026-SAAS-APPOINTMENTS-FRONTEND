import { z } from "zod";

const passwordRegex = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[!@#$%^&*(),.?":{}|<>_\-]).{8,}$/;

export const resetPasswordSchema = z
    .object({
        password: z.string().refine((val) => passwordRegex.test(val), {
            message: "Mínimo 8 caracteres, mayúscula, minúscula, número y carácter especial",
        }),
        confirmPassword: z.string().min(1, { message: "Confirma tu nueva contraseña" }),
    })
    .refine((data) => data.password === data.confirmPassword, {
        message: "Las contraseñas no coinciden",
        path: ["confirmPassword"],
    });

export type ResetPasswordData = z.infer<typeof resetPasswordSchema>;

export const resetPasswordDefaultValues: ResetPasswordData = {
    password: "",
    confirmPassword: "",
};
