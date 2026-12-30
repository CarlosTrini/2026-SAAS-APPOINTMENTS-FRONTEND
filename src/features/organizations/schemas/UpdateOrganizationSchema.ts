import { z } from "zod";

export const UpdateOrganizationSchema = z.object({
    name: z.string().trim().min(2, "El nombre de la organización es requerido"),
    legalName: z.string().optional(),
    taxId: z.string().optional(),
    email: z.union([z.literal(""), z.email("Ingresa un correo válido")]).optional(),
    phone: z.string().optional(),
    logoUrl: z.string().optional(),
    defaultCurrency: z.string().min(3, "Selecciona una moneda").max(3),
    defaultTimezone: z.string().min(1, "Selecciona una zona horaria"),
    countryCode: z.string().min(2, "Selecciona un país").max(2),
});

export type UpdateOrganizationData = z.infer<typeof UpdateOrganizationSchema>;

export const UpdateOrganizationDefault: UpdateOrganizationData = {
    name: "",
    legalName: "",
    taxId: "",
    email: "",
    phone: "",
    logoUrl: "",
    defaultCurrency: "MXN",
    defaultTimezone: "America/Mexico_City",
    countryCode: "MX",
};
