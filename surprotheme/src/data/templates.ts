export interface Template {
  id: string;
  name: string;
  description: string;
  price: number;
  image: string;
  category: string;
  isFree?: boolean;
  demoUrl?: string;
  features?: string[];
}

export const mockTemplates: Template[] = [
  {
    id: "t1",
    name: "Aero Minimal",
    description: "A clean, minimal portfolio template for creatives and designers.",
    price: 0,
    isFree: true,
    image: "https://images.unsplash.com/photo-1498050108023-c5249f4df085?auto=format&fit=crop&q=80&w=800",
    category: "Portfolio",
    demoUrl: "#",
    features: ["Responsive", "Dark Mode", "Framer Motion Animations"]
  },
  {
    id: "t2",
    name: "Nexus Commerce",
    description: "Modern e-commerce template built for speed and conversion.",
    price: 49,
    isFree: false,
    image: "https://images.unsplash.com/photo-1556742049-0cfed4f6a45d?auto=format&fit=crop&q=80&w=800",
    category: "E-Commerce",
    demoUrl: "#",
    features: ["Cart System", "Product Filters", "SEO Optimized"]
  },
  {
    id: "t3",
    name: "Lumina SaaS",
    description: "High-converting landing page template for SaaS products.",
    price: 39,
    isFree: false,
    image: "https://images.unsplash.com/photo-1460925895917-afdab827c52f?auto=format&fit=crop&q=80&w=800",
    category: "Landing Page",
    demoUrl: "#",
    features: ["Pricing Tables", "Integration Guides", "Split Layouts"]
  },
  {
    id: "t4",
    name: "Onyx Admin",
    description: "A beautiful, data-rich admin dashboard template.",
    price: 59,
    isFree: false,
    image: "https://images.unsplash.com/photo-1551288049-bebda4e38f71?auto=format&fit=crop&q=80&w=800",
    category: "Dashboard",
    demoUrl: "#",
    features: ["Charts", "Data Tables", "Authentication UI"]
  },
  {
    id: "t5",
    name: "Zenith Blog",
    description: "Elegant and readable blog template focused on typography.",
    price: 0,
    isFree: true,
    image: "https://images.unsplash.com/photo-1499951360447-b19be8fe80f5?auto=format&fit=crop&q=80&w=800",
    category: "Blog",
    demoUrl: "#",
    features: ["MDX Support", "Newsletter Form", "Reading Time"]
  },
  {
    id: "t6",
    name: "Vantage Corporate",
    description: "Professional corporate website template for agencies.",
    price: 49,
    isFree: false,
    image: "https://images.unsplash.com/photo-1497215728101-856f4ea42174?auto=format&fit=crop&q=80&w=800",
    category: "Corporate",
    demoUrl: "#",
    features: ["Team Directory", "Services Overview", "Contact Form"]
  }
];
