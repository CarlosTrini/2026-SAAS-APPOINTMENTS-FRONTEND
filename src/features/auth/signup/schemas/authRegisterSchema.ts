import { z } from "zod";

const passwordRegex = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[!@#$%^&*(),.?":{}|<>_\-]).{8,}$/;

export const authRegisterSchema = z
    .object({
        // Paso 1: Propietario (Owner)
        name: z.string().trim().min(2, { message: "El nombre debe tener al menos 2 caracteres" }),
        lastName: z.string().trim().min(2, { message: "Los apellidos deben tener al menos 2 caracteres" }),
        email: z.email("Correo inválido"),
        phone: z.string().trim().min(10, { message: "El teléfono debe tener al menos 10 dígitos" }),
        password: z.string().refine((val) => passwordRegex.test(val), {
            message: "Mínimo 8 caracteres, mayúscula, minúscula, número y carácter especial",
        }),
        confirmPassword: z.string().min(1, { message: "Confirma tu contraseña" }),

        // Paso 2: Organización y Sede Matriz
        organizationName: z
            .string()
            .trim()
            .min(2, { message: "El nombre del negocio u organización es requerido" }),
        headquarterName: z
            .string()
            .trim()
            .min(2, { message: "El nombre de la sede matriz es requerido" }),
        countryCode: z.string().min(2, { message: "Selecciona un país" }).max(2),
        defaultCurrency: z.string().min(3, { message: "Selecciona una moneda" }).max(3),
        defaultTimezone: z.string().min(1, { message: "Selecciona una zona horaria" }),
        headquarterAddress: z.string().trim().min(3, { message: "La dirección es requerida" }),
        headquarterCity: z.string().trim().min(2, { message: "La ciudad es requerida" }),
        headquarterState: z.string().trim().min(2, { message: "El estado es requerido" }),

        termsAndConditions: z.boolean().refine((val) => val, {
            message: "Debes aceptar los términos y condiciones",
        }),
    })
    .refine((data) => data.password === data.confirmPassword, {
        message: "Las contraseñas no coinciden",
        path: ["confirmPassword"],
    });

export const auhtRegisterSchema = authRegisterSchema;

export type authRegisterData = z.infer<typeof authRegisterSchema>;

export const authRegisterDefaultValues: authRegisterData = {
    name: "",
    lastName: "",
    email: "",
    phone: "",
    password: "",
    confirmPassword: "",
    organizationName: "",
    headquarterName: "Sede Matriz",
    countryCode: "MX",
    defaultCurrency: "MXN",
    defaultTimezone: "America/Mexico_City",
    headquarterAddress: "",
    headquarterCity: "",
    headquarterState: "",
    termsAndConditions: false,
};
