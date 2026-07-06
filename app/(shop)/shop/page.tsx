import { Metadata } from 'next';
import ShopClient from "@/components/shop/ShopClient";

export const metadata: Metadata = {
  title: 'Shop Collection | The Uphaar Box',
  description: 'Explore our curated collection of handcrafted resin art, scented candles, and unique decor.',
  alternates: {
    canonical: 'https://theuphaarbox.com/shop',
  },
}

export default function ShopPage() {
  return <ShopClient />;
}