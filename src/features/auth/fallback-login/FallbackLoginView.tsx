"use client";

import { Building2, Loader2, LogOut } from "lucide-react";
import Button from "@/components/ui/button/Button";
import { useLogout } from "@/hooks/useLogout";
import { useUserStore } from "@/store/useUserStore";

export default function FallbackLoginView() {
    const { userInfo } = useUserStore();
    const { logout, isPendingLogout } = useLogout();

    return (
        <main className="min-h-screen w-full flex items-center justify-center p-4 bg-light dark:bg-black-light">
            <div className="max-w-md w-full rounded-2xl system-generic-border system-bg-theme-light-dark p-6 sm:p-8 text-center shadow-theme-md space-y-5">
                <div className="mx-auto flex size-14 items-center justify-center rounded-2xl bg-warning/10 text-warning">
                    <Building2 className="size-7" />
                </div>

                <div className="space-y-2">
                    <h1 className="text-lg sm:text-xl font-bold text-gray-dark dark:text-light-accent">
                        Sin sedes asignadas
                    </h1>
                    <p className="text-xs sm:text-sm system-text-theme-light-gray leading-relaxed">
                        {userInfo?.name ? `Hola ${userInfo.name}, tu` : "Tu"} cuenta aún no tiene
                        ninguna sede asignada para acceder al panel. Comunícate con un administrador
                        de tu organización para que te asigne una sucursal.
                    </p>
                </div>

                <div className="pt-2">
                    <Button
                        type="button"
                        variant="solid"
                        typeButton="error"
                        size="md"
                        disabled={isPendingLogout}
                        onClick={() => logout()}
                        startIcon={
                            isPendingLogout ? (
                                <Loader2 className="size-4 animate-spin" />
                            ) : (
                                <LogOut className="size-4" />
                            )
                        }
                        className="w-full justify-center rounded-xl"
                    >
                        {isPendingLogout ? "Cerrando sesión..." : "Cerrar sesión"}
                    </Button>
                </div>
            </div>
        </main>
    );
}
