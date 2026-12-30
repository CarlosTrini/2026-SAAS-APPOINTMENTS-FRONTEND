import { apiClient } from "@/lib/axios";
import { catchErrorsMsg } from "@/lib/api/catchErrorsMsg";
import type {
    AppointmentEnriched,
    DashboardChartsData,
    DashboardKpisData,
    DashboardOperationsData,
    DashboardSummaryData,
    DateRangeFilter,
    HeadquarterSummaryItem,
    IncomeSummaryRow,
    UpcomingFollowup,
} from "@/types/apiTypes";
import type { DashboardPeriodPreset, StatusAppointment } from "@/types/systemTypes";
import { translateStatusAppointment } from "@/utils/systemCatalogs";

// eslint-disable-next-line @typescript-eslint/no-explicit-any
type RawDashboardSummary = Record<string, any>;

const toDateOnly = (isoOrDate: string): string => isoOrDate.slice(0, 10);

const mapKpis = (raw: RawDashboardSummary): DashboardKpisData => {
    const k = raw?.kpis || {};
    const total = Number(k.periodTotal ?? k.totalAppointments ?? 0);
    const cancelled = Number(k.noShowAndCancelled ?? k.cancelledCount ?? 0);
    const attendance =
        k.attendanceRate !== undefined
            ? Number(k.attendanceRate)
            : k.completionRate !== undefined
              ? Number(k.completionRate)
              : total > 0
                ? Math.round(((total - cancelled) / total) * 100)
                : 100;

    return {
        periodTotal: total,
        periodConfirmed: Number(k.periodConfirmed ?? k.confirmedCount ?? 0),
        periodInProgress: Number(k.periodInProgress ?? k.inProgressCount ?? 0),
        periodPending: Number(k.periodPending ?? k.pendingCount ?? 0),
        paidRevenue: Number(k.paidRevenue ?? k.netRevenue ?? 0),
        pendingRevenue: Number(k.pendingRevenue ?? 0),
        attendanceRate: attendance,
        noShowAndCancelled: cancelled,
        staffWorkingToday: Number(k.staffWorkingToday ?? 0),
        totalBranchStaff: Number(k.totalBranchStaff ?? k.totalStaff ?? 0),
    };
};

const mapIncomeSummary = (raw: RawDashboardSummary): IncomeSummaryRow[] => {
    const src = raw?.incomeSummary;
    if (Array.isArray(src)) {
        return src.map((row) => ({
            key: row.key,
            label: row.label,
            paidRevenue: Number(row.paidRevenue ?? row.netAmount ?? row.amount ?? 0),
            pendingRevenue: Number(row.pendingRevenue ?? 0),
            appointmentsCount: Number(row.appointmentsCount ?? row.count ?? 0),
        }));
    }

    // Adaptador si el backend devuelve objeto { today, week, month, year }
    if (src && typeof src === "object") {
        const defs: Array<{ key: IncomeSummaryRow["key"]; label: string }> = [
            { key: "today", label: "Hoy" },
            { key: "week", label: "Semana actual" },
            { key: "month", label: "Mes actual" },
            { key: "year", label: "Año actual" },
        ];
        return defs.map(({ key, label }) => {
            const val = src[key];
            if (typeof val === "number") {
                return { key, label, paidRevenue: val, pendingRevenue: 0, appointmentsCount: 0 };
            }
            return {
                key,
                label: val?.label || label,
                paidRevenue: Number(val?.paidRevenue ?? val?.netAmount ?? val?.amount ?? 0),
                pendingRevenue: Number(val?.pendingRevenue ?? 0),
                appointmentsCount: Number(val?.appointmentsCount ?? val?.count ?? 0),
            };
        });
    }

    return [];
};

const mapOperations = (raw: RawDashboardSummary): DashboardOperationsData => {
    const ops = raw?.operations;
    const upcoming: AppointmentEnriched[] = Array.isArray(raw?.upcomingAppointments)
        ? raw.upcomingAppointments
        : [];

    const todayAppointments: AppointmentEnriched[] = Array.isArray(ops?.todayAppointments)
        ? ops.todayAppointments
        : upcoming;

    const pendingToConfirm: AppointmentEnriched[] = Array.isArray(ops?.pendingToConfirm)
        ? ops.pendingToConfirm
        : upcoming.filter((a) => a.status === "pending").slice(0, 5);

    const upcomingFollowups: UpcomingFollowup[] = Array.isArray(ops?.upcomingFollowups)
        ? ops.upcomingFollowups
        : [];

    return {
        todayAppointments,
        pendingToConfirm,
        upcomingFollowups,
    };
};

const mapCharts = (raw: RawDashboardSummary): DashboardChartsData => {
    const c = raw?.charts || {};

    // 1. Distribución por estatus
    let statusDistribution: DashboardChartsData["statusDistribution"] = {
        labels: [],
        series: [],
        statuses: [],
    };
    if (c.statusDistribution?.labels) {
        statusDistribution = c.statusDistribution;
    } else if (Array.isArray(c.appointmentsByDay)) {
        const totals = new Map<StatusAppointment, number>();
        c.appointmentsByDay.forEach((entry: RawDashboardSummary) => {
            const statuses: StatusAppointment[] = [
                "confirmed",
                "completed",
                "in_progress",
                "pending",
                "rescheduled",
                "no_show",
                "cancelled",
            ];
            statuses.forEach((st) => {
                const count = Number(entry[st] ?? entry.byStatus?.[st] ?? 0);
                if (count > 0) totals.set(st, (totals.get(st) || 0) + count);
            });
        });
        const entries = Array.from(totals.entries());
        statusDistribution = {
            labels: entries.map(([st]) => translateStatusAppointment[st]),
            series: entries.map(([, qty]) => qty),
            statuses: entries.map(([st]) => st),
        };
    }

    // 2. Top servicios
    let topServices: DashboardChartsData["topServices"] = { labels: [], quantities: [] };
    if (c.topServices?.labels && c.topServices?.quantities) {
        topServices = c.topServices;
    } else if (Array.isArray(c.topServices)) {
        topServices = {
            labels: c.topServices.map((s: RawDashboardSummary) => s.name || s.serviceName || "Servicio"),
            quantities: c.topServices.map((s: RawDashboardSummary) =>
                Number(s.quantity ?? s.count ?? s.totalQuantity ?? 0)
            ),
        };
    }

    // 3. Canales de reserva
    const sourceDistribution: DashboardChartsData["sourceDistribution"] =
        c.sourceDistribution?.labels
            ? c.sourceDistribution
            : { labels: [], series: [] };

    return {
        statusDistribution,
        topServices,
        sourceDistribution,
    };
};

const mapHeadquartersSummary = (raw: RawDashboardSummary): HeadquarterSummaryItem[] => {
    const list = raw?.charts?.headquarterComparison ?? raw?.headquartersSummary ?? [];
    if (!Array.isArray(list)) return [];

    return list.map((hq: RawDashboardSummary) => ({
        id: hq.id ?? hq.idHeadquarter ?? "",
        name: hq.name ?? hq.headquarterName ?? "Sede",
        city: hq.city ?? "",
        status: hq.status ?? "active",
        isMain: Boolean(hq.isMain),
        totalAppointments: Number(hq.totalAppointments ?? hq.appointmentsCount ?? 0),
        todayAppointments: Number(hq.todayAppointments ?? 0),
        paidRevenue: Number(hq.paidRevenue ?? hq.netRevenue ?? hq.revenue ?? 0),
        activeStaff: Number(hq.activeStaff ?? 0),
    }));
};

export const DashboardActionService = {
    getDashboardSummary: async function (params: {
        idHeadquarter?: string;
        preset: DashboardPeriodPreset;
        range?: DateRangeFilter;
    }): Promise<DashboardSummaryData> {
        try {
            const queryParams: Record<string, string> = {
                preset: params.preset,
                ...(params.idHeadquarter ? { idHeadquarter: params.idHeadquarter } : {}),
            };

            if (params.preset === "custom" && params.range) {
                queryParams.startDate = toDateOnly(params.range.startDate);
                queryParams.endDate = toDateOnly(params.range.endDate);
            }

            const response = await apiClient.get<RawDashboardSummary>("/dashboard/summary", {
                params: queryParams,
            });

            const raw = response.data || {};
            return {
                kpis: mapKpis(raw),
                incomeSummary: mapIncomeSummary(raw),
                operations: mapOperations(raw),
                charts: mapCharts(raw),
                headquartersSummary: mapHeadquartersSummary(raw),
            };
        } catch (error) {
            catchErrorsMsg(error, "No se pudo cargar el resumen del dashboard");
        }
    },
};
