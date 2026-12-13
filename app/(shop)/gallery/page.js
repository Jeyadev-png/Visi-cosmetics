import { media } from "@/lib/media";
import GalleryScatter from "@/components/GalleryScatter";

export const dynamic = "force-dynamic";
export const metadata = { title: "Gallery" };

export default function Gallery() {
  return <GalleryScatter items={media().ig} />;
}
