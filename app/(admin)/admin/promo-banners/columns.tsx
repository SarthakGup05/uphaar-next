"use client";

import { ColumnDef } from "@tanstack/react-table";
import { MoreHorizontal, ArrowUpDown } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuLabel,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
    AlertDialog,
    AlertDialogAction,
    AlertDialogCancel,
    AlertDialogContent,
    AlertDialogDescription,
    AlertDialogFooter,
    AlertDialogHeader,
    AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import Image from "next/image";
import { Badge } from "@/components/ui/badge";
import Link from "next/link";
import api from "@/lib/axios";
import { toast } from "sonner";
import { useState } from "react";
import { useQueryClient } from "@tanstack/react-query";

export type PromoBanner = {
    id: number;
    title: string;
    subtitle: string | null;
    image: string;
    link: string;
    isActive: boolean;
    startDate: string | null;
    endDate: string | null;
};

export const columns: ColumnDef<PromoBanner>[] = [
    {
        accessorKey: "image",
        header: "Image",
        cell: ({ row }) => {
            const banner = row.original;
            return (
                <div className="relative h-12 w-24 overflow-hidden rounded-md border border-stone-200">
                    <Image
                        src={banner.image}
                        alt={banner.title}
                        fill
                        className="object-cover"
                    />
                </div>
            );
        },
    },
    {
        accessorKey: "title",
        header: ({ column }) => {
            return (
                <Button
                    variant="ghost"
                    onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
                >
                    Title
                    <ArrowUpDown className="ml-2 h-4 w-4" />
                </Button>
            );
        },
        cell: ({ row }) => {
            const title = row.getValue("title") as string;
            return <div className="font-semibold">{title || <span className="text-stone-400 italic">Graphical Banner</span>}</div>;
        }
    },
    {
        accessorKey: "subtitle",
        header: "Subtitle",
        cell: ({ row }) => <div className="truncate max-w-[200px]">{row.getValue("subtitle") || "-"}</div>,
    },
    {
        accessorKey: "dateRange",
        header: "Active Period",
        cell: ({ row }) => {
            const banner = row.original;
            if (!banner.startDate && !banner.endDate) {
                return <span className="text-xs text-stone-500 italic">Always Active</span>;
            }
            const start = banner.startDate ? new Date(banner.startDate).toLocaleDateString("en-IN", { day: "numeric", month: "short" }) : "Indefinite";
            const end = banner.endDate ? new Date(banner.endDate).toLocaleDateString("en-IN", { day: "numeric", month: "short" }) : "Indefinite";
            return <span className="text-xs font-mono">{start} - {end}</span>;
        },
    },
    {
        accessorKey: "isActive",
        header: "Status",
        cell: ({ row }) => {
            const isActive = row.getValue("isActive");
            return (
                <Badge variant={isActive ? "default" : "secondary"}>
                    {isActive ? "Active" : "Inactive"}
                </Badge>
            );
        },
    },
    {
        id: "actions",
        cell: ({ row }) => <PromoBannerActions banner={row.original} />,
    },
];

function PromoBannerActions({ banner }: { banner: PromoBanner }) {
    const [open, setOpen] = useState(false);
    const [isLoading, setIsLoading] = useState(false);
    const queryClient = useQueryClient();

    const deleteBanner = async () => {
        setIsLoading(true);
        try {
            await api.delete(`/promo-banners/${banner.id}`);
            toast.success("Promo banner deleted successfully");
            queryClient.invalidateQueries({ queryKey: ["promo-banners"] });
        } catch (e) {
            console.error(e);
            toast.error("Failed to delete promo banner");
        } finally {
            setIsLoading(false);
            setOpen(false);
        }
    };

    return (
        <>
            <AlertDialog open={open} onOpenChange={setOpen}>
                <AlertDialogContent>
                    <AlertDialogHeader>
                        <AlertDialogTitle>Are you absolutely sure?</AlertDialogTitle>
                        <AlertDialogDescription>
                            This action cannot be undone. This will permanently delete the promo banner
                            "{banner.title}" and remove it from the homepage and shop page.
                        </AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                        <AlertDialogCancel disabled={isLoading}>Cancel</AlertDialogCancel>
                        <AlertDialogAction
                            onClick={(e) => {
                                e.preventDefault();
                                deleteBanner();
                            }}
                            className="bg-red-600 hover:bg-red-700 text-white"
                            disabled={isLoading}
                        >
                            {isLoading ? "Deleting..." : "Delete"}
                        </AlertDialogAction>
                    </AlertDialogFooter>
                </AlertDialogContent>
            </AlertDialog>

            <DropdownMenu>
                <DropdownMenuTrigger asChild>
                    <Button variant="ghost" className="h-8 w-8 p-0 cursor-pointer">
                        <span className="sr-only">Open menu</span>
                        <MoreHorizontal className="h-4 w-4" />
                    </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end">
                    <DropdownMenuLabel>Actions</DropdownMenuLabel>
                    <DropdownMenuItem
                        onClick={() => {
                            navigator.clipboard.writeText(banner.title);
                            toast.success("Title copied");
                        }}
                        className="cursor-pointer"
                    >
                        Copy title
                    </DropdownMenuItem>
                    <DropdownMenuSeparator />
                    <DropdownMenuItem asChild>
                        <Link href={`/admin/promo-banners/${banner.id}`} className="w-full cursor-pointer">
                            Edit Banner
                        </Link>
                    </DropdownMenuItem>
                    <DropdownMenuItem
                        onSelect={() => setOpen(true)}
                        className="text-red-600 focus:text-red-600 cursor-pointer"
                    >
                        Delete Banner
                    </DropdownMenuItem>
                </DropdownMenuContent>
            </DropdownMenu>
        </>
    );
}
