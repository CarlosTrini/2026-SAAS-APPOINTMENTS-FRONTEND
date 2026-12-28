'use client';

import axios from 'axios';
import { useUserStore } from '@/store/useUserStore';
import { useHeadquarterStore } from '@/store/useHeadquarterStore';
import { useOrganizationStore } from '@/store/useOrganizationStore';
import { deleteCookieToken } from '@/utils/cookieActionsToken';
import { ROUTES_LINKS } from '@/utils/constants';


const API_BASE_URL =
    process.env.NEXT_PUBLIC_API_URL ||
    (typeof window !== 'undefined' && window.location.hostname === 'localhost'
        ? 'http://localhost:3000/api/v1'
        : '/api/v1');

export const apiClient = axios.create({
    baseURL: API_BASE_URL,
    timeout: 10000,
    withCredentials: true,
    headers: {
        'Content-Type': 'application/json',
    },
});

// Interceptor de request: adjunta Bearer token desde useUserStore si existe
apiClient.interceptors.request.use(
    (config) => {
        const token = useUserStore.getState().token;
        if (token) {
            config.headers.Authorization = `Bearer ${token}`;
        }
        return config;
    },
    (error) => Promise.reject(error)
);

// Interceptor de response: limpia sesión global y redirige a login ante 401 Unauthorized
apiClient.interceptors.response.use(
    (response) => response,
    (error) => {
        if (error?.response?.status === 401 && typeof window !== 'undefined') {
            useUserStore.getState().clearAllSession();
            useHeadquarterStore.getState().clearHeadquarter();
            useOrganizationStore.getState().clearOrganization();
            deleteCookieToken();

            if (!window.location.pathname.startsWith('/auth')) {
                window.location.href = ROUTES_LINKS.signin_route;
            }
        }
        return Promise.reject(error);
    }
);
