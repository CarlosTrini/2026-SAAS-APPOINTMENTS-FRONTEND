import { FallbackLoginView } from "@/features/auth";

export const metadata = {
    title: "Sin sedes asignadas",
    description: "Tu cuenta no cuenta con sedes asignadas actualmente",
};

export default function FallbackLoginPage() {
    return <FallbackLoginView />;
}
