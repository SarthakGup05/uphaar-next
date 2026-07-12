"use client";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Button } from "@/components/ui/button";
import {
    Form,
    FormControl,
    FormField,
    FormItem,
    FormLabel,
    FormMessage,
    FormDescription,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { useRouter } from "next/navigation";
import { Loader2 } from "lucide-react";
import { ImageUpload } from "@/components/admin/image-upload";
import { toast } from "sonner";
import { Switch } from "@/components/ui/switch";
import { promoBannerSchema, type PromoBannerFormValues } from "@/lib/schemas";

export default function NewPromoBannerPage() {
    const router = useRouter();

    const form = useForm<PromoBannerFormValues>({
        resolver: zodResolver(promoBannerSchema) as any,
        defaultValues: {
            title: "",
            subtitle: "",
            image: "",
            link: "/shop",
            isActive: true,
            startDate: "",
            endDate: "",
        },
    });

    const isSubmitting = form.formState.isSubmitting;

    const onSubmit = async (values: PromoBannerFormValues) => {
        try {
            const response = await fetch("/api/promo-banners", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    ...values,
                    startDate: values.startDate || null,
                    endDate: values.endDate || null,
                }),
            });

            if (!response.ok) {
                const errorData = await response.json();
                throw new Error(errorData.error || "Failed to create promo banner");
            }

            toast.success("Promo banner created successfully");
            router.refresh();
            router.push("/admin/promo-banners");
        } catch (error) {
            console.error(error);
            toast.error("Failed to create promo banner");
        }
    };

    return (
        <div className="max-w-2xl mx-auto space-y-6 p-6">
            <div>
                <h1 className="text-2xl font-bold font-serif">Add New Promo Banner</h1>
                <p className="text-muted-foreground">Create a banner section for festivals & special store occasions.</p>
            </div>

            <Form {...form}>
                <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
                    <FormField
                        control={form.control}
                        name="title"
                        render={({ field }) => (
                            <FormItem>
                                <FormLabel>Banner Title</FormLabel>
                                <FormControl>
                                    <Input
                                        placeholder="Diwali Festive Offer"
                                        maxLength={100}
                                        {...field}
                                    />
                                </FormControl>
                                <FormDescription>
                                    {field.value?.length || 0} / 100
                                </FormDescription>
                                <FormMessage />
                            </FormItem>
                        )}
                    />

                    <FormField
                        control={form.control}
                        name="subtitle"
                        render={({ field }) => (
                            <FormItem>
                                <FormLabel>Banner Subtitle / Description</FormLabel>
                                <FormControl>
                                    <Textarea
                                        placeholder="Get flat 15% off on all concrete decor & candles. Valid till 20th Nov."
                                        className="resize-none"
                                        maxLength={200}
                                        {...field}
                                    />
                                </FormControl>
                                <FormDescription>
                                    {field.value?.length || 0} / 200
                                </FormDescription>
                                <FormMessage />
                            </FormItem>
                        )}
                    />

                    <FormField
                        control={form.control}
                        name="image"
                        render={({ field }) => (
                            <FormItem>
                                <FormLabel>Banner Image (Recommended size: 1200x400 for top/mid section banner)</FormLabel>
                                <FormControl>
                                    <ImageUpload
                                        value={field.value}
                                        onChange={field.onChange}
                                        folder="/banners"
                                    />
                                </FormControl>
                                <FormMessage />
                            </FormItem>
                        )}
                    />

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <FormField
                            control={form.control}
                            name="link"
                            render={({ field }) => (
                                <FormItem>
                                    <FormLabel>CTA Redirect URL</FormLabel>
                                    <FormControl>
                                        <Input
                                            placeholder="/shop?category=candles"
                                            {...field}
                                        />
                                    </FormControl>
                                    <FormMessage />
                                </FormItem>
                            )}
                        />

                        <FormField
                            control={form.control}
                            name="isActive"
                            render={({ field }) => (
                                <FormItem className="flex items-center justify-between rounded-lg border p-4 space-y-0">
                                    <div className="space-y-0.5">
                                        <FormLabel className="text-sm font-semibold">Active Status</FormLabel>
                                        <p className="text-xs text-muted-foreground">Show banner on store pages</p>
                                    </div>
                                    <FormControl>
                                        <Switch
                                            checked={field.value}
                                            onCheckedChange={field.onChange}
                                        />
                                    </FormControl>
                                </FormItem>
                            )}
                        />
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 border-t border-stone-200 pt-4">
                        <FormField
                            control={form.control}
                            name="startDate"
                            render={({ field }) => (
                                <FormItem>
                                    <FormLabel>Start Date (Optional)</FormLabel>
                                    <FormControl>
                                        <Input
                                            type="date"
                                            {...field}
                                        />
                                    </FormControl>
                                    <FormDescription>Leave blank to activate immediately</FormDescription>
                                    <FormMessage />
                                </FormItem>
                            )}
                        />

                        <FormField
                            control={form.control}
                            name="endDate"
                            render={({ field }) => (
                                <FormItem>
                                    <FormLabel>End Date (Optional)</FormLabel>
                                    <FormControl>
                                        <Input
                                            type="date"
                                            {...field}
                                        />
                                    </FormControl>
                                    <FormDescription>Leave blank for indefinite active period</FormDescription>
                                    <FormMessage />
                                </FormItem>
                            )}
                        />
                    </div>

                    <div className="flex gap-4 justify-end pt-4">
                        <Button
                            type="button"
                            variant="outline"
                            onClick={() => router.push("/admin/promo-banners")}
                            disabled={isSubmitting}
                            className="cursor-pointer"
                        >
                            Cancel
                        </Button>
                        <Button
                            type="submit"
                            disabled={isSubmitting}
                            className="cursor-pointer"
                        >
                            {isSubmitting ? (
                                <>
                                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                                    Creating...
                                </>
                            ) : (
                                "Create Banner"
                            )}
                        </Button>
                    </div>
                </form>
            </Form>
        </div>
    );
}
