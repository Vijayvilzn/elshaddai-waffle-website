import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useMemo, useRef, useState, type FormEvent } from "react";
import {
  Phone,
  MapPin,
  MessageCircle,
  Menu as MenuIcon,
  X,
  Star,
  Sparkles,
  Leaf,
  ChefHat,
  BadgeIndianRupee,
  ShieldCheck,
  ArrowUp,
  Instagram,
  Facebook,
  Send,
  Utensils,
  Mail,
  Clock,
  ShoppingBag,
  Plus,
  Minus,
  Trash2,
  Wallet,
  Banknote,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";
import { toast } from "sonner";

import logoImg from "@/assests/elshaddai-logo.png";
import signatureImg from "@/assests/waffle-signature.jpg";
import chocolateImg from "@/assests/waffle-chocolate.jpg";
import fruitImg from "@/assests/waffle-fruit.jpg";
import icecreamImg from "@/assests/waffle-icecream.jpg";
import milkshakeImg from "@/assests/milkshake.jpg";
import drinksImg from "@/assests/drinks.jpg";
import addonsImg from "@/assests/addons.jpg";
import g1 from "@/assests/gallery-1.jpg";
import g2 from "@/assests/gallery-2.jpg";
import g3 from "@/assests/gallery-3.jpg";
import g4 from "@/assests/gallery-4.jpg";
import g5 from "@/assests/gallery-5.jpg";
import g6 from "@/assests/gallery-6.jpg";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      {
        property: "og:image",
        content:
          "https://id-preview--742a2fe2-4d2f-4d20-b02b-6ff12e9f1459.lovable.app/og-image.jpg",
      },
    ],
    scripts: [
      {
        type: "application/ld+json",
        children: JSON.stringify({
          "@context": "https://schema.org",
          "@type": "Restaurant",
          name: "Elshaddai",
          servesCuisine: ["Waffles", "Desserts", "Beverages"],
          telephone: "+91-7092778279",
          address: {
            "@type": "PostalAddress",
            addressLocality: "Ambattur",
            addressRegion: "Tamil Nadu",
            addressCountry: "IN",
          },
          priceRange: "₹₹",
        }),
      },
    ],
  }),
  component: Index,
});

/* ---------- Data ---------- */

type MenuItem = {
  name: string;
  price: string;
  desc: string;
  category: string;
  image: string;
};

const CATEGORIES = [
  "All",
  "Signature Waffles",
  "Chocolate Waffles",
  "Fruit Waffles",
  "Ice Cream Waffles",
  "Drinks",
  "Milkshakes",
  "Add-ons",
] as const;

const MENU: MenuItem[] = [
  // Signature
  { category: "Signature Waffles", name: "Elshaddai Special", price: "₹199", desc: "Heart-shaped Belgian waffle, caramel drizzle, edible gold & berries.", image: signatureImg },
  { category: "Signature Waffles", name: "Golden Honeycomb", price: "₹179", desc: "Crisp waffle glazed with honey butter and crushed honeycomb.", image: signatureImg },
  { category: "Signature Waffles", name: "Nutty Caramel Crunch", price: "₹169", desc: "Salted caramel, toasted almonds and hazelnut crumble.", image: signatureImg },

  // Chocolate
  { category: "Chocolate Waffles", name: "Belgian Dark Chocolate", price: "₹149", desc: "Molten dark Belgian chocolate poured over a warm waffle.", image: chocolateImg },
  { category: "Chocolate Waffles", name: "Choco Hazelnut", price: "₹159", desc: "Creamy Nutella with roasted hazelnuts.", image: chocolateImg },
  { category: "Chocolate Waffles", name: "Triple Chocolate Overload", price: "₹189", desc: "Dark, milk and white chocolate with choco chips.", image: chocolateImg },
  { category: "Chocolate Waffles", name: "KitKat Crush", price: "₹169", desc: "Crushed KitKat, milk chocolate and whipped cream.", image: chocolateImg },

  // Fruit
  { category: "Fruit Waffles", name: "Strawberry Bliss", price: "₹149", desc: "Fresh strawberries, strawberry compote and cream.", image: fruitImg },
  { category: "Fruit Waffles", name: "Blueberry Sunrise", price: "₹159", desc: "Wild blueberries, honey glaze and mint.", image: fruitImg },
  { category: "Fruit Waffles", name: "Tropical Medley", price: "₹169", desc: "Kiwi, banana, mango and passionfruit drizzle.", image: fruitImg },
  { category: "Fruit Waffles", name: "Banana Nutella", price: "₹149", desc: "Ripe banana, warm Nutella and roasted nuts.", image: fruitImg },

  // Ice Cream
  { category: "Ice Cream Waffles", name: "Classic Vanilla Cloud", price: "₹169", desc: "Two scoops of Madagascar vanilla with chocolate sauce.", image: icecreamImg },
  { category: "Ice Cream Waffles", name: "Death by Chocolate", price: "₹199", desc: "Chocolate ice cream, fudge and brownie chunks.", image: icecreamImg },
  { category: "Ice Cream Waffles", name: "Butterscotch Delight", price: "₹179", desc: "Butterscotch ice cream, praline crunch and caramel.", image: icecreamImg },
  { category: "Ice Cream Waffles", name: "Cookies & Cream", price: "₹179", desc: "Oreo ice cream with crushed cookies and cream.", image: icecreamImg },

  // Drinks
  { category: "Drinks", name: "Hot Chocolate", price: "₹99", desc: "Rich Belgian cocoa with whipped cream.", image: drinksImg },
  { category: "Drinks", name: "Cappuccino", price: "₹89", desc: "Freshly brewed espresso topped with silky foam.", image: drinksImg },
  { category: "Drinks", name: "Cold Coffee", price: "₹109", desc: "Blended cold brew with vanilla ice cream.", image: drinksImg },
  { category: "Drinks", name: "Iced Latte", price: "₹119", desc: "Chilled espresso, cold milk and a whisper of syrup.", image: drinksImg },

  // Milkshakes
  { category: "Milkshakes", name: "Chocolate Fudge Shake", price: "₹149", desc: "Thick chocolate shake, whipped cream and wafer.", image: milkshakeImg },
  { category: "Milkshakes", name: "Strawberry Cream", price: "₹139", desc: "Strawberries, cream and vanilla ice cream.", image: milkshakeImg },
  { category: "Milkshakes", name: "Oreo Storm", price: "₹159", desc: "Crushed Oreos blended with vanilla ice cream.", image: milkshakeImg },
  { category: "Milkshakes", name: "Kitkat Shake", price: "₹159", desc: "KitKat, milk chocolate and cream, blended thick.", image: milkshakeImg },

  // Add-ons
  { category: "Add-ons", name: "Extra Ice Cream Scoop", price: "₹40", desc: "Vanilla, chocolate, strawberry or butterscotch.", image: addonsImg },
  { category: "Add-ons", name: "Chocolate Sauce", price: "₹20", desc: "Extra drizzle of rich Belgian chocolate.", image: addonsImg },
  { category: "Add-ons", name: "Fresh Fruits", price: "₹30", desc: "Handful of seasonal cut fruits.", image: addonsImg },
  { category: "Add-ons", name: "Whipped Cream", price: "₹20", desc: "A cloud of freshly whipped cream.", image: addonsImg },
];

const NAV_LINKS = [
  { id: "home", label: "Home" },
  { id: "menu", label: "Menu" },
  { id: "about", label: "About" },
  { id: "offerings", label: "Offerings" },
  { id: "why", label: "Why Us" },
  { id: "order", label: "Order" },
  { id: "contact", label: "Contact" },
] as const;

const priceToNumber = (p: string) => Number(p.replace(/[^\d.]/g, "")) || 0;
const formatINR = (n: number) => `₹${n.toFixed(0)}`;

type CartItem = { name: string; price: number; qty: number };
type PayMethod = "cod" | "upi";
const OWNER_UPI = "7092778279@upi"; // update with real VPA if different
const UPI_LINK = `upi://pay?pa=${encodeURIComponent(OWNER_UPI)}&pn=${encodeURIComponent(
  "Elshaddai",
)}&cu=INR`;
const WHATSAPP_ORDER_LINK =
  "https://wa.me/917092778279?text=Hi%20Elshaddai%2C%20I%20want%20to%20place%20an%20order.";
const GOOGLE_REVIEWS_LINK =
  "https://www.google.com/maps/search/?api=1&query=Elshaddai%20waffle%20shop%20Gnanammal%20street%20Vivek%20Nagar%20Ram%20Nagar%20Ambattur%20Chennai";

type ReviewItem = {
  id: string;
  name: string;
  text: string;
  rating: number;
  publishedAt?: string;
};

const sortReviews = (items: ReviewItem[]) =>
  [...items].sort((a, b) => {
    const ratingDifference = b.rating - a.rating;
    if (ratingDifference !== 0) return ratingDifference;
    return Date.parse(b.publishedAt ?? "") - Date.parse(a.publishedAt ?? "");
  });

const GALLERY = [
  { src: g1, alt: "Assorted Belgian waffles" },
  { src: g2, alt: "Chocolate being poured on waffle" },
  { src: g3, alt: "Waffle cone with ice cream" },
  { src: g4, alt: "Elegant waffle dessert plating" },
  { src: g5, alt: "Waffles in kraft paper wrap" },
  { src: g6, alt: "Cozy waffle cafe interior" },
];

const OFFERINGS = [
  {
    icon: Utensils,
    title: "Belgian Waffles",
    desc: "Crisp on the outside, soft in the centre and finished with your favourite toppings.",
  },
  {
    icon: Sparkles,
    title: "Dessert Creations",
    desc: "Chocolate, fruit and ice cream combinations made for everyday treats and celebrations.",
  },
  {
    icon: Wallet,
    title: "Drinks & Shakes",
    desc: "Refreshing coffees, rich hot chocolate and thick milkshakes to complete your order.",
  },
  {
    icon: ShoppingBag,
    title: "Easy Ordering",
    desc: "Order for pickup or delivery, then confirm quickly through WhatsApp, UPI or cash.",
  },
];

/* ---------- Small hooks ---------- */

function useReveal() {
  useEffect(() => {
    const els = document.querySelectorAll<HTMLElement>("[data-reveal]");
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => {
          if (e.isIntersecting) {
            e.target.classList.add("animate-fade-up");
            io.unobserve(e.target);
          }
        });
      },
      { threshold: 0.12 },
    );
    els.forEach((el) => {
      el.style.opacity = "0";
      io.observe(el);
    });
    return () => io.disconnect();
  }, []);
}

/* ---------- Component ---------- */

function Index() {
  const [navOpen, setNavOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [showTop, setShowTop] = useState(false);
  const [activeCat, setActiveCat] = useState<(typeof CATEGORIES)[number]>("All");
  const [lightbox, setLightbox] = useState<string | null>(null);
  const [cart, setCart] = useState<CartItem[]>([]);
  const [cartOpen, setCartOpen] = useState(false);
  const [payMethod, setPayMethod] = useState<PayMethod>("cod");
  const [orderPlaced, setOrderPlaced] = useState(false);
  const [reviews, setReviews] = useState<ReviewItem[]>([]);
  const [reviewIndex, setReviewIndex] = useState(0);
  const [reviewSummary, setReviewSummary] = useState({ averageRating: 0, totalSize: 0 });
  const heroRef = useRef<HTMLDivElement>(null);

  const cartCount = cart.reduce((s, i) => s + i.qty, 0);
  const cartTotal = cart.reduce((s, i) => s + i.qty * i.price, 0);

  const addToCart = (item: MenuItem) => {
    const price = priceToNumber(item.price);
    setCart((prev) => {
      const idx = prev.findIndex((p) => p.name === item.name);
      if (idx >= 0) {
        const next = [...prev];
        next[idx] = { ...next[idx], qty: next[idx].qty + 1 };
        return next;
      }
      return [...prev, { name: item.name, price, qty: 1 }];
    });
    toast.success(`${item.name} added to cart`);
  };
  const updateQty = (name: string, delta: number) => {
    setCart((prev) =>
      prev
        .map((p) => (p.name === name ? { ...p, qty: p.qty + delta } : p))
        .filter((p) => p.qty > 0),
    );
  };
  const removeItem = (name: string) =>
    setCart((prev) => prev.filter((p) => p.name !== name));


  useReveal();

  useEffect(() => {
    let cancelled = false;

    fetch("/api/reviews")
      .then((response) => (response.ok ? response.json() : null))
      .then((payload: { reviews?: ReviewItem[]; averageRating?: number; totalSize?: number } | null) => {
        if (!cancelled && payload) {
          setReviewSummary({
            averageRating: payload.averageRating ?? 0,
            totalSize: payload.totalSize ?? payload.reviews?.length ?? 0,
          });
        }
        if (!cancelled && payload?.reviews?.length) {
          setReviews(sortReviews(payload.reviews));
          setReviewIndex(0);
        }
      })
      .catch(() => undefined);

    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    if (reviews.length <= 4) return;
    const timer = window.setInterval(() => {
      setReviewIndex((current) => (current + 1) % reviews.length);
    }, 5000);
    return () => window.clearInterval(timer);
  }, [reviews.length]);

  useEffect(() => {
    const onScroll = () => {
      const y = window.scrollY;
      setScrolled(y > 40);
      setShowTop(y > 600);
      if (heroRef.current) {
        heroRef.current.style.setProperty("--parallax", `${y * 0.25}px`);
      }
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const filteredMenu = useMemo(
    () => (activeCat === "All" ? MENU : MENU.filter((m) => m.category === activeCat)),
    [activeCat],
  );

  const visibleReviews = useMemo(() => {
    if (reviews.length <= 4) return reviews;
    return Array.from({ length: 4 }, (_, offset) => reviews[(reviewIndex + offset) % reviews.length]);
  }, [reviewIndex, reviews]);

  const handleContact = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    const name = String(fd.get("name") || "").trim();
    const phone = String(fd.get("phone") || "").trim();
    const message = String(fd.get("message") || "").trim();
    if (!name || name.length > 100) return toast.error("Please enter a valid name.");
    if (!/^[0-9+\s-]{7,15}$/.test(phone)) return toast.error("Please enter a valid phone number.");
    if (!message || message.length > 1000) return toast.error("Please enter a message.");
    const wa = `https://wa.me/917092778279?text=${encodeURIComponent(
      `Hi Elshaddai! I'm ${name} (${phone}). ${message}`,
    )}`;
    window.open(wa, "_blank", "noopener,noreferrer");
    toast.success("Thanks! Opening WhatsApp to send your message.");
    e.currentTarget.reset();
  };

  const handleCheckout = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (cart.length === 0) return toast.error("Your cart is empty.");
    const fd = new FormData(e.currentTarget);
    const name = String(fd.get("cname") || "").trim();
    const phone = String(fd.get("cphone") || "").trim();
    const address = String(fd.get("caddress") || "").trim();
    const notes = String(fd.get("cnotes") || "").trim();
    const type = String(fd.get("ctype") || "pickup");
    if (!name || name.length > 100) return toast.error("Please enter a valid name.");
    if (!/^[0-9+\s-]{7,15}$/.test(phone)) return toast.error("Please enter a valid phone number.");
    if (type === "delivery" && (!address || address.length < 8))
      return toast.error("Please enter a delivery address.");
    if (notes.length > 500) return toast.error("Notes are too long.");

    const lines = cart.map(
      (i) => `• ${i.name} x${i.qty} — ${formatINR(i.price * i.qty)}`,
    );
    const summary =
      `*New Pre-order — Elshaddai*\n\n` +
      `👤 ${name}\n📞 ${phone}\n` +
      (type === "delivery" ? `📍 ${address}\n` : `🏬 Pickup at store\n`) +
      `\n*Order:*\n${lines.join("\n")}\n\n` +
      `*Total: ${formatINR(cartTotal)}*\n` +
      `💳 Payment: ${payMethod === "upi" ? "UPI (paid/paying online)" : "Cash on Pickup/Delivery"}\n` +
      (notes ? `\n📝 Notes: ${notes}\n` : "");

    if (payMethod === "upi") {
      const upi = `upi://pay?pa=${encodeURIComponent(OWNER_UPI)}&pn=${encodeURIComponent(
        "Elshaddai",
      )}&am=${cartTotal}&cu=INR&tn=${encodeURIComponent(`Elshaddai order - ${name}`)}`;
      window.location.href = upi;
      setTimeout(() => {
        window.open(
          `https://wa.me/917092778279?text=${encodeURIComponent(summary)}`,
          "_blank",
          "noopener,noreferrer",
        );
      }, 800);
    } else {
      window.open(
        `https://wa.me/917092778279?text=${encodeURIComponent(summary)}`,
        "_blank",
        "noopener,noreferrer",
      );
    }

    setOrderPlaced(true);
    toast.success("Order sent! We'll confirm on WhatsApp shortly.");
    setCart([]);
    e.currentTarget.reset();
    setTimeout(() => setOrderPlaced(false), 5000);
  };

  return (
    <div className="min-h-screen bg-background text-foreground overflow-x-hidden">
      {/* Nav */}
      <header
        className={`fixed inset-x-0 top-0 z-50 transition-all duration-500 ${
          scrolled ? "py-2" : "py-4"
        }`}
      >
        <div className="container-x">
          <nav
            className={`flex items-center justify-between rounded-full px-4 md:px-6 py-3 transition-all duration-500 ${
              "glass shadow-[var(--shadow-soft)]"
            }`}
          >
            <a href="#home" className="flex shrink-0 items-center gap-2 group">
              <img
                src={logoImg}
                alt="Elshaddai Waffle & Desserts"
                className="h-12 w-12 shrink-0 rounded-full object-cover shadow-[var(--shadow-soft)] ring-2 ring-[color:var(--gold)]/60 md:h-14 md:w-14"
              />
              <span className="font-display text-xl md:text-2xl font-bold text-primary">
                Elshaddai
              </span>
            </a>

            <ul className="hidden flex-1 items-center justify-center gap-0 whitespace-nowrap lg:flex">
              {NAV_LINKS.map((l) => (
                <li key={l.id}>
                  <a
                    href={`#${l.id}`}
                    className={`px-2 py-2 rounded-full text-sm font-medium transition-all xl:px-3 ${
                      "text-foreground hover:text-primary"
                    } hover:bg-[color:var(--gold)]/20`}
                  >
                    {l.label}
                  </a>
                </li>
              ))}
            </ul>

            <div className="hidden md:flex items-center gap-3 shrink-0">
              <a
                href="tel:7092778279"
                className="inline-flex items-center gap-2 rounded-full px-3 py-2 text-sm font-semibold text-primary hover:bg-[color:var(--gold)]/20"
              >
                <Phone className="h-4 w-4" /> Call
              </a>
              <a href="#order" className="btn-primary px-4 py-2.5 text-sm shadow-[var(--shadow-glow)]">
                <ShoppingBag className="h-4 w-4" /> Order Now
              </a>
            </div>

            <button
              onClick={() => setNavOpen((s) => !s)}
              className="lg:hidden grid place-items-center h-10 w-10 rounded-full glass"
              aria-label="Toggle menu"
              aria-expanded={navOpen}
            >
              {navOpen ? <X className="h-5 w-5" /> : <MenuIcon className="h-5 w-5" />}
            </button>
          </nav>

          {/* Mobile menu */}
          <div
            className={`lg:hidden overflow-hidden transition-[max-height,opacity] duration-500 ${
              navOpen ? "max-h-[500px] opacity-100 mt-2" : "max-h-0 opacity-0"
            }`}
          >
            <ul className="glass rounded-3xl p-3 flex flex-col gap-1 shadow-[var(--shadow-soft)]">
              {NAV_LINKS.map((l) => (
                <li key={l.id}>
                  <a
                    href={`#${l.id}`}
                    onClick={() => setNavOpen(false)}
                    className="block px-4 py-3 rounded-2xl text-sm font-medium hover:bg-[color:var(--gold)]/20"
                  >
                    {l.label}
                  </a>
                </li>
              ))}
              <li className="pt-1">
                <a
                  href="#order"
                  className="btn-primary w-full"
                  onClick={() => setNavOpen(false)}
                >
                  <ShoppingBag className="h-4 w-4" /> Order Now
                </a>
              </li>
              <li>
                <a
                  href="tel:7092778279"
                  className="inline-flex w-full items-center justify-center gap-2 rounded-full border border-primary/15 px-6 py-3 font-semibold text-primary hover:bg-[color:var(--gold)]/15"
                  onClick={() => setNavOpen(false)}
                >
                  <Phone className="h-4 w-4" /> Call 70927 78279
                </a>
              </li>
            </ul>
          </div>
        </div>
      </header>

      {/* Hero */}
      <section id="home" className="relative min-h-[100svh] overflow-hidden bg-[color:var(--cream)]">
        <div ref={heroRef} className="pointer-events-none absolute inset-0 overflow-hidden">
          <div className="absolute -right-40 -top-40 h-[34rem] w-[34rem] rounded-full border-[22px] border-[color:var(--gold)]/15 bg-[color:var(--gold)]/10" />
          <div className="absolute -bottom-48 -left-40 h-[30rem] w-[30rem] rounded-full bg-[color:var(--chocolate)]/5 blur-3xl" />
          <div
            className="absolute right-[9%] top-[22%] hidden h-[25rem] w-[25rem] rotate-6 rounded-[4rem] shadow-2xl lg:block"
            style={{ background: "var(--gradient-choc)" }}
          />
          <div className="absolute right-[11%] top-[24%] hidden h-[25rem] w-[25rem] rounded-[4rem] border border-[color:var(--gold)]/40 bg-[color:var(--cream)]/10 p-5 lg:block">
            <div
              className="grid h-full place-items-center rounded-[3rem] border border-[color:var(--gold)]/40 p-8 text-center"
              style={{ background: "var(--gradient-choc)" }}
            >
              <div>
                <div className="mx-auto grid h-24 w-24 place-items-center rounded-full border-2 border-[color:var(--gold)]/70 bg-[color:var(--gold)]/15 text-[color:var(--gold)] shadow-[var(--shadow-glow)]">
                  <Utensils className="h-11 w-11" />
                </div>
                <p className="mt-6 font-display text-3xl font-bold text-[color:var(--cream)]">Fresh</p>
                <p className="text-xs font-semibold uppercase tracking-[0.35em] text-[color:var(--gold)]">to order</p>
                <p className="mt-4 text-sm leading-relaxed text-[color:var(--cream)]/70">Belgian waffles, sweet moments and toppings made your way.</p>
              </div>
            </div>
          </div>
        </div>

        <div className="container-x relative z-10 grid min-h-[100svh] items-center gap-12 pt-32 pb-20 md:py-32 lg:grid-cols-[1.05fr_0.95fr]">
          <div className="max-w-3xl animate-fade-up">
            <span className="inline-flex items-center gap-2 rounded-full border border-[color:var(--gold)]/40 bg-white/60 px-4 py-2 text-xs font-semibold text-primary shadow-[var(--shadow-soft)] md:text-sm">
              <Sparkles className="h-4 w-4 text-[color:var(--gold)]" />
              Premium Belgian Waffles • Ambattur, Chennai
            </span>
            <h1 className="mt-6 text-4xl font-bold leading-[1.05] text-primary sm:text-5xl md:text-7xl">
              Freshly Made Waffles
              <br />
              That <span className="text-gradient-gold">Melt Your Heart</span>
            </h1>
            <p className="mt-6 max-w-2xl text-base leading-relaxed text-muted-foreground md:text-lg">
              Enjoy freshly prepared Belgian waffles with premium toppings, rich chocolate,
              seasonal fruits, ice creams and refreshing beverages — crafted with love at
              Elshaddai.
            </p>
            <div className="mt-8 flex flex-wrap gap-3 md:flex-nowrap">
              <a href="#order" className="btn-primary shrink-0 whitespace-nowrap text-sm md:text-base shadow-[var(--shadow-glow)]">
                <ShoppingBag className="h-4 w-4" /> Order Now
              </a>
              <a href="#menu" className="inline-flex shrink-0 items-center justify-center gap-2 whitespace-nowrap rounded-full border border-primary/25 px-5 py-3.5 text-sm font-semibold text-primary transition-all hover:-translate-y-0.5 hover:bg-primary/5 md:px-6">
                <Utensils className="h-4 w-4" /> Explore Menu
              </a>
              <a href={WHATSAPP_ORDER_LINK} target="_blank" rel="noopener noreferrer" className="inline-flex shrink-0 items-center justify-center gap-2 whitespace-nowrap rounded-full border border-primary/25 px-5 py-3.5 text-sm font-semibold text-primary transition-all hover:-translate-y-0.5 hover:bg-primary/5 md:px-6">
                <MessageCircle className="h-4 w-4" /> WhatsApp Us
              </a>
            </div>
            <p className="mt-4 text-sm text-muted-foreground">
              Pickup, local delivery and UPI payment available in Ambattur.
            </p>

            <div className="mt-12 flex flex-wrap gap-6 text-sm text-muted-foreground">
              <div className="flex items-center gap-2">
                <Star className="h-4 w-4 text-[color:var(--gold)] fill-[color:var(--gold)]" />
                <span>5.0 loved by locals</span>
              </div>
              <div className="flex items-center gap-2">
                <Clock className="h-4 w-4 text-[color:var(--gold)]" />
                <span>Made fresh on order</span>
              </div>
              <div className="flex items-center gap-2">
                <MapPin className="h-4 w-4 text-[color:var(--gold)]" />
                <span>Ambattur, Chennai</span>
              </div>
            </div>
          </div>
        </div>

      </section>

      {/* About */}
      <section id="about" className="py-20 md:py-28 relative">
        <div className="container-x grid lg:grid-cols-2 gap-12 lg:gap-20 items-center">
          <div data-reveal className="relative">
            <div className="relative rounded-[2rem] overflow-hidden shadow-[var(--shadow-warm)]">
              <img
                src={signatureImg}
                alt="Signature Elshaddai waffle"
                loading="lazy"
                width={800}
                height={800}
                className="w-full h-[520px] object-cover"
              />
            </div>
            <div className="absolute -bottom-6 -right-6 rounded-3xl glass p-5 shadow-[var(--shadow-soft)] hidden md:block">
              <div className="flex items-center gap-3">
                <div className="grid h-12 w-12 place-items-center rounded-full text-primary-foreground"
                  style={{ background: "var(--gradient-choc)" }}>
                  <ChefHat className="h-5 w-5 text-[color:var(--gold)]" />
                </div>
                <div>
                  <p className="font-display text-xl font-bold text-primary">Handcrafted</p>
                  <p className="text-xs text-muted-foreground">Every single waffle</p>
                </div>
              </div>
            </div>
          </div>

          <div data-reveal>
            <div className="divider-ornament justify-start">
              <span className="text-xs uppercase tracking-[0.3em] font-semibold">Our Story</span>
            </div>
            <h2 className="mt-4 text-3xl md:text-5xl font-bold text-primary">
              Who We Are at <span className="text-gradient-gold">Elshaddai</span>
            </h2>
            <p className="mt-6 text-base md:text-lg text-muted-foreground leading-relaxed">
              At Elshaddai, every waffle is prepared fresh using premium ingredients and served
              with love. We believe every customer deserves a delicious experience — whether
              it's a quick snack, a dessert after dinner, or a celebration with friends and
              family.
            </p>
            <p className="mt-4 text-base text-muted-foreground leading-relaxed">
              From our crisp golden Belgian bases to hand-poured Belgian chocolate and
              seasonal fruits, we obsess over the details so every bite feels like a treat.
            </p>

            <div className="mt-8 grid grid-cols-3 gap-4">
              {[
                { n: "20+", l: "Menu items" },
                { n: "5★", l: "Rated" },
                { n: "100%", l: "Fresh daily" },
              ].map((s) => (
                <div key={s.l} className="rounded-2xl bg-card p-4 text-center shadow-[var(--shadow-soft)]">
                  <p className="font-display text-2xl md:text-3xl font-bold text-primary">{s.n}</p>
                  <p className="text-xs text-muted-foreground mt-1">{s.l}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* What we offer */}
      <section id="offerings" className="py-20 md:py-28 relative overflow-hidden">
        <div className="absolute inset-x-0 top-0 h-40 bg-gradient-to-b from-[color:var(--gold)]/10 to-transparent" />
        <div className="container-x relative">
          <div className="max-w-2xl" data-reveal>
            <div className="divider-ornament justify-start">
              <span className="text-xs uppercase tracking-[0.3em] font-semibold">What We Offer</span>
            </div>
            <h2 className="mt-4 text-3xl md:text-5xl font-bold text-primary">
              Something Delicious <span className="text-gradient-gold">For Everyone</span>
            </h2>
            <p className="mt-4 text-muted-foreground leading-relaxed">
              Choose a signature waffle, build a dessert around your favourite toppings or add a
              refreshing drink. Everything is made to order and packed with care.
            </p>
          </div>

          <div className="mt-12 grid sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {OFFERINGS.map((item, i) => (
              <article
                key={item.title}
                data-reveal
                style={{ animationDelay: `${i * 80}ms` }}
                className="rounded-3xl border border-[color:var(--gold)]/20 bg-card p-6 shadow-[var(--shadow-soft)] transition-all duration-500 hover:-translate-y-1 hover:shadow-[var(--shadow-warm)]"
              >
                <div
                  className="grid h-14 w-14 place-items-center rounded-2xl text-[color:var(--gold)]"
                  style={{ background: "var(--gradient-choc)" }}
                >
                  <item.icon className="h-6 w-6" />
                </div>
                <h3 className="mt-5 font-display text-xl font-bold text-primary">{item.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{item.desc}</p>
              </article>
            ))}
          </div>

          <div className="mt-10 flex flex-wrap items-center gap-4" data-reveal>
            <a href="#menu" className="btn-primary">
              <Utensils className="h-4 w-4" /> See the full menu
            </a>
            <a
              href="#order"
              className="font-semibold text-primary underline decoration-[color:var(--gold)] decoration-2 underline-offset-4 hover:text-caramel"
            >
              Ready to order? Start here
            </a>
          </div>
        </div>
      </section>

      {/* Menu */}
      <section
        id="menu"
        className="py-20 md:py-28 relative"
        style={{ background: "linear-gradient(180deg, transparent, oklch(0.96 0.03 80) 20%, oklch(0.96 0.03 80) 80%, transparent)" }}
      >
        <div className="container-x">
          <div className="text-center max-w-2xl mx-auto" data-reveal>
            <div className="divider-ornament">
              <span className="text-xs uppercase tracking-[0.3em] font-semibold">Our Menu</span>
            </div>
            <h2 className="mt-4 text-3xl md:text-5xl font-bold text-primary">
              Crafted With <span className="text-gradient-gold">Passion</span>
            </h2>
            <p className="mt-4 text-muted-foreground">
              Explore our signature waffles, decadent chocolate creations, fresh fruit
              combinations, ice cream indulgences and refreshing beverages.
            </p>
          </div>

          {/* Category filters */}
          <div className="mt-10 flex flex-wrap justify-center gap-2" data-reveal>
            {CATEGORIES.map((c) => {
              const active = c === activeCat;
              return (
                <button
                  key={c}
                  onClick={() => setActiveCat(c)}
                  className={`px-4 py-2 rounded-full text-sm font-medium transition-all border ${
                    active
                      ? "text-primary-foreground shadow-[var(--shadow-soft)] border-transparent"
                      : "bg-card text-foreground border-border hover:border-[color:var(--gold)]"
                  }`}
                  style={active ? { background: "var(--gradient-choc)" } : undefined}
                >
                  {c}
                </button>
              );
            })}
          </div>

          {/* Menu grid */}
          <div className="mt-12 grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredMenu.map((item, i) => (
              <article
                key={`${item.category}-${item.name}`}
                data-reveal
                style={{ animationDelay: `${i * 40}ms` }}
                className="group rounded-3xl overflow-hidden bg-card shadow-[var(--shadow-soft)] hover:shadow-[var(--shadow-warm)] transition-all duration-500 hover:-translate-y-1"
              >
                <div className="relative aspect-[4/3] overflow-hidden">
                  <img
                    src={item.image}
                    alt={item.name}
                    loading="lazy"
                    width={800}
                    height={600}
                    className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-110"
                  />
                  <span className="absolute top-3 left-3 rounded-full glass px-3 py-1 text-[11px] font-semibold text-primary">
                    {item.category}
                  </span>
                  <span
                    className="absolute top-3 right-3 rounded-full px-3 py-1 text-sm font-bold text-primary-foreground"
                    style={{ background: "var(--gradient-choc)" }}
                  >
                    {item.price}
                  </span>
                </div>
                <div className="p-5">
                  <h3 className="font-display text-xl font-bold text-primary">{item.name}</h3>
                  <p className="mt-2 text-sm text-muted-foreground leading-relaxed">{item.desc}</p>
                  <button
                    onClick={() => addToCart(item)}
                    className="mt-4 inline-flex items-center gap-2 rounded-full px-4 py-2 text-sm font-semibold text-primary-foreground transition-all hover:-translate-y-0.5 shadow-[var(--shadow-soft)]"
                    style={{ background: "var(--gradient-choc)" }}
                  >
                    <Plus className="h-4 w-4 text-[color:var(--gold)]" /> Add to Order
                  </button>
                </div>
              </article>
            ))}
          </div>

          <p className="mt-8 text-center text-xs text-muted-foreground">
            Menu items and prices are indicative. Please call <a href="tel:7092778279" className="underline">70927 78279</a> to confirm availability.
          </p>
        </div>
      </section>

      {/* Why Choose Us */}
      <section id="why" className="py-20 md:py-28">
        <div className="container-x">
          <div className="text-center max-w-2xl mx-auto" data-reveal>
            <div className="divider-ornament">
              <span className="text-xs uppercase tracking-[0.3em] font-semibold">Why Choose Us</span>
            </div>
            <h2 className="mt-4 text-3xl md:text-5xl font-bold text-primary">
              The Elshaddai <span className="text-gradient-gold">Difference</span>
            </h2>
          </div>

          <div className="mt-14 grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {[
              { icon: Leaf, title: "Fresh Ingredients", desc: "Only premium, hand-picked ingredients make it into our kitchen." },
              { icon: ChefHat, title: "Made Fresh on Order", desc: "Every waffle is prepared the moment you order it — never pre-made." },
              { icon: BadgeIndianRupee, title: "Affordable Prices", desc: "A premium dessert experience without the premium price tag." },
              { icon: ShieldCheck, title: "Hygienic Kitchen", desc: "Spotless, temperature-controlled kitchen with strict hygiene." },
            ].map((f, i) => (
              <div
                key={f.title}
                data-reveal
                style={{ animationDelay: `${i * 80}ms` }}
                className="group rounded-3xl bg-card p-6 shadow-[var(--shadow-soft)] hover:shadow-[var(--shadow-warm)] transition-all duration-500 hover:-translate-y-1 text-center"
              >
                <div
                  className="mx-auto grid h-16 w-16 place-items-center rounded-2xl text-[color:var(--gold)] transition-transform duration-500 group-hover:scale-110"
                  style={{ background: "var(--gradient-choc)" }}
                >
                  <f.icon className="h-7 w-7" />
                </div>
                <h3 className="mt-5 font-display text-xl font-bold text-primary">{f.title}</h3>
                <p className="mt-2 text-sm text-muted-foreground leading-relaxed">{f.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Gallery */}
      <section
        id="gallery"
        className="py-20 md:py-28 relative"
        style={{ background: "linear-gradient(180deg, transparent, oklch(0.28 0.04 40) 20%, oklch(0.24 0.04 40) 80%, transparent)" }}
      >
        <div className="container-x">
          <div className="text-center max-w-2xl mx-auto" data-reveal>
            <div className="divider-ornament">
              <span className="text-xs uppercase tracking-[0.3em] font-semibold text-[color:var(--gold)]">Gallery</span>
            </div>
            <h2 className="mt-4 text-3xl md:text-5xl font-bold text-[color:var(--cream)]">
              A Feast For The <span className="text-gradient-gold">Eyes</span>
            </h2>
          </div>

          <div className="mt-12 columns-2 md:columns-3 gap-4 [column-fill:_balance]">
            {GALLERY.map((g, i) => (
              <button
                key={i}
                onClick={() => setLightbox(g.src)}
                data-reveal
                className="group mb-4 block w-full break-inside-avoid overflow-hidden rounded-3xl focus:outline-none focus:ring-2 focus:ring-[color:var(--gold)]"
              >
                <img
                  src={g.src}
                  alt={g.alt}
                  loading="lazy"
                  className="w-full h-auto object-cover transition-transform duration-700 group-hover:scale-110"
                />
              </button>
            ))}
          </div>
        </div>

        {lightbox && (
          <div
            className="fixed inset-0 z-[70] grid place-items-center bg-black/80 backdrop-blur-sm p-6 animate-fade-up"
            onClick={() => setLightbox(null)}
            role="dialog"
            aria-modal="true"
          >
            <button
              className="absolute top-6 right-6 grid h-11 w-11 place-items-center rounded-full glass"
              aria-label="Close"
              onClick={() => setLightbox(null)}
            >
              <X className="h-5 w-5" />
            </button>
            <img
              src={lightbox}
              alt="Enlarged view"
              className="max-h-[85vh] max-w-full rounded-3xl shadow-2xl"
              onClick={(e) => e.stopPropagation()}
            />
          </div>
        )}
      </section>

      {/* Reviews */}
      <section id="reviews" className="py-20 md:py-28">
        <div className="container-x">
          <div className="text-center max-w-2xl mx-auto" data-reveal>
            <div className="divider-ornament">
              <span className="text-xs uppercase tracking-[0.3em] font-semibold">Reviews</span>
            </div>
            <h2 className="mt-4 text-3xl md:text-5xl font-bold text-primary">
              Loved By Our <span className="text-gradient-gold">Customers</span>
            </h2>
            <p className="mt-4 text-muted-foreground">
              Real customer feedback from Google, updated from your verified business profile.
            </p>
            <div className="mt-5 flex flex-wrap items-center justify-center gap-3">
              <span className="inline-flex items-center gap-2 rounded-full bg-card px-4 py-2 text-sm font-semibold text-primary shadow-[var(--shadow-soft)]">
                <Star className="h-4 w-4 fill-[color:var(--gold)] text-[color:var(--gold)]" />
                {reviewSummary.averageRating
                  ? `${reviewSummary.averageRating.toFixed(1)} on Google · ${reviewSummary.totalSize} reviews`
                  : "Google reviews"}
              </span>
              <a
                href={GOOGLE_REVIEWS_LINK}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 rounded-full border border-primary/15 px-4 py-2 text-sm font-semibold text-primary transition-colors hover:border-[color:var(--gold)] hover:bg-[color:var(--gold)]/10"
              >
                Read reviews on Google <ArrowUp className="h-4 w-4 rotate-45" />
              </a>
            </div>
          </div>

          <div className="mt-10 flex items-center justify-between gap-4" data-reveal>
            <p className="text-sm text-muted-foreground">
              {reviews.length > 0
                ? `Showing 4 of ${reviewSummary.totalSize || reviews.length} reviews`
                : "Live reviews will appear here after Google is connected."}
            </p>
            <div className="flex items-center gap-2">
              <button
                type="button"
                aria-label="Previous reviews"
                disabled={reviews.length <= 4}
                onClick={() => setReviewIndex((current) => (current - 1 + reviews.length) % reviews.length)}
                className="grid h-10 w-10 place-items-center rounded-full border border-primary/15 text-primary transition-colors hover:border-[color:var(--gold)] hover:bg-[color:var(--gold)]/10 disabled:cursor-not-allowed disabled:opacity-30"
              >
                <ChevronLeft className="h-5 w-5" />
              </button>
              <button
                type="button"
                aria-label="Next reviews"
                disabled={reviews.length <= 4}
                onClick={() => setReviewIndex((current) => (current + 1) % reviews.length)}
                className="grid h-10 w-10 place-items-center rounded-full border border-primary/15 text-primary transition-colors hover:border-[color:var(--gold)] hover:bg-[color:var(--gold)]/10 disabled:cursor-not-allowed disabled:opacity-30"
              >
                <ChevronRight className="h-5 w-5" />
              </button>
            </div>
          </div>

          <div className="mt-4 grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {visibleReviews.map((r, i) => (
              <figure
                key={r.id}
                data-reveal
                style={{ animationDelay: `${i * 80}ms` }}
                className="rounded-3xl bg-card p-6 shadow-[var(--shadow-soft)] hover:shadow-[var(--shadow-warm)] transition-all hover:-translate-y-1"
              >
                <div className="flex gap-0.5 text-[color:var(--gold)]">
                  {Array.from({ length: r.rating }).map((_, k) => (
                    <Star key={k} className="h-4 w-4 fill-current" />
                  ))}
                </div>
                <blockquote className="mt-4 text-foreground leading-relaxed">
                  "{r.text}"
                </blockquote>
                <figcaption className="mt-6 flex items-center gap-3">
                  <div
                    className="grid h-11 w-11 place-items-center rounded-full text-primary-foreground font-bold"
                    style={{ background: "var(--gradient-choc)" }}
                  >
                    {r.name.charAt(0)}
                  </div>
                  <div>
                    <p className="font-semibold text-primary">{r.name}</p>
                    <p className="text-xs text-muted-foreground">Google customer</p>
                  </div>
                </figcaption>
              </figure>
            ))}
          </div>
        </div>
      </section>

      {/* Pre-order */}
      <section id="order" className="py-20 md:py-28 relative">
        <div className="container-x">
          <div className="text-center max-w-2xl mx-auto" data-reveal>
            <div className="divider-ornament">
              <span className="text-xs uppercase tracking-[0.3em] font-semibold">Order Now</span>
            </div>
            <h2 className="mt-4 text-3xl md:text-5xl font-bold text-primary">
              Order Fresh, <span className="text-gradient-gold">Skip The Wait</span>
            </h2>
            <p className="mt-4 text-muted-foreground">
              Pick your favourites from the menu, choose pickup or delivery, and pay by UPI or cash.
              We'll confirm your order instantly on WhatsApp.
            </p>
          </div>

          <div className="mt-12 grid lg:grid-cols-3 gap-6" data-reveal>
            {[
              { icon: Utensils, title: "1. Choose", desc: "Add waffles, shakes & drinks to your cart from the menu above." },
              { icon: ShoppingBag, title: "2. Review", desc: "Open your cart, adjust quantities and enter your details." },
              { icon: Wallet, title: "3. Pay & Confirm", desc: "Pay via UPI or cash — order summary sent to us on WhatsApp." },
            ].map((s) => (
              <div key={s.title} className="rounded-3xl bg-card p-6 shadow-[var(--shadow-soft)] text-center">
                <div className="mx-auto grid h-14 w-14 place-items-center rounded-2xl text-[color:var(--gold)]"
                  style={{ background: "var(--gradient-choc)" }}>
                  <s.icon className="h-6 w-6" />
                </div>
                <h3 className="mt-4 font-display text-xl font-bold text-primary">{s.title}</h3>
                <p className="mt-2 text-sm text-muted-foreground">{s.desc}</p>
              </div>
            ))}
          </div>

          <div className="mt-8 grid md:grid-cols-3 gap-4" data-reveal>
            <a
              href={WHATSAPP_ORDER_LINK}
              target="_blank"
              rel="noopener noreferrer"
              className="group rounded-3xl border border-[color:var(--gold)]/30 bg-card p-5 shadow-[var(--shadow-soft)] transition-all hover:-translate-y-1 hover:shadow-[var(--shadow-warm)]"
            >
              <div className="flex items-center gap-3">
                <span className="grid h-11 w-11 place-items-center rounded-2xl text-[color:var(--gold)]" style={{ background: "var(--gradient-choc)" }}>
                  <MessageCircle className="h-5 w-5" />
                </span>
                <div>
                  <p className="font-semibold text-primary">Order on WhatsApp</p>
                  <p className="text-xs text-muted-foreground">Send your order directly</p>
                </div>
              </div>
            </a>
            <a
              href={UPI_LINK}
              className="group rounded-3xl border border-[color:var(--gold)]/30 bg-card p-5 shadow-[var(--shadow-soft)] transition-all hover:-translate-y-1 hover:shadow-[var(--shadow-warm)]"
            >
              <div className="flex items-center gap-3">
                <span className="grid h-11 w-11 place-items-center rounded-2xl text-[color:var(--gold)]" style={{ background: "var(--gradient-choc)" }}>
                  <Wallet className="h-5 w-5" />
                </span>
                <div>
                  <p className="font-semibold text-primary">Pay via UPI</p>
                  <p className="text-xs text-muted-foreground">Open your payment app</p>
                </div>
              </div>
            </a>
            <a
              href="tel:7092778279"
              className="group rounded-3xl border border-[color:var(--gold)]/30 bg-card p-5 shadow-[var(--shadow-soft)] transition-all hover:-translate-y-1 hover:shadow-[var(--shadow-warm)]"
            >
              <div className="flex items-center gap-3">
                <span className="grid h-11 w-11 place-items-center rounded-2xl text-[color:var(--gold)]" style={{ background: "var(--gradient-choc)" }}>
                  <Phone className="h-5 w-5" />
                </span>
                <div>
                  <p className="font-semibold text-primary">Call to order</p>
                  <p className="text-xs text-muted-foreground">70927 78279</p>
                </div>
              </div>
            </a>
          </div>

          <div className="mt-10 text-center" data-reveal>
            <button
              onClick={() => {
                if (cart.length === 0) {
                  document.getElementById("menu")?.scrollIntoView({ behavior: "smooth" });
                  toast("Pick something delicious from the menu first!");
                } else {
                  setCartOpen(true);
                }
              }}
              className="btn-primary"
            >
              <ShoppingBag className="h-4 w-4" />
              {cart.length === 0 ? "Browse Menu" : `Checkout (${cartCount} items • ${formatINR(cartTotal)})`}
            </button>
          </div>
        </div>
      </section>

      {/* Contact */}

      <section
        id="contact"
        className="py-20 md:py-28"
        style={{ background: "linear-gradient(180deg, transparent, oklch(0.96 0.03 80) 15%, oklch(0.96 0.03 80) 85%, transparent)" }}
      >
        <div className="container-x">
          <div className="text-center max-w-2xl mx-auto" data-reveal>
            <div className="divider-ornament">
              <span className="text-xs uppercase tracking-[0.3em] font-semibold">Contact</span>
            </div>
            <h2 className="mt-4 text-3xl md:text-5xl font-bold text-primary">
              Say <span className="text-gradient-gold">Hello</span>
            </h2>
            <p className="mt-4 text-muted-foreground">
              Visit us, call, WhatsApp — or drop a message and we'll get back to you.
            </p>
          </div>

          <div className="mt-14 grid lg:grid-cols-2 gap-8">
            {/* Info + Map */}
            <div data-reveal className="space-y-6">
              <div className="rounded-3xl bg-card p-6 md:p-8 shadow-[var(--shadow-soft)]">
                <h3 className="font-display text-2xl font-bold text-primary">Elshaddai</h3>
                <p className="text-muted-foreground text-sm mt-1">Fresh Waffles • Sweet Moments</p>

                <ul className="mt-6 space-y-4">
                  <li className="flex items-start gap-3">
                    <span className="grid h-10 w-10 place-items-center rounded-full text-[color:var(--gold)] shrink-0"
                      style={{ background: "var(--gradient-choc)" }}>
                      <ChefHat className="h-4 w-4" />
                    </span>
                    <div className="min-w-0">
                      <p className="text-xs uppercase tracking-wider text-muted-foreground">Owner</p>
                      <p className="font-semibold">M. Raj</p>
                    </div>
                  </li>
                  <li className="flex items-start gap-3">
                    <span className="grid h-10 w-10 place-items-center rounded-full text-[color:var(--gold)] shrink-0"
                      style={{ background: "var(--gradient-choc)" }}>
                      <Phone className="h-4 w-4" />
                    </span>
                    <div className="min-w-0">
                      <p className="text-xs uppercase tracking-wider text-muted-foreground">Phone</p>
                      <a href="tel:7092778279" className="font-semibold hover:text-primary">
                        70927 78279
                      </a>
                    </div>
                  </li>
                  <li className="flex items-start gap-3">
                    <span className="grid h-10 w-10 place-items-center rounded-full text-[color:var(--gold)] shrink-0"
                      style={{ background: "var(--gradient-choc)" }}>
                      <MapPin className="h-4 w-4" />
                    </span>
                    <div className="min-w-0">
                      <p className="text-xs uppercase tracking-wider text-muted-foreground">Location</p>
                      <p className="font-semibold">Ambattur, Chennai, Tamil Nadu</p>
                    </div>
                  </li>
                </ul>

                <div className="mt-6 flex flex-wrap gap-3">
                  <a href="tel:7092778279" className="btn-primary">
                    <Phone className="h-4 w-4" /> Call
                  </a>
                  <a
                    href="https://wa.me/917092778279"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 rounded-full px-6 py-3 font-semibold text-primary-foreground shadow-[var(--shadow-soft)] hover:-translate-y-0.5 transition-transform"
                    style={{ background: "linear-gradient(135deg, oklch(0.65 0.18 155), oklch(0.55 0.16 155))" }}
                  >
                    <MessageCircle className="h-4 w-4" /> WhatsApp
                  </a>
                </div>
              </div>

              <div className="rounded-3xl overflow-hidden shadow-[var(--shadow-soft)] aspect-[16/10]">
                <iframe
                  title="Elshaddai location map"
                  src="https://maps.google.com/maps?q=Ambattur%2C%20Chennai&t=&z=13&ie=UTF8&iwloc=&output=embed"
                  className="w-full h-full border-0"
                  loading="lazy"
                  referrerPolicy="no-referrer-when-downgrade"
                />
              </div>
            </div>

            {/* Form */}
            <form
              data-reveal
              onSubmit={handleContact}
              className="rounded-3xl bg-card p-6 md:p-8 shadow-[var(--shadow-soft)] space-y-5"
            >
              <div>
                <label htmlFor="name" className="text-sm font-medium">Name</label>
                <input
                  id="name"
                  name="name"
                  required
                  maxLength={100}
                  className="mt-2 w-full rounded-2xl border border-input bg-background px-4 py-3 outline-none focus:border-[color:var(--gold)] focus:ring-2 focus:ring-[color:var(--gold)]/30"
                  placeholder="Your name"
                />
              </div>
              <div>
                <label htmlFor="phone" className="text-sm font-medium">Phone</label>
                <input
                  id="phone"
                  name="phone"
                  required
                  maxLength={15}
                  inputMode="tel"
                  pattern="[0-9+\s\-]{7,15}"
                  className="mt-2 w-full rounded-2xl border border-input bg-background px-4 py-3 outline-none focus:border-[color:var(--gold)] focus:ring-2 focus:ring-[color:var(--gold)]/30"
                  placeholder="Your phone number"
                />
              </div>
              <div>
                <label htmlFor="message" className="text-sm font-medium">Message</label>
                <textarea
                  id="message"
                  name="message"
                  required
                  maxLength={1000}
                  rows={5}
                  className="mt-2 w-full rounded-2xl border border-input bg-background px-4 py-3 outline-none focus:border-[color:var(--gold)] focus:ring-2 focus:ring-[color:var(--gold)]/30 resize-none"
                  placeholder="How can we help?"
                />
              </div>
              <button type="submit" className="btn-primary w-full">
                <Send className="h-4 w-4" /> Send Message
              </button>
              <p className="text-xs text-muted-foreground text-center flex items-center justify-center gap-1">
                <Mail className="h-3 w-3" /> Your message opens in WhatsApp so we can reply instantly.
              </p>
            </form>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="pt-16 pb-8 text-[color:var(--cream)]" style={{ background: "var(--gradient-choc)" }}>
        <div className="container-x grid md:grid-cols-4 gap-10">
          <div className="md:col-span-2">
            <div className="flex items-center gap-3">
              <img
                src={logoImg}
                alt="Elshaddai Waffle & Desserts"
                className="h-14 w-14 rounded-full object-cover shadow-[var(--shadow-soft)]"
              />
              <span className="font-display text-2xl font-bold">Elshaddai</span>
            </div>
            <p className="mt-3 text-[color:var(--cream)]/80 max-w-sm">
              Fresh Waffles • Sweet Moments. Serving handcrafted Belgian waffles and desserts in Ambattur, Chennai.
            </p>
            <div className="mt-5 flex gap-3">
              {[
                { icon: Facebook, label: "Facebook", href: "#" },
                { icon: Instagram, label: "Instagram", href: "#" },
                { icon: MessageCircle, label: "WhatsApp", href: "https://wa.me/917092778279" },
              ].map((s) => (
                <a
                  key={s.label}
                  href={s.href}
                  target={s.href.startsWith("http") ? "_blank" : undefined}
                  rel="noopener noreferrer"
                  aria-label={s.label}
                  className="grid h-10 w-10 place-items-center rounded-full bg-[color:var(--cream)]/10 hover:bg-[color:var(--gold)] hover:text-[color:var(--chocolate)] transition-colors"
                >
                  <s.icon className="h-4 w-4" />
                </a>
              ))}
            </div>
          </div>

          <div>
            <h4 className="font-display text-lg font-bold text-[color:var(--gold)]">Quick Links</h4>
            <ul className="mt-4 space-y-2 text-sm text-[color:var(--cream)]/80">
              {["Home", "Menu", "About", "Gallery", "Contact"].map((l) => (
                <li key={l}>
                  <a href={`#${l.toLowerCase()}`} className="hover:text-[color:var(--gold)] transition-colors">
                    {l}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h4 className="font-display text-lg font-bold text-[color:var(--gold)]">Contact</h4>
            <ul className="mt-4 space-y-3 text-sm text-[color:var(--cream)]/80">
              <li className="flex items-start gap-2">
                <Phone className="h-4 w-4 mt-0.5 shrink-0 text-[color:var(--gold)]" />
                <a href="tel:7092778279" className="hover:text-[color:var(--gold)]">70927 78279</a>
              </li>
              <li className="flex items-start gap-2">
                <MapPin className="h-4 w-4 mt-0.5 shrink-0 text-[color:var(--gold)]" />
                <span>Ambattur, Chennai</span>
              </li>
            </ul>
          </div>
        </div>

        <div className="container-x mt-10 pt-6 border-t border-[color:var(--cream)]/15 text-center text-xs text-[color:var(--cream)]/70">
          © 2026 Elshaddai. All Rights Reserved.
        </div>
      </footer>

      {/* Floating actions */}
      <a
        href="https://wa.me/917092778279"
        target="_blank"
        rel="noopener noreferrer"
        aria-label="Chat on WhatsApp"
        className="fixed bottom-6 right-6 z-40 grid h-14 w-14 place-items-center rounded-full text-white shadow-[var(--shadow-warm)] hover:scale-110 transition-transform animate-float"
        style={{ background: "linear-gradient(135deg, oklch(0.65 0.18 155), oklch(0.5 0.16 155))" }}
      >
        <MessageCircle className="h-6 w-6" />
      </a>
      <a
        href="tel:7092778279"
        aria-label="Call Elshaddai"
        className="fixed bottom-24 right-6 z-40 grid h-14 w-14 place-items-center rounded-full text-primary-foreground shadow-[var(--shadow-warm)] hover:scale-110 transition-transform"
        style={{ background: "var(--gradient-gold)" }}
      >
        <Phone className="h-6 w-6 text-[color:var(--chocolate)]" />
      </a>

      <button
        onClick={() => setCartOpen(true)}
        aria-label="Open cart"
        className="fixed bottom-[10.5rem] right-6 z-40 grid h-14 w-14 place-items-center rounded-full text-primary-foreground shadow-[var(--shadow-warm)] hover:scale-110 transition-transform"
        style={{ background: "var(--gradient-choc)" }}
      >
        <ShoppingBag className="h-6 w-6 text-[color:var(--gold)]" />
        {cartCount > 0 && (
          <span className="absolute -top-1 -right-1 grid h-6 min-w-6 place-items-center rounded-full bg-[color:var(--gold)] text-[color:var(--chocolate)] text-xs font-bold px-1.5">
            {cartCount}
          </span>
        )}
      </button>

      {showTop && (
        <button
          onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
          aria-label="Scroll to top"
          className="fixed bottom-6 left-6 z-40 grid h-12 w-12 place-items-center rounded-full glass shadow-[var(--shadow-soft)] hover:-translate-y-0.5 transition-transform"
        >
          <ArrowUp className="h-5 w-5 text-primary" />
        </button>
      )}

      {/* Cart drawer */}
      {cartOpen && (
        <div
          className="fixed inset-0 z-[80] flex justify-end bg-black/60 backdrop-blur-sm"
          onClick={() => setCartOpen(false)}
        >
          <aside
            onClick={(e) => e.stopPropagation()}
            className="h-full w-full max-w-md bg-background shadow-2xl flex flex-col animate-fade-up"
          >
            <div className="flex items-center justify-between p-5 border-b" style={{ background: "var(--gradient-choc)" }}>
              <div className="flex items-center gap-2 text-[color:var(--cream)]">
                <ShoppingBag className="h-5 w-5 text-[color:var(--gold)]" />
                <h3 className="font-display text-xl font-bold">Your Order</h3>
              </div>
              <button
                onClick={() => setCartOpen(false)}
                aria-label="Close cart"
                className="grid h-9 w-9 place-items-center rounded-full bg-[color:var(--cream)]/15 text-[color:var(--cream)] hover:bg-[color:var(--cream)]/25"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-5 space-y-3">
              {cart.length === 0 ? (
                <div className="h-full grid place-items-center text-center py-16">
                  <div>
                    <ShoppingBag className="h-12 w-12 mx-auto text-muted-foreground/50" />
                    <p className="mt-4 text-muted-foreground">Your cart is empty.</p>
                    <button
                      onClick={() => {
                        setCartOpen(false);
                        document.getElementById("menu")?.scrollIntoView({ behavior: "smooth" });
                      }}
                      className="btn-primary mt-6"
                    >
                      Browse Menu
                    </button>
                  </div>
                </div>
              ) : (
                cart.map((i) => (
                  <div key={i.name} className="rounded-2xl bg-card p-4 shadow-[var(--shadow-soft)] flex items-center gap-3">
                    <div className="flex-1 min-w-0">
                      <p className="font-semibold text-primary truncate">{i.name}</p>
                      <p className="text-sm text-muted-foreground">{formatINR(i.price)} each</p>
                    </div>
                    <div className="flex items-center gap-1 rounded-full border border-border p-1">
                      <button onClick={() => updateQty(i.name, -1)} aria-label="Decrease" className="grid h-7 w-7 place-items-center rounded-full hover:bg-muted">
                        <Minus className="h-3.5 w-3.5" />
                      </button>
                      <span className="w-6 text-center text-sm font-semibold">{i.qty}</span>
                      <button onClick={() => updateQty(i.name, 1)} aria-label="Increase" className="grid h-7 w-7 place-items-center rounded-full hover:bg-muted">
                        <Plus className="h-3.5 w-3.5" />
                      </button>
                    </div>
                    <button onClick={() => removeItem(i.name)} aria-label="Remove" className="grid h-8 w-8 place-items-center rounded-full text-destructive hover:bg-destructive/10">
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                ))
              )}

              {cart.length > 0 && (
                <form onSubmit={handleCheckout} className="mt-6 space-y-4 pt-4 border-t">
                  <div className="grid grid-cols-2 gap-2">
                    <label className={`cursor-pointer rounded-2xl border-2 p-3 text-center text-sm font-medium transition-all ${payMethod === "cod" ? "border-[color:var(--gold)] bg-[color:var(--gold)]/10" : "border-border"}`}>
                      <input type="radio" name="pay" checked={payMethod === "cod"} onChange={() => setPayMethod("cod")} className="sr-only" />
                      <Banknote className="h-5 w-5 mx-auto mb-1 text-primary" />
                      Cash on Pickup
                    </label>
                    <label className={`cursor-pointer rounded-2xl border-2 p-3 text-center text-sm font-medium transition-all ${payMethod === "upi" ? "border-[color:var(--gold)] bg-[color:var(--gold)]/10" : "border-border"}`}>
                      <input type="radio" name="pay" checked={payMethod === "upi"} onChange={() => setPayMethod("upi")} className="sr-only" />
                      <Wallet className="h-5 w-5 mx-auto mb-1 text-primary" />
                      Pay via UPI
                    </label>
                  </div>

                  <div className="grid grid-cols-2 gap-2">
                    <label className="cursor-pointer rounded-2xl border border-border p-2 text-center text-xs font-medium has-[:checked]:border-[color:var(--gold)] has-[:checked]:bg-[color:var(--gold)]/10">
                      <input type="radio" name="ctype" value="pickup" defaultChecked className="sr-only" />
                      🏬 Pickup at store
                    </label>
                    <label className="cursor-pointer rounded-2xl border border-border p-2 text-center text-xs font-medium has-[:checked]:border-[color:var(--gold)] has-[:checked]:bg-[color:var(--gold)]/10">
                      <input type="radio" name="ctype" value="delivery" className="sr-only" />
                      📍 Delivery
                    </label>
                  </div>

                  <input name="cname" required maxLength={100} placeholder="Your name" className="w-full rounded-2xl border border-input bg-background px-4 py-3 text-sm outline-none focus:border-[color:var(--gold)]" />
                  <input name="cphone" required maxLength={15} inputMode="tel" pattern="[0-9+\s\-]{7,15}" placeholder="Phone number" className="w-full rounded-2xl border border-input bg-background px-4 py-3 text-sm outline-none focus:border-[color:var(--gold)]" />
                  <input name="caddress" maxLength={200} placeholder="Address (only if delivery)" className="w-full rounded-2xl border border-input bg-background px-4 py-3 text-sm outline-none focus:border-[color:var(--gold)]" />
                  <textarea name="cnotes" maxLength={500} rows={2} placeholder="Notes (optional)" className="w-full rounded-2xl border border-input bg-background px-4 py-3 text-sm outline-none focus:border-[color:var(--gold)] resize-none" />

                  <div className="flex items-center justify-between pt-2 text-lg">
                    <span className="text-muted-foreground text-sm">Total</span>
                    <span className="font-display font-bold text-primary text-2xl">{formatINR(cartTotal)}</span>
                  </div>

                  <button type="submit" className="btn-primary w-full">
                    {payMethod === "upi" ? (<><Wallet className="h-4 w-4" /> Pay {formatINR(cartTotal)} & Send Order</>) : (<><Send className="h-4 w-4" /> Place Order on WhatsApp</>)}
                  </button>
                  <p className="text-[11px] text-muted-foreground text-center">
                    {payMethod === "upi"
                      ? "Opens your UPI app to pay, then WhatsApp with the order summary."
                      : "Order summary opens in WhatsApp so we can confirm."}
                  </p>
                </form>
              )}
            </div>
          </aside>
        </div>
      )}

      {orderPlaced && (
        <div className="fixed top-20 left-1/2 -translate-x-1/2 z-[90] rounded-full glass px-5 py-3 shadow-[var(--shadow-warm)] flex items-center gap-2 animate-fade-up">
          <CheckCircle2 className="h-5 w-5 text-green-600" />
          <span className="text-sm font-medium">Order sent — check WhatsApp!</span>
        </div>
      )}
    </div>
  );
}
