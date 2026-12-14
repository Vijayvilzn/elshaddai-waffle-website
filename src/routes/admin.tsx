import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useMemo, useState, type FormEvent, type ReactNode } from "react";
import { Check, ImagePlus, LogOut, Package, Pencil, Plus, RefreshCw, Save, Trash2, Upload, X } from "lucide-react";

import { isSupabaseConfigured, supabase } from "@/lib/supabase";
import { DEFAULT_MENU } from "@/data/menu";

type MenuRow = {
  id: string;
  name: string;
  category: string;
  description: string;
  price: number;
  image_url: string | null;
  sort_order: number;
  is_available: boolean;
  track_stock: boolean;
  stock_quantity: number;
};

type OrderRow = {
  id: string;
  customer_name: string;
  phone: string;
  fulfillment_type: "pickup" | "delivery";
  address: string | null;
  payment_method: "cod" | "upi";
  payment_status: "pending" | "paid" | "failed";
  status: "new" | "accepted" | "preparing" | "ready" | "completed" | "cancelled";
  total_amount: number;
  items: Array<{ name: string; price: number; qty: number }>;
  created_at: string;
};

type MenuForm = Omit<MenuRow, "id">;

const emptyMenuForm: MenuForm = {
  name: "",
  category: "Waffles",
  description: "",
  price: 0,
  image_url: null,
  sort_order: 0,
  is_available: true,
  track_stock: false,
  stock_quantity: 0,
};

export const Route = createFileRoute("/admin")({ component: AdminPage });

function AdminPage() {
  const [session, setSession] = useState<unknown>(null);
  const [loading, setLoading] = useState(true);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [authError, setAuthError] = useState("");
  const [menu, setMenu] = useState<MenuRow[]>([]);
  const [orders, setOrders] = useState<OrderRow[]>([]);
  const [menuForm, setMenuForm] = useState<MenuForm>(emptyMenuForm);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [posterUrl, setPosterUrl] = useState("");
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");

  const importStarterMenu = async () => {
    if (!supabase) return;
    const rows = DEFAULT_MENU.map((item, index) => ({
      name: item.name,
      category: item.category,
      description: item.desc,
      price: Number(item.price.replace(/[^\d.]/g, "")),
      sort_order: (index + 1) * 10,
      is_available: true,
      track_stock: false,
      stock_quantity: 0,
    }));
    const { error } = await supabase.from("menu_items").upsert(rows, { onConflict: "name,category", ignoreDuplicates: true });
    if (error) return setMessage(error.message);
    setMessage("Starter menu imported. You can now add photos and edit every row.");
    await loadData();
  };

  const loadData = async () => {
    if (!supabase) return;
    const [{ data: menuData }, { data: orderData }, { data: posterData }] = await Promise.all([
      supabase.from("menu_items").select("*").order("sort_order", { ascending: true }),
      supabase.from("orders").select("*").order("created_at", { ascending: false }),
      supabase.from("site_settings").select("value").eq("key", "menu_poster_url").maybeSingle(),
    ]);
    setMenu((menuData as MenuRow[] | null) ?? []);
    setOrders((orderData as OrderRow[] | null) ?? []);
    setPosterUrl(posterData?.value ?? "");
  };

  useEffect(() => {
    if (!supabase) {
      setLoading(false);
      return;
    }

    supabase.auth.getSession().then(({ data }) => {
      setSession(data.session);
      setLoading(false);
      if (data.session) void loadData();
    });

    const { data } = supabase.auth.onAuthStateChange((_event, nextSession) => {
      setSession(nextSession);
      if (nextSession) void loadData();
    });
    return () => data.subscription.unsubscribe();
  }, []);

  const orderCounts = useMemo(
    () => ({
      new: orders.filter((order) => order.status === "new").length,
      active: orders.filter((order) => !["completed", "cancelled"].includes(order.status)).length,
      revenue: orders
        .filter((order) => order.status !== "cancelled")
        .reduce((total, order) => total + Number(order.total_amount), 0),
    }),
    [orders],
  );

  const signIn = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!supabase) return;
    setAuthError("");
    const { error } = await supabase.auth.signInWithPassword({ email, password });
    if (error) setAuthError(error.message);
  };

  const signOut = async () => {
    await supabase?.auth.signOut();
    setSession(null);
  };

  const uploadFile = async (file: File, kind: "item" | "poster") => {
    if (!supabase) return;
    const safeName = file.name.toLowerCase().replace(/[^a-z0-9.]+/g, "-");
    const path = `${kind}/${Date.now()}-${safeName}`;
    const { error } = await supabase.storage.from("menu-images").upload(path, file, {
      cacheControl: "3600",
      upsert: false,
    });
    if (error) return setMessage(error.message);
    const { data } = supabase.storage.from("menu-images").getPublicUrl(path);
    if (kind === "poster") setPosterUrl(data.publicUrl);
    else setMenuForm((current) => ({ ...current, image_url: data.publicUrl }));
    setMessage("Image uploaded. Save your changes to publish it.");
  };

  const uploadItemImage = async (item: MenuRow, file: File) => {
    if (!supabase) return;
    const safeName = file.name.toLowerCase().replace(/[^a-z0-9.]+/g, "-");
    const path = `items/${Date.now()}-${safeName}`;
    const { error: uploadError } = await supabase.storage.from("menu-images").upload(path, file, {
      cacheControl: "3600",
      upsert: false,
    });
    if (uploadError) return setMessage(uploadError.message);
    const { data } = supabase.storage.from("menu-images").getPublicUrl(path);
    const { error } = await supabase.from("menu_items").update({ image_url: data.publicUrl }).eq("id", item.id);
    if (error) return setMessage(error.message);
    setMessage(`${item.name} image updated.`);
    await loadData();
  };

  const toggleAvailability = async (item: MenuRow) => {
    if (!supabase) return;
    const { error } = await supabase.from("menu_items").update({ is_available: !item.is_available }).eq("id", item.id);
    if (error) return setMessage(error.message);
    await loadData();
  };

  const saveMenuItem = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!supabase || !menuForm.name.trim() || menuForm.price <= 0) return;
    setSaving(true);
    const payload = {
      ...menuForm,
      name: menuForm.name.trim(),
      description: menuForm.description.trim(),
    };
    const result = editingId
      ? await supabase.from("menu_items").update(payload).eq("id", editingId)
      : await supabase.from("menu_items").insert(payload);
    setSaving(false);
    if (result.error) return setMessage(result.error.message);
    setMessage(editingId ? "Menu item updated." : "Menu item added.");
    setEditingId(null);
    setMenuForm(emptyMenuForm);
    await loadData();
  };

  const editMenuItem = (item: MenuRow) => {
    setEditingId(item.id);
    setMenuForm({
      name: item.name,
      category: item.category,
      description: item.description,
      price: Number(item.price),
      image_url: item.image_url,
      sort_order: item.sort_order,
      is_available: item.is_available,
      track_stock: item.track_stock,
      stock_quantity: item.stock_quantity,
    });
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const deleteMenuItem = async (id: string) => {
    if (!supabase || !window.confirm("Remove this item from the menu?")) return;
    const { error } = await supabase.from("menu_items").delete().eq("id", id);
    if (error) return setMessage(error.message);
    await loadData();
  };

  const savePoster = async () => {
    if (!supabase || !posterUrl) return;
    const { error } = await supabase.from("site_settings").upsert({ key: "menu_poster_url", value: posterUrl });
    setMessage(error ? error.message : "Menu poster published.");
  };

  const updateOrderStatus = async (id: string, status: OrderRow["status"]) => {
    if (!supabase) return;
    const { error } = await supabase.from("orders").update({ status }).eq("id", id);
    if (error) return setMessage(error.message);
    await loadData();
  };

  if (loading) return <CenteredMessage>Loading admin dashboard…</CenteredMessage>;

  if (!isSupabaseConfigured) {
    return (
      <CenteredMessage>
        <h1 className="font-display text-3xl font-bold text-primary">Admin setup required</h1>
        <p className="mt-3 text-muted-foreground">Add the Supabase environment variables in Vercel before using the dashboard.</p>
        <code className="mt-5 block rounded-2xl bg-primary/5 p-4 text-left text-sm">VITE_SUPABASE_URL<br />VITE_SUPABASE_ANON_KEY</code>
        <Link to="/" className="mt-6 inline-flex rounded-full bg-primary px-5 py-3 font-semibold text-primary-foreground">Back to website</Link>
      </CenteredMessage>
    );
  }

  if (!session) {
    return (
      <CenteredMessage>
        <div className="w-full max-w-md rounded-3xl bg-card p-8 text-left shadow-[var(--shadow-soft)]">
          <p className="text-xs font-semibold uppercase tracking-[0.3em] text-caramel">Elshaddai</p>
          <h1 className="mt-3 font-display text-3xl font-bold text-primary">Admin sign in</h1>
          <p className="mt-2 text-sm text-muted-foreground">Manage your menu, poster and customer orders.</p>
          <form onSubmit={signIn} className="mt-7 space-y-4">
            <input type="email" required value={email} onChange={(event) => setEmail(event.target.value)} placeholder="Admin email" className="w-full rounded-2xl border border-border bg-background px-4 py-3" />
            <input type="password" required value={password} onChange={(event) => setPassword(event.target.value)} placeholder="Password" className="w-full rounded-2xl border border-border bg-background px-4 py-3" />
            {authError && <p className="text-sm text-red-600">{authError}</p>}
            <button className="w-full rounded-full bg-primary px-5 py-3 font-semibold text-primary-foreground">Sign in</button>
          </form>
          <Link to="/" className="mt-5 inline-flex text-sm font-semibold text-primary underline">Back to website</Link>
        </div>
      </CenteredMessage>
    );
  }

  return (
    <main className="min-h-screen bg-background px-4 py-6 text-foreground md:px-8">
      <div className="mx-auto max-w-7xl">
        <header className="flex flex-wrap items-center justify-between gap-4 border-b border-border pb-6">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.3em] text-caramel">Elshaddai Waffles</p>
            <h1 className="mt-2 font-display text-3xl font-bold text-primary md:text-4xl">Admin dashboard</h1>
          </div>
          <div className="flex items-center gap-3">
            <Link to="/" className="rounded-full border border-border px-4 py-2 text-sm font-semibold text-primary">View website</Link>
            <button onClick={signOut} className="inline-flex items-center gap-2 rounded-full bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground"><LogOut className="h-4 w-4" /> Sign out</button>
          </div>
        </header>

        {message && <div className="mt-5 flex items-center justify-between rounded-2xl border border-[color:var(--gold)]/30 bg-[color:var(--gold)]/10 px-4 py-3 text-sm"><span>{message}</span><button onClick={() => setMessage("")}><X className="h-4 w-4" /></button></div>}

        <section className="mt-8 grid gap-4 sm:grid-cols-3">
          <StatCard label="New orders" value={String(orderCounts.new)} icon={<Package className="h-5 w-5" />} />
          <StatCard label="Active orders" value={String(orderCounts.active)} icon={<RefreshCw className="h-5 w-5" />} />
          <StatCard label="Order value" value={`₹${orderCounts.revenue.toFixed(0)}`} icon={<Check className="h-5 w-5" />} />
        </section>

        <section className="mt-8 grid gap-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.35fr)]">
          <div className="rounded-3xl bg-card p-6 shadow-[var(--shadow-soft)]">
            <div className="flex items-center justify-between gap-3"><div><p className="text-xs font-semibold uppercase tracking-[0.25em] text-caramel">Menu manager</p><h2 className="mt-2 font-display text-2xl font-bold text-primary">{editingId ? "Edit item" : "Add item"}</h2></div><ImagePlus className="h-6 w-6 text-caramel" /></div>
            <form onSubmit={saveMenuItem} className="mt-6 space-y-4">
              <input required value={menuForm.name} onChange={(event) => setMenuForm({ ...menuForm, name: event.target.value })} placeholder="Item name" className="w-full rounded-2xl border border-border bg-background px-4 py-3" />
              <div className="grid gap-4 sm:grid-cols-2"><input required type="number" min="0" value={menuForm.price} onChange={(event) => setMenuForm({ ...menuForm, price: Number(event.target.value) })} placeholder="Price" className="w-full rounded-2xl border border-border bg-background px-4 py-3" /><input value={menuForm.category} onChange={(event) => setMenuForm({ ...menuForm, category: event.target.value })} placeholder="Category" className="w-full rounded-2xl border border-border bg-background px-4 py-3" /></div>
              <textarea value={menuForm.description} onChange={(event) => setMenuForm({ ...menuForm, description: event.target.value })} placeholder="Short description" rows={3} className="w-full rounded-2xl border border-border bg-background px-4 py-3" />
              <div className="grid gap-4 sm:grid-cols-2">
                <label className="flex items-center gap-3 rounded-2xl border border-border bg-background px-4 py-3 text-sm"><input type="checkbox" checked={menuForm.track_stock} onChange={(event) => setMenuForm({ ...menuForm, track_stock: event.target.checked })} className="h-4 w-4 accent-[color:var(--gold)]" /> Track stock</label>
                <input type="number" min="0" value={menuForm.stock_quantity} onChange={(event) => setMenuForm({ ...menuForm, stock_quantity: Number(event.target.value) })} placeholder="Stock quantity" className="w-full rounded-2xl border border-border bg-background px-4 py-3" />
              </div>
              <label className="flex items-center gap-3 rounded-2xl border border-border bg-background px-4 py-3 text-sm"><input type="checkbox" checked={menuForm.is_available} onChange={(event) => setMenuForm({ ...menuForm, is_available: event.target.checked })} className="h-4 w-4 accent-[color:var(--gold)]" /> Show this item on the website</label>
              <label className="flex cursor-pointer items-center justify-center gap-2 rounded-2xl border border-dashed border-[color:var(--gold)]/60 px-4 py-4 text-sm font-semibold text-primary"><Upload className="h-4 w-4" />{menuForm.image_url ? "Replace item image" : "Upload item image"}<input type="file" accept="image/*" className="hidden" onChange={(event) => { const file = event.target.files?.[0]; if (file) void uploadFile(file, "item"); }} /></label>
              {menuForm.image_url && <img src={menuForm.image_url} alt="Selected menu item" className="h-32 w-full rounded-2xl object-cover" />}
              <div className="flex gap-3"><button disabled={saving} className="inline-flex flex-1 items-center justify-center gap-2 rounded-full bg-primary px-5 py-3 font-semibold text-primary-foreground disabled:opacity-50"><Save className="h-4 w-4" /> {saving ? "Saving…" : editingId ? "Update item" : "Add item"}</button>{editingId && <button type="button" onClick={() => { setEditingId(null); setMenuForm(emptyMenuForm); }} className="rounded-full border border-border px-5 py-3 font-semibold text-primary">Cancel</button>}</div>
            </form>
          </div>

          <div className="rounded-3xl bg-card p-6 shadow-[var(--shadow-soft)]">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div><p className="text-xs font-semibold uppercase tracking-[0.25em] text-caramel">Menu manager</p><h2 className="mt-2 font-display text-2xl font-bold text-primary">{menu.length} items</h2></div>
              <div className="flex items-center gap-2"><button onClick={() => void importStarterMenu()} className="inline-flex items-center gap-2 rounded-full bg-primary px-4 py-2 text-xs font-semibold text-primary-foreground"><Plus className="h-3.5 w-3.5" /> Import starter menu</button><button onClick={() => void loadData()} className="rounded-full border border-border p-2 text-primary" aria-label="Refresh menu"><RefreshCw className="h-4 w-4" /></button></div>
            </div>
            <p className="mt-2 text-sm text-muted-foreground">Manage every item from one table. Use Edit for price and stock, or upload a photo directly from the row.</p>
            <div className="mt-5 overflow-x-auto rounded-2xl border border-border">
              <table className="w-full min-w-[760px] text-left text-sm">
                <thead><tr className="border-b border-border bg-primary/[0.03] text-xs uppercase tracking-wider text-muted-foreground"><th className="px-4 py-3">Item</th><th className="px-4 py-3">Category</th><th className="px-4 py-3">Price</th><th className="px-4 py-3">Stock</th><th className="px-4 py-3">Available</th><th className="px-4 py-3 text-right">Actions</th></tr></thead>
                <tbody>{menu.map((item) => <tr key={item.id} className="border-b border-border/70 last:border-0 hover:bg-primary/[0.02]"><td className="px-4 py-3"><div className="flex items-center gap-3"><div className="relative"><img src={item.image_url || "/favicon.ico"} alt="" className="h-12 w-12 rounded-xl bg-primary/5 object-cover" /><label className="absolute -bottom-2 -right-2 cursor-pointer rounded-full bg-primary p-1.5 text-primary-foreground shadow" title="Change image"><Upload className="h-3 w-3" /><input type="file" accept="image/*" className="hidden" onChange={(event) => { const file = event.target.files?.[0]; if (file) void uploadItemImage(item, file); }} /></label></div><div><p className="font-semibold text-primary">{item.name}</p><p className="max-w-[240px] truncate text-xs text-muted-foreground">{item.description}</p></div></div></td><td className="px-4 py-3 text-muted-foreground">{item.category}</td><td className="px-4 py-3 font-semibold text-primary">₹{Number(item.price).toFixed(0)}</td><td className="px-4 py-3 text-muted-foreground">{item.track_stock ? item.stock_quantity : "Not tracked"}</td><td className="px-4 py-3"><button onClick={() => void toggleAvailability(item)} className={`rounded-full px-3 py-1 text-xs font-semibold ${item.is_available ? "bg-green-100 text-green-700" : "bg-red-100 text-red-700"}`}>{item.is_available ? "Active" : "Hidden"}</button></td><td className="px-4 py-3"><div className="flex justify-end gap-2"><button onClick={() => editMenuItem(item)} className="rounded-full border border-border p-2 text-primary" title="Edit item"><Pencil className="h-4 w-4" /></button><button onClick={() => void deleteMenuItem(item.id)} className="rounded-full border border-red-200 p-2 text-red-600" title="Delete item"><Trash2 className="h-4 w-4" /></button></div></td></tr>)}</tbody>
              </table>
              {menu.length === 0 && <div className="p-8 text-center"><p className="font-semibold text-primary">Your catalogue is empty</p><p className="mt-1 text-sm text-muted-foreground">Click Import starter menu to add Classic Waffle and the rest of your menu.</p></div>}
            </div>
          </div>
        </section>

        <section className="mt-8 rounded-3xl bg-card p-6 shadow-[var(--shadow-soft)]"><div className="flex flex-wrap items-center justify-between gap-4"><div><p className="text-xs font-semibold uppercase tracking-[0.25em] text-caramel">Brand content</p><h2 className="mt-2 font-display text-2xl font-bold text-primary">Menu poster</h2><p className="mt-1 text-sm text-muted-foreground">Upload the full menu image; it will appear above the online menu.</p></div><label className="inline-flex cursor-pointer items-center gap-2 rounded-full border border-border px-4 py-2 text-sm font-semibold text-primary"><Upload className="h-4 w-4" /> Upload poster<input type="file" accept="image/*" className="hidden" onChange={(event) => { const file = event.target.files?.[0]; if (file) void uploadFile(file, "poster"); }} /></label></div>{posterUrl && <div className="mt-5 flex flex-wrap items-end gap-4"><img src={posterUrl} alt="Menu poster preview" className="max-h-80 rounded-2xl object-contain" /><button onClick={() => void savePoster()} className="inline-flex items-center gap-2 rounded-full bg-primary px-5 py-3 font-semibold text-primary-foreground"><Save className="h-4 w-4" /> Publish poster</button></div>}</section>

        <section className="mt-8 rounded-3xl bg-card p-6 shadow-[var(--shadow-soft)]"><div className="flex items-center justify-between gap-3"><div><p className="text-xs font-semibold uppercase tracking-[0.25em] text-caramel">Order desk</p><h2 className="mt-2 font-display text-2xl font-bold text-primary">Customer orders</h2></div><button onClick={() => void loadData()} className="rounded-full border border-border p-2 text-primary"><RefreshCw className="h-4 w-4" /></button></div><div className="mt-5 overflow-x-auto"><table className="w-full min-w-[760px] text-left text-sm"><thead><tr className="border-b border-border text-xs uppercase tracking-wider text-muted-foreground"><th className="px-3 py-3">Customer</th><th className="px-3 py-3">Order</th><th className="px-3 py-3">Total</th><th className="px-3 py-3">Payment</th><th className="px-3 py-3">Status</th></tr></thead><tbody>{orders.map((order) => <tr key={order.id} className="border-b border-border/60 align-top"><td className="px-3 py-4"><p className="font-semibold text-primary">{order.customer_name}</p><a href={`tel:${order.phone}`} className="text-xs text-muted-foreground">{order.phone}</a><p className="mt-1 text-xs text-muted-foreground">{order.fulfillment_type}</p></td><td className="max-w-xs px-3 py-4 text-xs text-muted-foreground">{order.items.map((item) => <div key={item.name}>{item.name} × {item.qty}</div>)}</td><td className="px-3 py-4 font-semibold text-primary">₹{Number(order.total_amount).toFixed(0)}</td><td className="px-3 py-4 text-xs uppercase text-muted-foreground">{order.payment_method}<br />{order.payment_status}</td><td className="px-3 py-4"><select value={order.status} onChange={(event) => void updateOrderStatus(order.id, event.target.value as OrderRow["status"])} className="rounded-xl border border-border bg-background px-3 py-2 text-xs"><option value="new">New</option><option value="accepted">Accepted</option><option value="preparing">Preparing</option><option value="ready">Ready</option><option value="completed">Completed</option><option value="cancelled">Cancelled</option></select></td></tr>)}</tbody></table>{orders.length === 0 && <p className="rounded-2xl bg-primary/5 p-5 text-sm text-muted-foreground">New customer orders will appear here.</p>}</div></section>
      </div>
    </main>
  );
}

function CenteredMessage({ children }: { children: ReactNode }) {
  return <main className="grid min-h-screen place-items-center bg-background px-4 py-10 text-center"><div className="mx-auto flex w-full max-w-lg flex-col items-center">{children}</div></main>;
}

function StatCard({ label, value, icon }: { label: string; value: string; icon: ReactNode }) {
  return <div className="rounded-3xl bg-card p-5 shadow-[var(--shadow-soft)]"><div className="flex items-center justify-between text-caramel"><span className="text-sm text-muted-foreground">{label}</span>{icon}</div><p className="mt-3 font-display text-3xl font-bold text-primary">{value}</p></div>;
}
