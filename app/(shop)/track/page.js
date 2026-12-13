import TrackForm from "@/components/TrackForm";

export const metadata = { title: "Track Order" };

export default function Track() {
  return (
    <section className="max-w-xl mx-auto px-4 sm:px-6 lg:px-8 py-14 sm:py-20 space-y-6">
      <div className="space-y-3 border-b border-neutral-200 pb-6">
        <h1 className="font-display text-3xl sm:text-5xl font-semibold">Track Your Order</h1>
      </div>
      <TrackForm />
    </section>
  );
}
