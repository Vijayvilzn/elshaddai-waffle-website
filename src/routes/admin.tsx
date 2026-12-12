import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useMemo, useState, type FormEvent, type ReactNode } from "react";
import { Check, ImagePlus, LogOut, Package, Pencil, Plus, RefreshCw, Save, Trash2, Upload, X } from "lucide-react";

import { isSupabaseConfigured, supabase } from "@/lib/supabase";

type MenuRow = {
  id: string;
  name: string;
  category: string;
  description: string;
  price: number;
  image_url: string | null;
  sort_order: number;
  is_available: boolean;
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
              <label className="flex cursor-pointer items-center justify-center gap-2 rounded-2xl border border-dashed border-[color:var(--gold)]/60 px-4 py-4 text-sm font-semibold text-primary"><Upload className="h-4 w-4" />{menuForm.image_url ? "Replace item image" : "Upload item image"}<input type="file" accept="image/*" className="hidden" onChange={(event) => { const file = event.target.files?.[0]; if (file) void uploadFile(file, "item"); }} /></label>
              {menuForm.image_url && <img src={menuForm.image_url} alt="Selected menu item" className="h-32 w-full rounded-2xl object-cover" />}
              <div className="flex gap-3"><button disabled={saving} className="inline-flex flex-1 items-center justify-center gap-2 rounded-full bg-primary px-5 py-3 font-semibold text-primary-foreground disabled:opacity-50"><Save className="h-4 w-4" /> {saving ? "Saving…" : editingId ? "Update item" : "Add item"}</button>{editingId && <button type="button" onClick={() => { setEditingId(null); setMenuForm(emptyMenuForm); }} className="rounded-full border border-border px-5 py-3 font-semibold text-primary">Cancel</button>}</div>
            </form>
          </div>

          <div className="rounded-3xl bg-card p-6 shadow-[var(--shadow-soft)]"><div className="flex items-center justify-between"><div><p className="text-xs font-semibold uppercase tracking-[0.25em] text-caramel">Published catalogue</p><h2 className="mt-2 font-display text-2xl font-bold text-primary">{menu.length} items</h2></div><button onClick={() => void loadData()} className="rounded-full border border-border p-2 text-primary"><RefreshCw className="h-4 w-4" /></button></div><div className="mt-5 max-h-[520px] space-y-3 overflow-y-auto pr-1">{menu.map((item) => <div key={item.id} className="flex items-center gap-3 rounded-2xl border border-border p-3"><img src={item.image_url || "/favicon.ico"} alt="" className="h-14 w-14 rounded-xl bg-primary/5 object-cover" /><div className="min-w-0 flex-1"><p className="truncate font-semibold text-primary">{item.name}</p><p className="text-xs text-muted-foreground">{item.category} · ₹{Number(item.price).toFixed(0)}{!item.is_available && " · Hidden"}</p></div><button onClick={() => editMenuItem(item)} className="rounded-full border border-border p-2 text-primary"><Pencil className="h-4 w-4" /></button><button onClick={() => void deleteMenuItem(item.id)} className="rounded-full border border-red-200 p-2 text-red-600"><Trash2 className="h-4 w-4" /></button></div>)}{menu.length === 0 && <p className="rounded-2xl bg-primary/5 p-5 text-sm text-muted-foreground">Run the setup SQL and add your first menu items here.</p>}</div></div>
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
