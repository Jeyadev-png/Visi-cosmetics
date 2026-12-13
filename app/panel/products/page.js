import { requirePage } from "@/lib/auth";
import { q } from "@/lib/db";
import AdminNav from "@/components/AdminNav";
import { ProductForm, VariantForm } from "@/components/Admin";

export const dynamic = "force-dynamic";

export default async function Products() {
  await requirePage();
  const products = await q("select * from products order by id");
  const variants = await q("select * from variants order by id");
  return (
    <>
      <AdminNav />
      <main className="wrap">
        <h1>Products</h1>
        {products.map((p) => (
          <details className="panel" key={p.id} open={products.length === 1}>
            <summary>{p.name} {p.active ? "" : "(hidden)"}</summary>
            <ProductForm product={p} />
            <h3>Flavours</h3>
            {variants.filter((v) => v.product_id === p.id).map((v) => <VariantForm key={v.id} productId={p.id} variant={v} />)}
            <h3>New flavour</h3>
            <VariantForm productId={p.id} />
          </details>
        ))}
        <div className="panel"><h2>New product</h2><p className="small">Add at least one flavour after creating it, or it will not show in the shop.</p><ProductForm /></div>
      </main>
    </>
  );
}
