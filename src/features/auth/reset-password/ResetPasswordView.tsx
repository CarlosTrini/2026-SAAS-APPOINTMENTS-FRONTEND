"use client";

import { useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation } from "@tanstack/react-query";
import {
    AlertTriangle,
    ArrowLeft,
    CheckCircle2,
    EyeClosedIcon,
    EyeIcon,
    KeyRound,
    Loader2,
} from "lucide-react";

import BackgroundAuth from "../components/BackgroundAuth";
import TopAuth from "../components/TopAuth";
import Input from "@/components/form/input/InputField";
import Label from "@/components/form/Label";
import ErrorMsgInput from "@/components/form/ErrorMsgInput";
import Button from "@/components/ui/button/Button";
import Alert from "@/components/ui/alert/Alert";
import { ROUTES_LINKS } from "@/utils/constants";
import { AuthActionService } from "../services";
import {
    ResetPasswordData,
    resetPasswordDefaultValues,
    resetPasswordSchema,
} from "./schemas/resetPasswordSchema";

const INPUT_CLASS =
    "rounded-xl border-gray/20 dark:border-white/10 bg-gray-50/50 dark:bg-black-light/50 text-gray-dark dark:text-light-accent placeholder:text-gray/40 focus:ring-2 focus:ring-brand/30 transition-all";

export default function ResetPasswordView() {
    const searchParams = useSearchParams();
    const token = searchParams.get("token") || "";
    const [showPassword, setShowPassword] = useState(false);

    const {
        register,
        handleSubmit,
        formState: { errors },
    } = useForm<ResetPasswordData>({
        resolver: zodResolver(resetPasswordSchema),
        defaultValues: resetPasswordDefaultValues,
    });

    const {
        mutate: handleResetPassword,
        data: resetResult,
        isPending,
        isSuccess,
        isError,
        error,
    } = useMutation({
        mutationKey: ["reset-password-form"],
        mutationFn: (data: ResetPasswordData) =>
            AuthActionService.resetPassword({
                token,
                password: data.password,
            }),
    });

    const onSubmit = (data: ResetPasswordData) => {
        handleResetPassword(data);
    };

    return (
        <>
            <BackgroundAuth>
                <TopAuth
                    breadcrumbText="Seguridad"
                    pageTitle="Nueva contraseña"
                    subtitle="Crea una contraseña segura para volver a acceder a tu cuenta."
                    showSocialLogin={false}
                />

                {!token ? (
                    <div className="space-y-4">
                        <div className="p-5 rounded-2xl border border-warning/30 bg-warning/5 space-y-2.5">
                            <div className="flex items-center gap-2 text-warning">
                                <AlertTriangle className="size-5 shrink-0" />
                                <h3 className="text-sm font-bold">Enlace inválido o expirado</h3>
                            </div>
                            <p className="text-xs sm:text-sm system-text-theme-light-gray leading-relaxed">
                                No encontramos un token de recuperación válido. Solicita un nuevo enlace para restablecer tu contraseña.
                            </p>
                        </div>

                        <Link href={ROUTES_LINKS.forgot_password_route} className="block">
                            <Button
                                type="button"
                                variant="solid"
                                typeButton="primary"
                                size="md"
                                className="w-full h-11 justify-center rounded-xl"
                            >
                                Solicitar nuevo enlace
                            </Button>
                        </Link>
                    </div>
                ) : isSuccess && resetResult ? (
                    <div className="space-y-4">
                        <div className="p-5 rounded-2xl border border-success/25 bg-success/5 space-y-2.5">
                            <div className="flex items-center gap-2 text-success">
                                <CheckCircle2 className="size-5 shrink-0" />
                                <h3 className="text-sm font-bold">Contraseña actualizada</h3>
                            </div>
                            <p className="text-xs sm:text-sm system-text-theme-light-gray leading-relaxed">
                                {resetResult.message}
                            </p>
                        </div>

                        <Link href={ROUTES_LINKS.signin_route} className="block">
                            <Button
                                type="button"
                                variant="solid"
                                typeButton="primary"
                                size="md"
                                className="w-full h-11 justify-center rounded-xl font-semibold"
                            >
                                Ir a Iniciar Sesión
                            </Button>
                        </Link>
                    </div>
                ) : (
                    <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-4">
                        {/* Nueva Contraseña */}
                        <div>
                            <Label
                                htmlFor="reset-password"
                                className="text-xs font-semibold text-gray-dark dark:text-light-accent tracking-wide uppercase"
                            >
                                Nueva Contraseña <span className="text-error">*</span>
                            </Label>
                            <div className="relative">
                                <Input
                                    id="reset-password"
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
                                htmlFor="reset-confirm-password"
                                className="text-xs font-semibold text-gray-dark dark:text-light-accent tracking-wide uppercase"
                            >
                                Confirmar Contraseña <span className="text-error">*</span>
                            </Label>
                            <Input
                                id="reset-confirm-password"
                                type={showPassword ? "text" : "password"}
                                placeholder="Repite tu nueva contraseña"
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

                        <div className="pt-1">
                            <Button
                                disabled={isPending}
                                type="submit"
                                variant="solid"
                                typeButton="primary"
                                size="md"
                                startIcon={
                                    isPending ? (
                                        <Loader2 className="size-4 animate-spin" />
                                    ) : (
                                        <KeyRound className="size-4" />
                                    )
                                }
                                className="w-full h-11 justify-center rounded-xl font-semibold shadow-theme-xs hover:shadow-theme-md transition-all"
                            >
                                {isPending ? "Guardando..." : "Restablecer contraseña"}
                            </Button>
                        </div>
                    </form>
                )}

                <div className="mt-6 pt-5 border-t border-gray/10 dark:border-white/10 text-center">
                    <Link
                        href={ROUTES_LINKS.signin_route}
                        className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-semibold text-brand hover:underline dark:text-brand-light transition-colors"
                    >
                        <ArrowLeft className="size-3.5" />
                        Volver a Iniciar Sesión
                    </Link>
                </div>
            </BackgroundAuth>

            {isError && (
                <Alert
                    title="Error al restablecer"
                    message={error?.message || "No se pudo actualizar tu contraseña."}
                    variant="error"
                    timer={3000}
                    position="top-center"
                />
            )}
        </>
    );
}
