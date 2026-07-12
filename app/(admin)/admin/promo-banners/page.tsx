"use client";

import { useQuery } from "@tanstack/react-query";
import { Plus } from "lucide-react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { DataTable } from "@/components/data-table";
import { columns, PromoBanner } from "./columns";
import { AdminTableSkeleton } from "@/components/skeletons/admin-skeletons";
import api from "@/lib/axios";

const fetchBanners = async (): Promise<PromoBanner[]> => {
    const { data } = await api.get("/promo-banners?all=true");
    return data;
};

export default function AdminPromoBannersPage() {
    const { data, isLoading, isError } = useQuery({
        queryKey: ["promo-banners"],
        queryFn: fetchBanners,
    });

    return (
        <div className="space-y-6">
            {/* Header */}
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="font-serif text-3xl font-bold">Promo Banners</h1>
                    <p className="text-muted-foreground">Manage promotional festival & occasion banners for storefront pages</p>
                </div>
                <Link href="/admin/promo-banners/new">
                    <Button className="gap-2 cursor-pointer">
                        <Plus className="h-4 w-4" /> Add Banner
                    </Button>
                </Link>
            </div>

            {/* Content */}
            {isLoading ? (
                <AdminTableSkeleton />
            ) : isError ? (
                <div className="p-4 text-red-500 bg-red-50 rounded-lg">
                    Error loading promo banners. Please try again.
                </div>
            ) : (
                <DataTable columns={columns} data={data || []} />
            )}
        </div>
    );
}
