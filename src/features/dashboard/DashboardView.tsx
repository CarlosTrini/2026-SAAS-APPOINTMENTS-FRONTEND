'use client';

import { useState } from "react";
import Link from "next/link";
import { ShieldAlert } from "lucide-react";
import { useQueryClient } from "@tanstack/react-query";
import LayoutMainDashboard from "@/layout/LayoutMainDashboard";
import Alert from "@/components/ui/alert/Alert";
import Button from "@/components/ui/button/Button";
import { useUserStore } from "@/store/useUserStore";
import { ROUTES_LINKS } from "@/utils/constants";
import DashboardHeader from "./components/DashboardHeader";
import DashboardPeriodFilter, { resolvePresetRange } from "./components/DashboardPeriodFilter";
import DashboardKpis from "./components/DashboardKpis";
import IncomeSummaryTable from "./components/IncomeSummaryTable";
import DashboardOperations from "./components/DashboardOperations";
import DashboardCharts from "./components/DashboardCharts";
import MultiHeadquartersSummary from "./components/MultiHeadquartersSummary";
import type { DateRangeFilter } from "@/types/apiTypes";
import type { DashboardPeriodPreset, Feedback } from "@/types/systemTypes";
import { PERIOD_DASHBOARD_CATALOG } from "@/utils/systemCatalogs";

const DashboardView = () => {
    const queryClient = useQueryClient();
    const { hasPermission } = useUserStore();
    const canReadDashboard = hasPermission("dashboard:read");
    const canReadAppointments = hasPermission("appointments:read");

    // STATES DE PERIODO, MODALES Y FEEDBACK
    const [periodPreset, setPeriodPreset] = useState<DashboardPeriodPreset>("month");
    const [dateRange, setDateRange] = useState<DateRangeFilter>(() =>
        resolvePresetRange("month")
    );

    const [feedback, setFeedback] = useState<Feedback>(null);

    // Invalida las queries del dashboard cuando se crea, edita o actualiza una cita/cliente
    const refreshDashboardQueries = () => {
        queryClient.invalidateQueries({ queryKey: ["dashboard-kpis"] });
        queryClient.invalidateQueries({ queryKey: ["dashboard-income-summary"] });
        queryClient.invalidateQueries({ queryKey: ["dashboard-operations"] });
        queryClient.invalidateQueries({ queryKey: ["dashboard-charts"] });
        queryClient.invalidateQueries({ queryKey: ["dashboard-headquarters-summary"] });
    };

    const currentPeriodLabel =
        PERIOD_DASHBOARD_CATALOG.find((opt) => opt.value === periodPreset)?.label || "Periodo";

    return (
        <>
            <LayoutMainDashboard pageTitle="Dashboard">
                {!canReadDashboard ? (
                    <div className="flex-1 flex items-center justify-center p-6">
                        <div className="max-w-md w-full rounded-2xl system-generic-border system-bg-theme-light-dark p-6 text-center space-y-3">
                            <div className="mx-auto flex size-12 items-center justify-center rounded-full bg-warning/10 text-warning">
                                <ShieldAlert className="size-6" />
                            </div>
                            <h2 className="text-base font-bold text-gray-dark dark:text-light-accent">
                                Sin acceso al Dashboard
                            </h2>
                            <p className="text-xs system-text-theme-light-gray">
                                Tu rol actual no cuenta con el permiso de visualización de métricas generales.
                            </p>
                            <div className="pt-2">
                                <Link href={canReadAppointments ? ROUTES_LINKS.appointments_route : ROUTES_LINKS.profile_route}>
                                    <Button type="button" size="sm">
                                        {canReadAppointments ? "Ir a la agenda" : "Ir a mi perfil"}
                                    </Button>
                                </Link>
                            </div>
                        </div>
                    </div>
                ) : (
                <div className="flex-1 min-h-0 overflow-y-auto custom-scrollbar pr-1 space-y-5 pb-6">
                    <DashboardHeader
                        refreshDashboardQueries={refreshDashboardQueries}
                        setFeedback={setFeedback}
                    />

                    <DashboardPeriodFilter
                        preset={periodPreset}
                        range={dateRange}
                        onPresetChange={setPeriodPreset}
                        onRangeChange={setDateRange}
                    />

                    <DashboardKpis range={dateRange} periodLabel={currentPeriodLabel} />

                    <IncomeSummaryTable />

                    <DashboardOperations
                        refreshDashboardQueries={refreshDashboardQueries}
                        setFeedback={setFeedback}
                    />

                    <DashboardCharts range={dateRange} />

                    <MultiHeadquartersSummary />
                </div>
                )}
            </LayoutMainDashboard>





            {/* ALERTA DE FEEDBACK ÚNICA PARA TODO EL DASHBOARD */}
            {feedback && (
                <Alert
                    title={feedback.variant === "success" ? "¡Listo!" : "¡Ups!"}
                    message={feedback.message}
                    variant={feedback.variant}
                    timer={2500}
                    position="bottom-right"
                    onClose={() => setFeedback(null)}
                />
            )}
        </>
    );
};

export default DashboardView;
