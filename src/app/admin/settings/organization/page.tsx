import { OrganizationSettingsView } from "@/features/organizations";

export const metadata = {
    title: "Configuración de Organización",
    description: "Administra los datos generales, fiscales y regionales de tu organización",
};

export default function OrganizationSettingsPage() {
    return <OrganizationSettingsView />;
}
