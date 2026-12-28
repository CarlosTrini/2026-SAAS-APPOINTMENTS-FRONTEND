"use client";

import { useMutation } from "@tanstack/react-query";
import { AuthActionService } from "@/features/auth/services";
import { useUserStore } from "@/store/useUserStore";
import { useHeadquarterStore } from "@/store/useHeadquarterStore";
import { useOrganizationStore } from "@/store/useOrganizationStore";
import { deleteCookieToken } from "@/utils/cookieActionsToken";
import { ROUTES_LINKS } from "@/utils/constants";

export const useLogout = () => {
    const { clearAllSession } = useUserStore();
    const { clearHeadquarter } = useHeadquarterStore();
    const { clearOrganization } = useOrganizationStore();

    const { mutate: logout, isPending } = useMutation({
        mutationKey: ["logout-system"],
        mutationFn: () => AuthActionService.authLogout(),
        onSettled: () => {
            deleteCookieToken();
            clearAllSession();
            clearHeadquarter();
            clearOrganization();
            window.location.replace(ROUTES_LINKS.signin_route);
        },
    });

    return {
        logout,
        isPendingLogout: isPending,
    };
};
