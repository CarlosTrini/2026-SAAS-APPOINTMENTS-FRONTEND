"use client";

import Link from "next/link";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation } from "@tanstack/react-query";
import { ArrowLeft, CheckCircle2, Loader2, Mail } from "lucide-react";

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
    ForgotPasswordData,
    forgotPasswordDefaultValues,
    forgotPasswordSchema,
} from "./schemas/forgotPasswordSchema";

export default function ForgotPasswordView() {
    const {
        register,
        handleSubmit,
        formState: { errors },
    } = useForm<ForgotPasswordData>({
        resolver: zodResolver(forgotPasswordSchema),
        defaultValues: forgotPasswordDefaultValues,
    });

    const {
        mutate: handleRequestReset,
        data: resetResponse,
        isPending,
        isSuccess,
        isError,
        error,
    } = useMutation({
        mutationKey: ["forgot-password-form"],
        mutationFn: (data: ForgotPasswordData) =>
            AuthActionService.requestPasswordReset(data.email),
    });

    const onSubmit = (data: ForgotPasswordData) => {
        handleRequestReset(data);
    };

    return (
        <>
            <BackgroundAuth>
                <TopAuth
                    breadcrumbText="Recuperar Acceso"
                    pageTitle="¿Olvidaste tu contraseña?"
                    subtitle="Ingresa el correo asociado a tu cuenta y te enviaremos un enlace para restablecerla."
                    showSocialLogin={false}
                />

                {isSuccess && resetResponse ? (
                    <div className="space-y-4">
                        <div className="p-5 rounded-2xl border border-success/25 bg-success/5 space-y-3">
                            <div className="flex items-center gap-2.5 text-success">
                                <CheckCircle2 className="size-5 shrink-0" />
                                <h3 className="text-sm font-bold">Enlace enviado</h3>
                            </div>
                            <p className="text-xs sm:text-sm system-text-theme-light-gray leading-relaxed">
                                {resetResponse.message}
                            </p>

                            {/* Acceso directo en entorno local/mock para probar el flujo completo */}
                            {resetResponse.mockResetToken && (
                                <div className="pt-2 border-t border-success/15">
                                    <p className="text-[11px] system-text-theme-muted mb-2">
                                        Modo demo (sin servidor SMTP): abre el enlace generado para probar el cambio de contraseña.
                                    </p>
                                    <Link
                                        href={`${ROUTES_LINKS.reset_password_route}?token=${encodeURIComponent(
                                            resetResponse.mockResetToken
                                        )}`}
                                        className="inline-flex items-center gap-1.5 text-xs font-semibold text-brand hover:underline dark:text-brand-light"
                                    >
                                        Ir a restablecer contraseña →
                                    </Link>
                                </div>
                            )}
                        </div>

                        <Link href={ROUTES_LINKS.signin_route} className="block">
                            <Button
                                type="button"
                                variant="outline"
                                typeButton="secondary"
                                size="md"
                                startIcon={<ArrowLeft className="size-4" />}
                                className="w-full h-11 justify-center rounded-xl"
                            >
                                Volver a iniciar sesión
                            </Button>
                        </Link>
                    </div>
                ) : (
                    <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-4">
                        <div>
                            <Label
                                htmlFor="forgot-email"
                                className="text-xs font-semibold text-gray-dark dark:text-light-accent tracking-wide uppercase"
                            >
                                Correo Electrónico <span className="text-error">*</span>
                            </Label>
                            <Input
                                id="forgot-email"
                                type="email"
                                placeholder="usuario@tunegocio.com"
                                size="md"
                                {...register("email")}
                                error={!!errors.email}
                                className="rounded-xl border-gray/20 dark:border-white/10 bg-gray-50/50 dark:bg-black-light/50 text-gray-dark dark:text-light-accent placeholder:text-gray/40 focus:ring-2 focus:ring-brand/30 transition-all"
                            />
                            {errors.email?.message && (
                                <ErrorMsgInput message={errors.email.message} />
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
                                        <Mail className="size-4" />
                                    )
                                }
                                className="w-full h-11 justify-center rounded-xl font-semibold shadow-theme-xs hover:shadow-theme-md transition-all"
                            >
                                {isPending ? "Enviando enlace..." : "Enviar enlace de recuperación"}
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
                    title="Error al enviar solicitud"
                    message={error?.message || "No se pudo procesar tu solicitud."}
                    variant="error"
                    timer={3000}
                    position="top-center"
                />
            )}
        </>
    );
}
