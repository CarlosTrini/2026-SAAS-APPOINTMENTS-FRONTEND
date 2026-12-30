"use client";

import { useEffect } from "react";
import Link from "next/link";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import {
    Building2,
    Clock,
    Coins,
    FileText,
    Globe,
    Image as ImageIcon,
    Loader2,
    Mail,
    Phone,
    RotateCcw,
    Save,
    ShieldAlert,
} from "lucide-react";

import { OrganizationsActionService } from "../services";
import {
    UpdateOrganizationData,
    UpdateOrganizationDefault,
    UpdateOrganizationSchema,
} from "../schemas/UpdateOrganizationSchema";
import Fallback from "@/components/fallbackQuery/Fallback";
import Skeleton from "@/components/skeleton/Skeleton";
import Input from "@/components/form/input/InputField";
import Label from "@/components/form/Label";
import Select from "@/components/form/select/Select";
import ErrorMsgInput from "@/components/form/ErrorMsgInput";
import Button from "@/components/ui/button/Button";
import Badge from "@/components/ui/badge/Badge";
import Alert from "@/components/ui/alert/Alert";
import Tooltip from "@/components/ui/tooltip/Tooltip";
import AvatarSystem from "@/components/shared/AvatarSystem";
import { useUserStore } from "@/store/useUserStore";
import { useOrganizationStore } from "@/store/useOrganizationStore";
import { ROUTES_LINKS } from "@/utils/constants";
import { COUNTRY_CODE_CATALOG, getTimezonesCatalog } from "@/utils/systemCatalogs";
import type { Organization, OrganizationStatus } from "@/types/systemTypes";

const CURRENCY_CATALOG = [
    { value: "MXN", label: "MXN — Peso Mexicano" },
    { value: "USD", label: "USD — Dólar" },
    { value: "COP", label: "COP — Peso Colombiano" },
    { value: "ARS", label: "ARS — Peso Argentino" },
    { value: "CLP", label: "CLP — Peso Chileno" },
    { value: "PEN", label: "PEN — Sol Peruano" },
    { value: "EUR", label: "EUR — Euro" },
];

const ORG_STATUS_BADGE: Record<
    OrganizationStatus,
    { label: string; color: "info" | "success" | "warning" | "error" }
> = {
    trial: { label: "Periodo de prueba", color: "info" },
    active: { label: "Activa", color: "success" },
    suspended: { label: "Suspendida", color: "warning" },
    cancelled: { label: "Cancelada", color: "error" },
};

const TIMEZONE_OPTIONS = getTimezonesCatalog();

const mapOrgToFormValues = (org: Organization): UpdateOrganizationData => ({
    name: org.name ?? "",
    legalName: org.legalName ?? "",
    taxId: org.taxId ?? "",
    email: org.email ?? "",
    phone: org.phone ?? "",
    logoUrl: org.logoUrl ?? "",
    defaultCurrency: org.defaultCurrency || "MXN",
    defaultTimezone: org.defaultTimezone || "America/Mexico_City",
    countryCode: org.countryCode || "MX",
});

const OrganizationSettingsContent = () => {
    const queryClient = useQueryClient();
    const { userRole, hasPermission } = useUserStore();
    const { setCurrentOrganization } = useOrganizationStore();

    const isOwner = userRole === "owner";
    const canRead = isOwner && hasPermission("organization:read");
    const canUpdate = isOwner && hasPermission("organization:update");

    // QUERY
    const {
        data: orgInfo,
        isLoading,
        isError,
        error,
        refetch,
    } = useQuery({
        queryKey: ["organization-current-data"],
        queryFn: () => OrganizationsActionService.getCurrentOrganization(),
        enabled: canRead,
    });

    // MUTATION
    const {
        mutate: handleUpdateOrg,
        isPending: isPendingUpdate,
        isSuccess: isSuccessUpdate,
        isError: isErrorUpdate,
        error: errorUpdate,
    } = useMutation({
        mutationKey: ["organization-update-current"],
        mutationFn: (data: UpdateOrganizationData) =>
            OrganizationsActionService.updateCurrentOrganization(data),
        onSuccess: (updatedOrg) => {
            setCurrentOrganization(updatedOrg);
            queryClient.invalidateQueries({ queryKey: ["organization-current-data"] });
        },
    });

    // HOOK FORM + ZOD
    const {
        register,
        handleSubmit,
        reset,
        watch,
        setValue,
        formState: { errors, isDirty },
    } = useForm<UpdateOrganizationData>({
        resolver: zodResolver(UpdateOrganizationSchema),
        defaultValues: UpdateOrganizationDefault,
    });

    useEffect(() => {
        if (!orgInfo) return;
        reset(mapOrgToFormValues(orgInfo));
    }, [orgInfo, reset]);

    const watchedName = watch("name");
    const watchedLogo = watch("logoUrl");
    const watchedCountry = watch("countryCode");
    const watchedCurrency = watch("defaultCurrency");
    const watchedTimezone = watch("defaultTimezone");

    const hasChanges = isDirty;

    // Restricción exclusiva para Owner
    if (!canRead) {
        return (
            <div className="flex-1 flex items-center justify-center p-6">
                <div className="max-w-md w-full rounded-2xl system-generic-border system-bg-theme-light-dark p-6 text-center space-y-3">
                    <div className="mx-auto flex size-12 items-center justify-center rounded-full bg-warning/10 text-warning">
                        <ShieldAlert className="size-6" />
                    </div>
                    <h2 className="text-base font-bold text-gray-dark dark:text-light-accent">
                        Acceso exclusivo para propietarios
                    </h2>
                    <p className="text-xs system-text-theme-light-gray">
                        Solo el propietario (Owner) de la organización puede ver y editar esta configuración.
                    </p>
                    <div className="pt-2">
                        <Link href={ROUTES_LINKS.admin_route}>
                            <Button type="button" size="sm">
                                Volver al panel
                            </Button>
                        </Link>
                    </div>
                </div>
            </div>
        );
    }

    const onSubmit = (data: UpdateOrganizationData) => {
        if (!canUpdate) return;
        handleUpdateOrg({
            name: data.name.trim(),
            legalName: data.legalName?.trim() ?? "",
            taxId: data.taxId?.trim() ?? "",
            email: data.email?.trim() ?? "",
            phone: data.phone?.trim() ?? "",
            logoUrl: data.logoUrl?.trim() ?? "",
            defaultCurrency: data.defaultCurrency,
            defaultTimezone: data.defaultTimezone,
            countryCode: data.countryCode,
        });
    };

    const handleResetForm = () => {
        if (!orgInfo) return;
        reset(mapOrgToFormValues(orgInfo));
    };

    const statusBadge = ORG_STATUS_BADGE[orgInfo?.status || "active"];

    const LoaderSkeleton = () => (
        <div className="max-w-4xl space-y-6">
            <Skeleton type="container" className="p-6 space-y-4">
                <div className="flex items-center gap-4">
                    <Skeleton type="avatar" className="size-16" />
                    <div className="space-y-2 flex-1">
                        <Skeleton type="text" className="w-1/3 h-5" />
                        <Skeleton type="text" className="w-1/4 h-4" />
                    </div>
                </div>
            </Skeleton>
            <Skeleton type="container" className="p-6 space-y-4">
                <Skeleton type="text" className="w-1/4 h-5" />
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <Skeleton type="text" className="h-11" />
                    <Skeleton type="text" className="h-11" />
                </div>
            </Skeleton>
        </div>
    );

    return (
        <>
            <Fallback
                id="organization-settings-fallback"
                isLoading={isLoading}
                isError={isError}
                data={orgInfo}
                errorMsg={error?.message}
                customLoader={<LoaderSkeleton />}
                onRetry={() => refetch()}
            >
                {orgInfo && (
                    <form
                        onSubmit={handleSubmit(onSubmit)}
                        noValidate
                        className="max-w-4xl space-y-6 pb-12"
                    >
                        {/* HEADER RESUMEN DE LA ORGANIZACIÓN */}
                        <section className="p-5 sm:p-6 rounded-2xl system-generic-border system-bg-theme-light-dark shadow-theme-xs flex flex-wrap items-center justify-between gap-4">
                            <div className="flex items-center gap-4 min-w-0">
                                <div className="rounded-full ring-4 ring-brand/15 dark:ring-brand/25 shrink-0">
                                    <AvatarSystem
                                        image={watchedLogo || orgInfo.logoUrl}
                                        text={watchedName || orgInfo.name || "Org"}
                                        size="xlarge"
                                    />
                                </div>
                                <div className="min-w-0">
                                    <h2 className="text-lg font-bold text-gray-dark dark:text-light-accent truncate">
                                        {watchedName || orgInfo.name}
                                    </h2>
                                    <p className="text-xs system-text-theme-muted truncate">
                                        Identificador: <span className="font-mono">{orgInfo.slug}</span>
                                    </p>
                                </div>
                            </div>

                            <Badge size="sm" variant="light" color={statusBadge.color}>
                                {statusBadge.label}
                            </Badge>
                        </section>

                        {/* 1. DATOS GENERALES Y FISCALES */}
                        <section className="p-5 sm:p-6 rounded-2xl system-generic-border system-bg-theme-light-dark shadow-theme-xs space-y-5">
                            <div className="flex items-center gap-2.5 pb-3 border-b border-gray/10 dark:border-gray/20">
                                <div className="p-2 rounded-xl bg-brand/80 text-light">
                                    <Building2 className="size-5" />
                                </div>
                                <div>
                                    <h3 className="text-base font-semibold text-gray-dark dark:text-light-accent">
                                        Datos Generales y Fiscales
                                    </h3>
                                    <p className="text-xs system-text-theme-light-gray">
                                        Información comercial y de contacto de tu organización
                                    </p>
                                </div>
                            </div>

                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                <div>
                                    <Label htmlFor="org-name">
                                        <span className="flex items-center gap-1.5">
                                            <Building2 className="size-3.5 text-gray" />
                                            Nombre Comercial <span className="text-error">*</span>
                                        </span>
                                    </Label>
                                    <Input
                                        id="org-name"
                                        placeholder="Ej. Clínica Dental Sonrisas"
                                        disabled={!canUpdate}
                                        {...register("name")}
                                        error={!!errors.name}
                                    />
                                    {errors.name?.message && (
                                        <ErrorMsgInput message={errors.name.message} />
                                    )}
                                </div>

                                <div>
                                    <Label htmlFor="org-legal-name">
                                        <span className="flex items-center gap-1.5">
                                            <FileText className="size-3.5 text-gray" />
                                            Razón Social (Opcional)
                                        </span>
                                    </Label>
                                    <Input
                                        id="org-legal-name"
                                        placeholder="Ej. Clínica Dental Sonrisas S.A. de C.V."
                                        disabled={!canUpdate}
                                        {...register("legalName")}
                                    />
                                </div>
                            </div>

                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                <div>
                                    <Label htmlFor="org-tax-id">
                                        <span className="flex items-center gap-1.5">
                                            <FileText className="size-3.5 text-gray" />
                                            RFC / ID Fiscal (Opcional)
                                        </span>
                                    </Label>
                                    <Input
                                        id="org-tax-id"
                                        placeholder="Ej. CDS200101ABC"
                                        disabled={!canUpdate}
                                        {...register("taxId")}
                                    />
                                </div>

                                <div>
                                    <Label htmlFor="org-email">
                                        <span className="flex items-center gap-1.5">
                                            <Mail className="size-3.5 text-gray" />
                                            Correo de Contacto (Opcional)
                                        </span>
                                    </Label>
                                    <Input
                                        id="org-email"
                                        type="email"
                                        placeholder="contacto@tunegocio.com"
                                        disabled={!canUpdate}
                                        {...register("email")}
                                        error={!!errors.email}
                                    />
                                    {errors.email?.message && (
                                        <ErrorMsgInput message={errors.email.message} />
                                    )}
                                </div>
                            </div>

                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                <div>
                                    <Label htmlFor="org-phone">
                                        <span className="flex items-center gap-1.5">
                                            <Phone className="size-3.5 text-gray" />
                                            Teléfono Principal (Opcional)
                                        </span>
                                    </Label>
                                    <Input
                                        id="org-phone"
                                        type="tel"
                                        placeholder="+52 55 1234 5678"
                                        disabled={!canUpdate}
                                        {...register("phone")}
                                    />
                                </div>

                                <div>
                                    <Label htmlFor="org-logo-url">
                                        <span className="flex items-center gap-1.5">
                                            <ImageIcon className="size-3.5 text-gray" />
                                            URL del Logo (Opcional)
                                        </span>
                                    </Label>
                                    <Input
                                        id="org-logo-url"
                                        type="url"
                                        placeholder="https://cdn.tunegocio.com/logo.webp"
                                        disabled={!canUpdate}
                                        {...register("logoUrl")}
                                    />
                                </div>
                            </div>
                        </section>

                        {/* 2. CONFIGURACIÓN REGIONAL */}
                        <section className="p-5 sm:p-6 rounded-2xl system-generic-border system-bg-theme-light-dark shadow-theme-xs space-y-5">
                            <div className="flex items-center gap-2.5 pb-3 border-b border-gray/10 dark:border-gray/20">
                                <div className="p-2 rounded-xl bg-blue-light/80 text-light">
                                    <Globe className="size-5" />
                                </div>
                                <div>
                                    <h3 className="text-base font-semibold text-gray-dark dark:text-light-accent">
                                        Configuración Regional
                                    </h3>
                                    <p className="text-xs system-text-theme-light-gray">
                                        Valores predeterminados de país, moneda y zona horaria para nuevas sedes
                                    </p>
                                </div>
                            </div>

                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                <div>
                                    <Label htmlFor="org-country">
                                        <span className="flex items-center gap-1.5">
                                            <Globe className="size-3.5 text-gray" />
                                            País
                                        </span>
                                    </Label>
                                    <Select
                                        id="org-country"
                                        disabled={!canUpdate}
                                        options={COUNTRY_CODE_CATALOG}
                                        value={watchedCountry}
                                        onChange={(e) =>
                                            setValue("countryCode", e.target.value, {
                                                shouldValidate: true,
                                                shouldDirty: true,
                                            })
                                        }
                                    />
                                    {errors.countryCode?.message && (
                                        <ErrorMsgInput message={errors.countryCode.message} />
                                    )}
                                </div>

                                <div>
                                    <Label htmlFor="org-currency">
                                        <span className="flex items-center gap-1.5">
                                            <Coins className="size-3.5 text-gray" />
                                            Moneda Predeterminada
                                        </span>
                                    </Label>
                                    <Select
                                        id="org-currency"
                                        disabled={!canUpdate}
                                        options={CURRENCY_CATALOG}
                                        value={watchedCurrency}
                                        onChange={(e) =>
                                            setValue("defaultCurrency", e.target.value, {
                                                shouldValidate: true,
                                                shouldDirty: true,
                                            })
                                        }
                                    />
                                    {errors.defaultCurrency?.message && (
                                        <ErrorMsgInput message={errors.defaultCurrency.message} />
                                    )}
                                </div>
                            </div>

                            <div>
                                <Label htmlFor="org-timezone">
                                    <span className="flex items-center gap-1.5">
                                        <Clock className="size-3.5 text-gray" />
                                        Zona Horaria Predeterminada
                                    </span>
                                </Label>
                                <Select
                                    id="org-timezone"
                                    disabled={!canUpdate}
                                    options={TIMEZONE_OPTIONS}
                                    value={watchedTimezone}
                                    onChange={(e) =>
                                        setValue("defaultTimezone", e.target.value, {
                                            shouldValidate: true,
                                            shouldDirty: true,
                                        })
                                    }
                                />
                                {errors.defaultTimezone?.message && (
                                    <ErrorMsgInput message={errors.defaultTimezone.message} />
                                )}
                            </div>
                        </section>

                        {/* FOOTER ACCIONES */}
                        {canUpdate && (
                            <div className="flex items-center justify-end gap-3 pt-4 border-t border-gray/10 dark:border-gray/20">
                                <Button
                                    type="button"
                                    variant="outline"
                                    typeButton="secondary"
                                    size="sm"
                                    disabled={!hasChanges || isPendingUpdate}
                                    onClick={handleResetForm}
                                    startIcon={<RotateCcw className="size-4" />}
                                >
                                    Restablecer
                                </Button>
                                <Tooltip
                                    content={!hasChanges ? "No hay cambios para guardar" : ""}
                                    trigger="hover"
                                    disabled={hasChanges}
                                >
                                    <Button
                                        type="submit"
                                        variant="solid"
                                        typeButton="primary"
                                        size="sm"
                                        disabled={!hasChanges || isPendingUpdate}
                                        startIcon={
                                            isPendingUpdate ? (
                                                <Loader2 className="size-4 animate-spin" />
                                            ) : (
                                                <Save className="size-4" />
                                            )
                                        }
                                    >
                                        Guardar Cambios
                                    </Button>
                                </Tooltip>
                            </div>
                        )}
                    </form>
                )}
            </Fallback>

            {isErrorUpdate && (
                <Alert
                    title="¡Ups!"
                    message={errorUpdate?.message || "No se pudo actualizar la organización"}
                    variant="error"
                    timer={2500}
                    position="bottom-right"
                />
            )}
            {isSuccessUpdate && (
                <Alert
                    title="¡Listo!"
                    message="La configuración de la organización se actualizó correctamente"
                    variant="success"
                    timer={2500}
                    position="bottom-right"
                />
            )}
        </>
    );
};

export default OrganizationSettingsContent;
