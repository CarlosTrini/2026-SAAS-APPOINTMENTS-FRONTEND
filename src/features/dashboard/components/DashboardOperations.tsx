'use client';

import type { AppointmentEnriched, DashboardOperationsData } from "@/types/apiTypes";
import Fallback from "@/components/fallbackQuery/Fallback";
import Skeleton from "@/components/skeleton/Skeleton";
import TodayAgendaCard from "./TodayAgendaCard";
import PendingFollowupsCard from "./PendingFollowupsCard";
import { Feedback } from "@/types/systemTypes";
import AppointmentsDetailModal from "@/features/appointments/components/AppointmentsDetailModal";
import AddOrEditAppointmentsModal from "@/features/appointments/components/AddOrEditAppointmentsModal";
import { useState } from "react";

interface Props {
    operations?: DashboardOperationsData;
    isLoading: boolean;
    isError: boolean;
    refetch: () => void;
    refreshDashboardQueries: () => void;
    setFeedback: (v: Feedback) => void;
}

const DashboardOperations = ({
    operations,
    isLoading,
    isError,
    refetch,
    refreshDashboardQueries,
    setFeedback,
}: Props) => {
    // STATES
    const [selectedAppointment, setSelectedAppointment] = useState<AppointmentEnriched | null>(null);
    const [isAppointmentModalOpen, setIsAppointmentModalOpen] = useState(false);
    const [appointmentToEdit, setAppointmentToEdit] = useState<AppointmentEnriched | null>(null);

    const handleOpenEditAppointment = (appointment: AppointmentEnriched) => {
        setAppointmentToEdit(appointment);
        setIsAppointmentModalOpen(true);
    };

    const onSelectAppointment = (appointment: AppointmentEnriched) => { setSelectedAppointment(appointment) }

    const LoaderOperations = () => (
        <div className="grid grid-cols-1 xl:grid-cols-5 gap-4" aria-hidden={true}>
            <Skeleton type="container" className="xl:col-span-3 p-5 space-y-3">
                <Skeleton type="text" className="w-1/3 h-5" />
                <Skeleton type="text" className="w-full h-14 rounded-xl" />
                <Skeleton type="text" className="w-full h-14 rounded-xl" />
            </Skeleton>
            <Skeleton type="container" className="xl:col-span-2 p-5 space-y-3">
                <Skeleton type="text" className="w-1/2 h-5" />
                <Skeleton type="text" className="w-full h-14 rounded-xl" />
                <Skeleton type="text" className="w-full h-14 rounded-xl" />
            </Skeleton>
        </div>
    );

    return (
        <>
            <Fallback
                id="dashboard-operations-fallback"
                data={operations}
                isLoading={isLoading}
                isError={isError}
                customLoader={<LoaderOperations />}
                onRetry={() => refetch()}
            >
                {operations && (
                    <section className="grid grid-cols-1 xl:grid-cols-5 gap-4">
                        <TodayAgendaCard
                            appointments={operations.todayAppointments}
                            onSelectAppointment={onSelectAppointment}
                        />
                        <PendingFollowupsCard
                            pendingToConfirm={operations.pendingToConfirm}
                            upcomingFollowups={operations.upcomingFollowups}
                            onSelectAppointment={onSelectAppointment}
                        />
                    </section>
                )}
            </Fallback>

            {/* MODAL DETALLE DE CITA */}
            <AppointmentsDetailModal
                appointment={selectedAppointment}
                onClose={() => setSelectedAppointment(null)}
                onEdit={handleOpenEditAppointment}
                onSuccessFeedback={(message) => {
                    refreshDashboardQueries();
                    setFeedback({ variant: "success", message });
                }}
                onErrorFeedback={(message) => setFeedback({ variant: "error", message })}
            />

            {/* MODAL EDITAR CITA */}
            <AddOrEditAppointmentsModal
                isOpen={isAppointmentModalOpen}
                onClose={() => setIsAppointmentModalOpen(false)}
                appointmentToEdit={appointmentToEdit}
                onSuccessFeedback={(message) => {
                    refreshDashboardQueries();
                    setFeedback({ variant: "success", message });
                }}
                onErrorFeedback={(message) => setFeedback({ variant: "error", message })}
            />
        </>
    );
};

export default DashboardOperations;
