"use client";

// HOOKS
import { useState } from "react";
// COMPONENTS
import TopAuth from "../components/TopAuth";
import Checkbox from "@/components/form/input/Checkbox";
import Input from "@/components/form/input/InputField";
import Label from "@/components/form/Label";
import Select from "@/components/form/select/Select";
import ErrorMsgInput from "@/components/form/ErrorMsgInput";
import Button from "@/components/ui/button/Button";
import Alert from "@/components/ui/alert/Alert";
import BackgroundAuth from "../components/BackgroundAuth";

// ICONS
import {
    ArrowLeft,
    ArrowRight,
    Building2,
    EyeClosedIcon,
    EyeIcon,
    Loader2,
    UserCheck,
} from "lucide-react";

// NAVIGATION
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ROUTES_LINKS } from "@/utils/constants";

// FORM & VALIDATION
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation } from "@tanstack/react-query";
import {
    authRegisterData,
    authRegisterDefaultValues,
    authRegisterSchema,
} from "./schemas/authRegisterSchema";

// STORES & SERVICES
import { AuthActionService } from "../services";
import { saveCookieToken } from "@/utils/cookieActionsToken";
import { useUserStore } from "@/store/useUserStore";
import { useHeadquarterStore } from "@/store/useHeadquarterStore";
import { useOrganizationStore } from "@/store/useOrganizationStore";
import { COUNTRY_CODE_CATALOG, getTimezonesCatalog } from "@/utils/systemCatalogs";
import type { AuthRegisterPayload } from "@/types/apiTypes";

const CURRENCY_CATALOG = [
    { value: "MXN", label: "MXN — Peso Mexicano" },
    { value: "USD", label: "USD — Dólar" },
    { value: "COP", label: "COP — Peso Colombiano" },
    { value: "ARS", label: "ARS — Peso Argentino" },
    { value: "CLP", label: "CLP — Peso Chileno" },
    { value: "PEN", label: "PEN — Sol Peruano" },
    { value: "EUR", label: "EUR — Euro" },
];

const COUNTRY_DEFAULTS: Record<string, { currency: string; timezone: string }> = {
    MX: { currency: "MXN", timezone: "America/Mexico_City" },
    CO: { currency: "COP", timezone: "America/Bogota" },
    AR: { currency: "ARS", timezone: "America/Argentina/Buenos_Aires" },
    CL: { currency: "CLP", timezone: "America/Santiago" },
    PE: { currency: "PEN", timezone: "America/Lima" },
    ES: { currency: "EUR", timezone: "Europe/Madrid" },
    US: { currency: "USD", timezone: "America/New_York" },
    GT: { currency: "USD", timezone: "America/Guatemala" },
    CR: { currency: "USD", timezone: "America/Costa_Rica" },
    PA: { currency: "USD", timezone: "America/Panama" },
};

const TIMEZONE_OPTIONS = getTimezonesCatalog();

const INPUT_CLASS =
    "rounded-xl border-gray/20 dark:border-white/10 bg-gray-50/50 dark:bg-black-light/50 text-gray-dark dark:text-light-accent placeholder:text-gray/40 focus:ring-2 focus:ring-brand/30 transition-all";

export default function SignupView() {
    // ROUTER & STATES
    const router = useRouter();
    const [step, setStep] = useState<1 | 2>(1);
    const [showPassword, setShowPassword] = useState(false);

    // ZUSTAND STORES
    const { setToken, setUserInfo, setIsAuthenticated, setPermissions, setUserRole } =
        useUserStore();
    const { setCurrentHeadquarter, setAllHeadquarters } = useHeadquarterStore();
    const { setCurrentOrganization } = useOrganizationStore();

    // HOOK-FORM
    const {
        register,
        handleSubmit,
        trigger,
        watch,
        setValue,
        formState: { errors },
    } = useForm<authRegisterData>({
        resolver: zodResolver(authRegisterSchema),
        defaultValues: authRegisterDefaultValues,
    });

    const watchedCountry = watch("countryCode");
    const watchedCurrency = watch("defaultCurrency");
    const watchedTimezone = watch("defaultTimezone");

    // MUTATION REGISTRO
    const {
        mutate: handleRegister,
        isPending,
        isError,
        error,
    } = useMutation({
        mutationKey: ["register-organization-form"],
        mutationFn: (payload: AuthRegisterPayload) => AuthActionService.authRegister(payload),
        onSuccess: (res) => {
            saveCookieToken(res.user.token);
            setToken(res.user.token);
            setUserInfo(res.user);
            setUserRole(res.user.role);
            setPermissions(res.user.permissions);
            setIsAuthenticated(true);
            setCurrentOrganization(res.organization);
            setAllHeadquarters([res.headquarter.id]);
            setCurrentHeadquarter(res.headquarter);
            router.push(ROUTES_LINKS.admin_route);
        },
        onError: (err) => {
            console.error("ERROR AL REGISTRAR ORGANIZACIÓN ==>", err);
        },
    });

    const handleNextStep = async () => {
        const isValid = await trigger([
            "name",
            "lastName",
            "email",
            "phone",
            "password",
            "confirmPassword",
        ]);
        if (isValid) setStep(2);
    };

    const handleCountryChange = (countryCode: string) => {
        setValue("countryCode", countryCode, { shouldValidate: true });
        const preset = COUNTRY_DEFAULTS[countryCode];
        if (preset) {
            setValue("defaultCurrency", preset.currency, { shouldValidate: true });
            setValue("defaultTimezone", preset.timezone, { shouldValidate: true });
        }
    };

    const onSubmit = (data: authRegisterData) => {
        const { confirmPassword: _confirm, termsAndConditions: _terms, ...payload } = data;
        handleRegister(payload);
    };

    return (
        <>
            <BackgroundAuth>
                <TopAuth
                    breadcrumbText="Nuevo Registro"
                    pageTitle="Crea tu espacio de trabajo"
                    subtitle={
                        step === 1
                            ? "Paso 1 de 2 — Datos de la cuenta propietaria (Owner)."
                            : "Paso 2 de 2 — Configura tu organización y sede matriz."
                    }
                    showSocialLogin={false}
                />

                {/* Indicador de pasos */}
                <div className="mb-5 grid grid-cols-2 gap-2">
                    <button
                        type="button"
                        onClick={() => setStep(1)}
                        className={`flex items-center justify-center gap-2 py-2 px-3 rounded-xl text-xs font-semibold border transition-all cursor-pointer ${
                            step === 1
                                ? "border-brand bg-brand/10 text-brand dark:text-brand-light"
                                : "border-gray/15 dark:border-white/10 system-text-theme-muted"
                        }`}
                    >
                        <UserCheck className="size-3.5" />
                        1. Propietario
                    </button>
                    <button
                        type="button"
                        onClick={handleNextStep}
                        className={`flex items-center justify-center gap-2 py-2 px-3 rounded-xl text-xs font-semibold border transition-all cursor-pointer ${
                            step === 2
                                ? "border-brand bg-brand/10 text-brand dark:text-brand-light"
                                : "border-gray/15 dark:border-white/10 system-text-theme-muted"
                        }`}
                    >
                        <Building2 className="size-3.5" />
                        2. Negocio y Sede
                    </button>
                </div>

                {/* Formulario */}
                <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-4">
                    {step === 1 && (
                        <>
                            {/* Nombre y Apellidos */}
                            <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
                                <div>
                                    <Label
                                        htmlFor="signup-name"
                                        className="text-xs font-semibold text-gray-dark dark:text-light-accent tracking-wide uppercase"
                                    >
                                        Nombre <span className="text-error">*</span>
                                    </Label>
                                    <Input
                                        type="text"
                                        id="signup-name"
                                        placeholder="Carlos"
                                        size="md"
                                        {...register("name")}
                                        error={!!errors.name}
                                        className={INPUT_CLASS}
                                    />
                                    {errors.name?.message && (
                                        <ErrorMsgInput message={errors.name.message} />
                                    )}
                                </div>

                                <div>
                                    <Label
                                        htmlFor="signup-lastname"
                                        className="text-xs font-semibold text-gray-dark dark:text-light-accent tracking-wide uppercase"
                                    >
                                        Apellidos <span className="text-error">*</span>
                                    </Label>
                                    <Input
                                        type="text"
                                        id="signup-lastname"
                                        placeholder="Martínez"
                                        size="md"
                                        {...register("lastName")}
                                        error={!!errors.lastName}
                                        className={INPUT_CLASS}
                                    />
                                    {errors.lastName?.message && (
                                        <ErrorMsgInput message={errors.lastName.message} />
                                    )}
                                </div>
                            </div>

                            {/* Correo y Teléfono */}
                            <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
                                <div>
                                    <Label
                                        htmlFor="signup-email"
                                        className="text-xs font-semibold text-gray-dark dark:text-light-accent tracking-wide uppercase"
                                    >
                                        Correo <span className="text-error">*</span>
                                    </Label>
                                    <Input
                                        type="email"
                                        id="signup-email"
                                        placeholder="owner@tunegocio.com"
                                        size="md"
                                        {...register("email")}
                                        error={!!errors.email}
                                        className={INPUT_CLASS}
                                    />
                                    {errors.email?.message && (
                                        <ErrorMsgInput message={errors.email.message} />
                                    )}
                                </div>

                                <div>
                                    <Label
                                        htmlFor="signup-phone"
                                        className="text-xs font-semibold text-gray-dark dark:text-light-accent tracking-wide uppercase"
                                    >
                                        Teléfono <span className="text-error">*</span>
                                    </Label>
                                    <Input
                                        type="tel"
                                        id="signup-phone"
                                        placeholder="55 1234 5678"
                                        size="md"
                                        {...register("phone")}
                                        error={!!errors.phone}
                                        className={INPUT_CLASS}
                                    />
                                    {errors.phone?.message && (
                                        <ErrorMsgInput message={errors.phone.message} />
                                    )}
                                </div>
                            </div>

                            {/* Contraseña */}
                            <div>
                                <Label
                                    htmlFor="signup-password"
                                    className="text-xs font-semibold text-gray-dark dark:text-light-accent tracking-wide uppercase"
                                >
                                    Contraseña <span className="text-error">*</span>
                                </Label>
                                <div className="relative">
                                    <Input
                                        id="signup-password"
                                        type={showPassword ? "text" : "password"}
                                        placeholder="Mínimo 8 caracteres"
                                        size="md"
                                        autoComplete="new-password"
                                        {...register("password")}
                                        error={!!errors.password}
                                        className={`${INPUT_CLASS} pr-11`}
                                    />
                                    <button
                                        type="button"
                                        onClick={() => setShowPassword((prev) => !prev)}
                                        className="absolute right-3.5 top-1/2 -translate-y-1/2 p-1 text-gray/60 hover:text-gray-dark dark:text-gray-light/60 dark:hover:text-light transition-colors cursor-pointer"
                                        tabIndex={-1}
                                        aria-label={
                                            showPassword ? "Ocultar contraseña" : "Ver contraseña"
                                        }
                                    >
                                        {showPassword ? (
                                            <EyeIcon className="size-4.5 text-brand" />
                                        ) : (
                                            <EyeClosedIcon className="size-4.5 text-gray/60 dark:text-gray-light/60" />
                                        )}
                                    </button>
                                </div>
                                {errors.password?.message && (
                                    <ErrorMsgInput message={errors.password.message} />
                                )}
                            </div>

                            {/* Confirmar Contraseña */}
                            <div>
                                <Label
                                    htmlFor="signup-confirm-password"
                                    className="text-xs font-semibold text-gray-dark dark:text-light-accent tracking-wide uppercase"
                                >
                                    Confirmar Contraseña <span className="text-error">*</span>
                                </Label>
                                <Input
                                    id="signup-confirm-password"
                                    type={showPassword ? "text" : "password"}
                                    placeholder="Repite tu contraseña"
                                    size="md"
                                    autoComplete="new-password"
                                    {...register("confirmPassword")}
                                    error={!!errors.confirmPassword}
                                    className={INPUT_CLASS}
                                />
                                {errors.confirmPassword?.message && (
                                    <ErrorMsgInput message={errors.confirmPassword.message} />
                                )}
                            </div>

                            <div className="pt-2">
                                <Button
                                    type="button"
                                    variant="solid"
                                    typeButton="primary"
                                    size="md"
                                    onClick={handleNextStep}
                                    endIcon={<ArrowRight className="size-4" />}
                                    className="w-full h-11 justify-center rounded-xl font-semibold shadow-theme-xs hover:shadow-theme-md transition-all"
                                >
                                    Continuar: Datos del negocio
                                </Button>
                            </div>
                        </>
                    )}

                    {step === 2 && (
                        <>
                            {/* Organización y Sede Matriz */}
                            <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
                                <div>
                                    <Label
                                        htmlFor="signup-org-name"
                                        className="text-xs font-semibold text-gray-dark dark:text-light-accent tracking-wide uppercase"
                                    >
                                        Organización / Negocio <span className="text-error">*</span>
                                    </Label>
                                    <Input
                                        type="text"
                                        id="signup-org-name"
                                        placeholder="Ej. Clínica Dental Sonrisas"
                                        size="md"
                                        {...register("organizationName")}
                                        error={!!errors.organizationName}
                                        className={INPUT_CLASS}
                                    />
                                    {errors.organizationName?.message && (
                                        <ErrorMsgInput message={errors.organizationName.message} />
                                    )}
                                </div>

                                <div>
                                    <Label
                                        htmlFor="signup-hq-name"
                                        className="text-xs font-semibold text-gray-dark dark:text-light-accent tracking-wide uppercase"
                                    >
                                        Sede Matriz <span className="text-error">*</span>
                                    </Label>
                                    <Input
                                        type="text"
                                        id="signup-hq-name"
                                        placeholder="Ej. Sucursal Centro"
                                        size="md"
                                        {...register("headquarterName")}
                                        error={!!errors.headquarterName}
                                        className={INPUT_CLASS}
                                    />
                                    {errors.headquarterName?.message && (
                                        <ErrorMsgInput message={errors.headquarterName.message} />
                                    )}
                                </div>
                            </div>

                            {/* País y Moneda */}
                            <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
                                <div>
                                    <Label
                                        htmlFor="signup-country"
                                        className="text-xs font-semibold text-gray-dark dark:text-light-accent tracking-wide uppercase"
                                    >
                                        País <span className="text-error">*</span>
                                    </Label>
                                    <Select
                                        id="signup-country"
                                        size="md"
                                        options={COUNTRY_CODE_CATALOG}
                                        value={watchedCountry}
                                        onChange={(e) => handleCountryChange(e.target.value)}
                                    />
                                    {errors.countryCode?.message && (
                                        <ErrorMsgInput message={errors.countryCode.message} />
                                    )}
                                </div>

                                <div>
                                    <Label
                                        htmlFor="signup-currency"
                                        className="text-xs font-semibold text-gray-dark dark:text-light-accent tracking-wide uppercase"
                                    >
                                        Moneda <span className="text-error">*</span>
                                    </Label>
                                    <Select
                                        id="signup-currency"
                                        size="md"
                                        options={CURRENCY_CATALOG}
                                        value={watchedCurrency}
                                        onChange={(e) =>
                                            setValue("defaultCurrency", e.target.value, {
                                                shouldValidate: true,
                                            })
                                        }
                                    />
                                    {errors.defaultCurrency?.message && (
                                        <ErrorMsgInput message={errors.defaultCurrency.message} />
                                    )}
                                </div>
                            </div>

                            {/* Zona Horaria */}
                            <div>
                                <Label
                                    htmlFor="signup-timezone"
                                    className="text-xs font-semibold text-gray-dark dark:text-light-accent tracking-wide uppercase"
                                >
                                    Zona Horaria <span className="text-error">*</span>
                                </Label>
                                <Select
                                    id="signup-timezone"
                                    size="md"
                                    options={TIMEZONE_OPTIONS}
                                    value={watchedTimezone}
                                    onChange={(e) =>
                                        setValue("defaultTimezone", e.target.value, {
                                            shouldValidate: true,
                                        })
                                    }
                                />
                                {errors.defaultTimezone?.message && (
                                    <ErrorMsgInput message={errors.defaultTimezone.message} />
                                )}
                            </div>

                            {/* Dirección de la Sede Matriz */}
                            <div>
                                <Label
                                    htmlFor="signup-hq-address"
                                    className="text-xs font-semibold text-gray-dark dark:text-light-accent tracking-wide uppercase"
                                >
                                    Dirección de Sede Matriz <span className="text-error">*</span>
                                </Label>
                                <Input
                                    type="text"
                                    id="signup-hq-address"
                                    placeholder="Av. Reforma #120, Col. Centro"
                                    size="md"
                                    {...register("headquarterAddress")}
                                    error={!!errors.headquarterAddress}
                                    className={INPUT_CLASS}
                                />
                                {errors.headquarterAddress?.message && (
                                    <ErrorMsgInput message={errors.headquarterAddress.message} />
                                )}
                            </div>

                            {/* Ciudad y Estado */}
                            <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
                                <div>
                                    <Label
                                        htmlFor="signup-hq-city"
                                        className="text-xs font-semibold text-gray-dark dark:text-light-accent tracking-wide uppercase"
                                    >
                                        Ciudad <span className="text-error">*</span>
                                    </Label>
                                    <Input
                                        type="text"
                                        id="signup-hq-city"
                                        placeholder="Ciudad de México"
                                        size="md"
                                        {...register("headquarterCity")}
                                        error={!!errors.headquarterCity}
                                        className={INPUT_CLASS}
                                    />
                                    {errors.headquarterCity?.message && (
                                        <ErrorMsgInput message={errors.headquarterCity.message} />
                                    )}
                                </div>

                                <div>
                                    <Label
                                        htmlFor="signup-hq-state"
                                        className="text-xs font-semibold text-gray-dark dark:text-light-accent tracking-wide uppercase"
                                    >
                                        Estado / Provincia <span className="text-error">*</span>
                                    </Label>
                                    <Input
                                        type="text"
                                        id="signup-hq-state"
                                        placeholder="CDMX"
                                        size="md"
                                        {...register("headquarterState")}
                                        error={!!errors.headquarterState}
                                        className={INPUT_CLASS}
                                    />
                                    {errors.headquarterState?.message && (
                                        <ErrorMsgInput message={errors.headquarterState.message} />
                                    )}
                                </div>
                            </div>

                            {/* Términos y Condiciones */}
                            <div className="flex items-start gap-2.5 pt-1">
                                <Checkbox
                                    id="signup-terms"
                                    {...register("termsAndConditions")}
                                    error={!!errors.termsAndConditions}
                                />
                                <label
                                    htmlFor="signup-terms"
                                    className="cursor-pointer text-xs sm:text-sm text-gray dark:text-gray-light leading-relaxed select-none pt-0.5"
                                >
                                    Acepto los{" "}
                                    <span className="font-semibold text-brand hover:underline dark:text-brand-light">
                                        Términos y Condiciones
                                    </span>{" "}
                                    y la{" "}
                                    <span className="font-semibold text-brand hover:underline dark:text-brand-light">
                                        Política de Privacidad
                                    </span>
                                    .
                                </label>
                            </div>
                            {errors.termsAndConditions?.message && (
                                <ErrorMsgInput message={errors.termsAndConditions.message} />
                            )}

                            {/* Acciones Paso 2 */}
                            <div className="flex items-center gap-2.5 pt-2">
                                <Button
                                    type="button"
                                    variant="outline"
                                    typeButton="secondary"
                                    size="md"
                                    disabled={isPending}
                                    onClick={() => setStep(1)}
                                    startIcon={<ArrowLeft className="size-4" />}
                                    className="h-11 rounded-xl shrink-0"
                                >
                                    Atrás
                                </Button>
                                <Button
                                    disabled={isPending}
                                    type="submit"
                                    variant="solid"
                                    typeButton="primary"
                                    size="md"
                                    className="flex-1 h-11 justify-center rounded-xl font-semibold shadow-theme-xs hover:shadow-theme-md transition-all"
                                >
                                    {isPending ? (
                                        <span className="flex gap-2 items-center">
                                            <Loader2 className="size-4 animate-spin" />
                                            Creando espacio...
                                        </span>
                                    ) : (
                                        <span>Crear cuenta y entrar</span>
                                    )}
                                </Button>
                            </div>
                        </>
                    )}
                </form>

                {/* Redirección a Iniciar Sesión */}
                <div className="mt-6 pt-5 border-t border-gray/10 dark:border-white/10 text-center">
                    <p className="text-xs sm:text-sm text-gray dark:text-gray-light">
                        ¿Ya tienes una cuenta?{" "}
                        <Link
                            href={ROUTES_LINKS.signin_route}
                            className="font-semibold text-brand hover:underline dark:text-brand-light transition-colors"
                        >
                            Iniciar Sesión
                        </Link>
                    </p>
                </div>
            </BackgroundAuth>

            {isError && (
                <Alert
                    title="Error al crear cuenta"
                    message={error?.message || "No se pudo completar el registro."}
                    variant="error"
                    timer={3500}
                    position="top-center"
                />
            )}
        </>
    );
}
