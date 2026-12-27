import { ForgotPasswordView } from "@/features/auth";

export const metadata = {
    title: "Recuperar contraseña",
    description: "Solicita un enlace para restablecer tu contraseña",
};

export default function ForgotPasswordPage() {
    return <ForgotPasswordView />;
}
