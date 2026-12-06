export type AuthUser = {
    id: number;
    name: string;
    email: string;
};

export type LinkStatus = 'active' | 'inactive' | 'expired';

export type ShortLink = {
    id: number;
    code: string;
    url: string;
    clicks: number;
    is_active: boolean;
    expires_at: string | null;
    created_at: string;
    status: LinkStatus;
};

export type PaginatorLink = {
    url: string | null;
    label: string;
    active: boolean;
};

export type Paginator<T> = {
    data: T[];
    current_page: number;
    last_page: number;
    from: number | null;
    to: number | null;
    total: number;
    links: PaginatorLink[];
};

declare module '@inertiajs/core' {
    export interface InertiaConfig {
        sharedPageProps: {
            name: string;
            status: string | null;
            auth: { user: AuthUser | null };
        };
        flashDataType: {
            success?: string;
            error?: string;
        };
    }
}
