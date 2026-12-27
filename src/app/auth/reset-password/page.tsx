import { Suspense } from "react";
import { ResetPasswordView } from "@/features/auth";

export const metadata = {
    title: "Restablecer contraseña",
    description: "Crea una nueva contraseña para tu cuenta",
};

export default function ResetPasswordPage() {
    return (
        <Suspense fallback={null}>
            <ResetPasswordView />
        </Suspense>
    );
}
