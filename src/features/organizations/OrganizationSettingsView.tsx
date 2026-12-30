"use client";

import LayoutMainDashboard from "@/layout/LayoutMainDashboard";
import OrganizationSettingsContent from "./components/OrganizationSettingsContent";

const OrganizationSettingsView = () => {
    return (
        <LayoutMainDashboard pageTitle="Configuración de Organización">
            <OrganizationSettingsContent />
        </LayoutMainDashboard>
    );
};

export default OrganizationSettingsView;
