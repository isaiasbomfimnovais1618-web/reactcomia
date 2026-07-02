import React, { useState, useEffect, useRef } from "react";
import { 
  Sparkles, 
  Calendar, 
  User, 
  Mail, 
  Layers, 
  Activity, 
  Clock, 
  X, 
  Instagram, 
  ArrowRight, 
  Compass, 
  PenTool, 
  Check, 
  Eye, 
  AlertTriangle,
  Lock,
  ChevronRight,
  Database,
  CheckCircle2,
  Sliders,
  HelpCircle
} from "lucide-react";
import { PORTFOLIO_ITEMS, RESIDENT_ARTISTS, STUDIO_GALLERY_IMAGE } from "./data";
import { TattooItem, Artist, Booking, AIConcept } from "./types";

export default function App() {
  // Navigation & Filters
  const [activeCategory, setActiveCategory] = useState<string>("Todos");
  
  // Modals & Active Selections
  const [selectedTattoo, setSelectedTattoo] = useState<TattooItem | null>(null);
  const [isBookingModalOpen, setIsBookingModalOpen] = useState(false);
  const [isSecretActive, setIsSecretActive] = useState(false);
  const [activeTab, setActiveTab] = useState<"portfolio" | "studio" | "booking">("portfolio");

  // Booking Form State
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    artist: "kai-aether",
    style: "Neo-Tribal Digital",
    placement: "Antebraço",
    message: "",
    useAiCreator: false,
    aiKeywords: "",
    aiSize: "Médio",
    aiDescription: ""
  });

  // AI Generation State
  const [isGenerating, setIsGenerating] = useState(false);
  const [aiError, setAiError] = useState<string | null>(null);
  const [coCreatedConcept, setCoCreatedConcept] = useState<AIConcept | null>(null);

  // Bookings List (local state synchronizing with server)
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [isBookingSubmitting, setIsBookingSubmitting] = useState(false);
  const [bookingSuccess, setBookingSuccess] = useState(false);
  const [recentBooking, setRecentBooking] = useState<Booking | null>(null);

  // Cursor and Canvas background effect
  const [mousePos, setMousePos] = useState({ x: 0, y: 0 });
  const containerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  // Categories list derived from portfolio
  const categories = ["Todos", "Neo-Tribal Digital", "Minimalismo Abstrato", "Geometria Sagrada", "Cyberpunk", "Liquid Chrome"];

  // Load existing bookings on startup
  useEffect(() => {
    fetch("/api/bookings")
      .then((res) => res.json())
      .then((data) => setBookings(data))
      .catch((err) => console.error("Error loading bookings:", err));
  }, []);

  // Track mouse coordinates for background lighting
  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      if (containerRef.current) {
        const rect = containerRef.current.getBoundingClientRect();
        setMousePos({
          x: e.clientX - rect.left,
          y: e.clientY - rect.top,
        });
      }
    };
    window.addEventListener("mousemove", handleMouseMove);
    return () => window.removeEventListener("mousemove", handleMouseMove);
  }, []);

  // Smooth Canvas-based Liquid Blob simulation for glass refraction background
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let animationFrameId: number;
    let width = (canvas.width = canvas.offsetWidth || window.innerWidth);
    let height = (canvas.height = canvas.offsetHeight || window.innerHeight);

    const handleResize = () => {
      width = canvas.width = canvas.offsetWidth || window.innerWidth;
      height = canvas.height = canvas.offsetHeight || window.innerHeight;
    };
    window.addEventListener("resize", handleResize);

    // Blob elements definition
    const blobs = [
      { x: width * 0.3, y: height * 0.25, rx: 280, ry: 240, color: isSecretActive ? "rgba(0, 238, 252, 0.15)" : "rgba(255, 177, 195, 0.15)", vx: 0.4, vy: 0.3 },
      { x: width * 0.7, y: height * 0.6, rx: 320, ry: 290, color: "rgba(161, 120, 255, 0.12)", vx: -0.3, vy: -0.4 },
      { x: width * 0.5, y: height * 0.8, rx: 260, ry: 220, color: isSecretActive ? "rgba(255, 177, 195, 0.1)" : "rgba(0, 238, 252, 0.12)", vx: 0.5, vy: -0.2 }
    ];

    const render = () => {
      ctx.clearRect(0, 0, width, height);

      // Draw custom procedural blobs
      blobs.forEach((blob) => {
        // Move blobs organically
        blob.x += blob.vx;
        blob.y += blob.vy;

        // Bounce on boundaries
        if (blob.x - blob.rx < 0 || blob.x + blob.rx > width) blob.vx *= -1;
        if (blob.y - blob.ry < 0 || blob.y + blob.ry > height) blob.vy *= -1;

        // Draw radial glowing gradient
        const grad = ctx.createRadialGradient(blob.x, blob.y, 10, blob.x, blob.y, Math.max(blob.rx, blob.ry));
        grad.addColorStop(0, blob.color);
        grad.addColorStop(1, "rgba(19, 19, 24, 0)");

        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.ellipse(blob.x, blob.y, blob.rx, blob.ry, 0, 0, Math.PI * 2);
        ctx.fill();
      });

      // Subtle mouse tracker glow
      const mouseGrad = ctx.createRadialGradient(mousePos.x, mousePos.y, 0, mousePos.x, mousePos.y, 350);
      mouseGrad.addColorStop(0, isSecretActive ? "rgba(0, 238, 252, 0.08)" : "rgba(255, 177, 195, 0.08)");
      mouseGrad.addColorStop(1, "rgba(19, 19, 24, 0)");
      ctx.fillStyle = mouseGrad;
      ctx.beginPath();
      ctx.arc(mousePos.x, mousePos.y, 350, 0, Math.PI * 2);
      ctx.fill();

      animationFrameId = requestAnimationFrame(render);
    };

    render();

    return () => {
      window.removeEventListener("resize", handleResize);
      cancelAnimationFrame(animationFrameId);
    };
  }, [mousePos, isSecretActive]);

  // Filtered portfolio
  const filteredTattoos = PORTFOLIO_ITEMS.filter(
    (item) => activeCategory === "Todos" || item.category === activeCategory
  );

  // Trigger Gemini API to co-create a custom design
  const generateAIDesign = async () => {
    setIsGenerating(true);
    setAiError(null);
    setCoCreatedConcept(null);

    try {
      const response = await fetch("/api/gemini/generate-concept", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          style: formData.style,
          placement: formData.placement,
          keywords: formData.aiKeywords,
          size: formData.aiSize,
          description: formData.aiDescription
        })
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error || "Ocorreu um erro ao comunicar com a IA.");
      }

      setCoCreatedConcept(data);
    } catch (err: any) {
      console.error(err);
      setAiError(err.message || "Erro desconhecido ao conectar com a IA do estúdio.");
    } finally {
      setIsGenerating(false);
    }
  };

  // Submit appointment booking
  const handleBookingSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.name || !formData.email) {
      alert("Por favor, preencha o seu nome e email.");
      return;
    }

    setIsBookingSubmitting(true);
    try {
      const bookingPayload = {
        name: formData.name,
        email: formData.email,
        artist: RESIDENT_ARTISTS.find(a => a.id === formData.artist)?.name || formData.artist,
        style: formData.style,
        placement: formData.placement,
        message: formData.message,
        aiConcept: formData.useAiCreator ? coCreatedConcept : null
      };

      const res = await fetch("/api/bookings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(bookingPayload)
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Erro de submissão.");

      // Add to local list
      setBookings((prev) => [data.booking, ...prev]);
      setRecentBooking(data.booking);
      setBookingSuccess(true);
      
      // Reset form (except credentials for ease of use)
      setFormData(prev => ({
        ...prev,
        message: "",
        aiKeywords: "",
        aiDescription: "",
        useAiCreator: false
      }));
      setCoCreatedConcept(null);
    } catch (err) {
      console.error(err);
      alert("Erro ao realizar o agendamento. Tente novamente.");
    } finally {
      setIsBookingSubmitting(false);
    }
  };

  const handleSecretTrigger = () => {
    setIsSecretActive(!isSecretActive);
  };

  return (
    <div 
      ref={containerRef}
      className={`relative min-h-screen ${isSecretActive ? "theme-secret" : ""} selection:bg-brand-primary selection:text-brand-on-primary bg-brand-background text-brand-on-surface overflow-hidden`}
    >
      {/* Background Interactive canvas */}
      <canvas 
        ref={canvasRef} 
        className="absolute inset-0 w-full h-full pointer-events-none z-0" 
      />

      {/* Header / Navigation */}
      <nav className="fixed top-0 left-0 right-0 z-50 flex justify-between items-center px-6 md:px-12 py-4 rounded-full mt-6 mx-auto w-[92%] max-w-7xl bg-white/5 backdrop-blur-2xl border border-white/10 shadow-2xl transition-all duration-500">
        <div 
          onClick={() => {
            setActiveTab("portfolio");
            const top = document.getElementById("home-hero");
            top?.scrollIntoView({ behavior: "smooth" });
          }}
          className="font-display text-2xl font-black tracking-tighter text-brand-primary cursor-pointer hover:scale-105 transition-transform"
        >
          {isSecretActive ? "0X_AETHER" : "Aether Ink"}
        </div>
        
        <div className="hidden md:flex items-center gap-10">
          <button 
            onClick={() => {
              setActiveTab("portfolio");
              document.getElementById("portfolio-section")?.scrollIntoView({ behavior: "smooth" });
            }}
            className={`font-sans text-sm font-semibold tracking-wide uppercase transition-colors hover:text-brand-primary ${
              activeTab === "portfolio" ? "text-brand-primary border-b-2 border-brand-primary pb-1" : "text-brand-on-surface-variant"
            }`}
          >
            Tattoos
          </button>
          <button 
            onClick={() => {
              setActiveTab("studio");
              document.getElementById("studio-section")?.scrollIntoView({ behavior: "smooth" });
            }}
            className={`font-sans text-sm font-semibold tracking-wide uppercase transition-colors hover:text-brand-primary ${
              activeTab === "studio" ? "text-brand-primary border-b-2 border-brand-primary pb-1" : "text-brand-on-surface-variant"
            }`}
          >
            O Estúdio
          </button>
          <button 
            onClick={() => {
              setIsBookingModalOpen(true);
            }}
            className="font-sans text-sm font-semibold tracking-wide uppercase text-brand-on-surface-variant transition-colors hover:text-brand-primary"
          >
            Design IA Co-Creator
          </button>
          <button 
            onClick={() => {
              document.getElementById("footer-section")?.scrollIntoView({ behavior: "smooth" });
            }}
            className="font-sans text-sm font-semibold tracking-wide uppercase text-brand-on-surface-variant transition-colors hover:text-brand-primary"
          >
            Contacto
          </button>
        </div>

        <button 
          onClick={() => setIsBookingModalOpen(true)}
          className="relative group bg-brand-primary-container text-white px-6 py-2.5 rounded-full font-bold uppercase text-xs tracking-widest shadow-lg shadow-brand-primary-container/20 hover:scale-105 active:scale-95 transition-all overflow-hidden"
        >
          <span className="relative z-10 flex items-center gap-2">
            Agendar <Calendar className="w-3.5 h-3.5" />
          </span>
          <span className="absolute inset-0 bg-white/20 translate-y-full group-hover:translate-y-0 transition-transform duration-300" />
        </button>
      </nav>

      {/* Ambient Grid pattern overlay */}
      <div className="absolute inset-0 bg-[linear-gradient(rgba(255,255,255,0.01)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.01)_1px,transparent_1px)] bg-[size:40px_40px] pointer-events-none z-10" />

      {/* Main Container */}
      <main className="relative z-20 pt-28">

        {/* Hero Section */}
        <header id="home-hero" className="relative min-h-[90vh] flex flex-col justify-center items-center text-center px-6 max-w-7xl mx-auto py-20">
          {isSecretActive && (
            <div className="absolute top-10 border border-brand-secondary-fixed/30 bg-brand-secondary-fixed/5 text-brand-secondary-fixed px-4 py-1.5 rounded-md font-mono text-xs uppercase tracking-widest animate-pulse">
              [ SISTEMA CRIPTOGRÁFICO DE LUXO : ATIVO ]
            </div>
          )}

          <h1 className="font-display text-5xl md:text-8xl font-extrabold tracking-tighter leading-none mb-6">
            Aether Ink Studio: <br />
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-brand-primary via-pink-400 to-brand-secondary tracking-tight">
              Transcending Skin
            </span>
          </h1>

          <p className="font-sans text-lg md:text-xl text-brand-on-surface-variant max-w-2xl mx-auto mb-12 font-light leading-relaxed">
            Onde a mestria técnica encontra o avante-garde. Criamos arte eterna que respira com a sua identidade, fundindo estética digital e precisão orgânica.
          </p>

          <div className="flex flex-col sm:flex-row gap-5 justify-center w-full max-w-md">
            <button 
              onClick={() => {
                document.getElementById("portfolio-section")?.scrollIntoView({ behavior: "smooth" });
              }}
              className="relative overflow-hidden group glass-panel-elevated px-8 py-4 rounded-full font-bold text-sm tracking-widest text-brand-primary hover:tracking-widest transition-all duration-500 uppercase flex items-center justify-center gap-2"
            >
              <span className="relative z-10">Explorar Portfólio</span>
              <Compass className="w-4 h-4 relative z-10 group-hover:rotate-45 transition-transform duration-300" />
            </button>
            <button 
              onClick={() => setIsBookingModalOpen(true)}
              className="px-8 py-4 bg-white/5 hover:bg-white/10 border border-white/10 rounded-full font-bold text-sm tracking-widest text-white transition-all flex items-center justify-center gap-2 group"
            >
              <span>Co-criar Com IA</span>
              <Sparkles className="w-4 h-4 text-brand-primary group-hover:animate-bounce" />
            </button>
          </div>

          {/* Quick Stats Panel */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 max-w-4xl w-full mt-24 glass-panel p-6 rounded-3xl">
            <div className="text-center p-2 border-r border-white/5 last:border-0">
              <span className="block font-display text-3xl font-black text-brand-primary">100%</span>
              <span className="text-xs uppercase tracking-wider text-brand-on-surface-variant font-mono">Exclusivo</span>
            </div>
            <div className="text-center p-2 border-r border-white/5 last:border-0">
              <span className="block font-display text-3xl font-black text-brand-secondary">2</span>
              <span className="text-xs uppercase tracking-wider text-brand-on-surface-variant font-mono">Artistas Residente</span>
            </div>
            <div className="text-center p-2 border-r border-white/5 last:border-0">
              <span className="block font-display text-3xl font-black text-brand-primary">IA</span>
              <span className="text-xs uppercase tracking-wider text-brand-on-surface-variant font-mono">Design Generativo</span>
            </div>
            <div className="text-center p-2">
              <span className="block font-display text-3xl font-black text-brand-secondary">0.2mm</span>
              <span className="text-xs uppercase tracking-wider text-brand-on-surface-variant font-mono">Precisão Agulha</span>
            </div>
          </div>
        </header>

        {/* Portfolio Gallery Section */}
        <section id="portfolio-section" className="py-24 px-6 md:px-12 max-w-7xl mx-auto">
          <div className="flex flex-col md:flex-row md:items-end justify-between mb-16 gap-6">
            <div>
              <span className="font-mono text-xs text-brand-secondary tracking-widest uppercase block mb-3">
                // Coleção Recente
              </span>
              <h2 className="font-display text-4xl md:text-5xl font-extrabold tracking-tight">
                Latest Works
              </h2>
            </div>
            <p className="font-sans text-sm text-brand-on-surface-variant max-w-sm leading-relaxed">
              Uma seleção curada de trabalhos recentes de luxo, explorando contrastes profundos, geometria de alta precisão e fluidez digital.
            </p>
          </div>

          {/* Filters Chips */}
          <div className="flex flex-wrap gap-2 md:gap-3 mb-12">
            {categories.map((cat) => (
              <button
                key={cat}
                onClick={() => setActiveCategory(cat)}
                className={`px-5 py-2.5 rounded-full font-mono text-xs uppercase tracking-wider transition-all duration-300 ${
                  activeCategory === cat
                    ? "bg-brand-primary text-brand-on-primary shadow-lg shadow-brand-primary/25 font-bold"
                    : "glass-panel text-brand-on-surface hover:bg-white/10"
                }`}
              >
                {cat}
              </button>
            ))}
          </div>

          {/* Interactive Bento Portfolio Grid */}
          <div className="grid grid-cols-1 md:grid-cols-12 gap-6 md:gap-8">
            {/* Sinfonia de Carbono - LARGE FEATURE (col-span-8) */}
            {filteredTattoos.some(t => t.id === "sinfonia-carbono") && (
              <div 
                onClick={() => setSelectedTattoo(PORTFOLIO_ITEMS.find(t => t.id === "sinfonia-carbono") || null)}
                className="md:col-span-8 group relative h-[500px] glass-panel rounded-3xl overflow-hidden cursor-pointer transition-all duration-500 hover:border-brand-primary/40 shadow-xl"
              >
                <div 
                  className="absolute inset-0 bg-cover bg-center transition-all duration-700 ease-out grayscale group-hover:grayscale-0 group-hover:scale-105"
                  style={{ backgroundImage: `url(${PORTFOLIO_ITEMS[0].imageUrl})` }}
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black via-black/30 to-transparent opacity-85 transition-opacity" />
                
                <div className="absolute top-6 right-6 glass-panel-elevated p-3 rounded-full opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                  <Eye className="w-5 h-5 text-brand-primary" />
                </div>

                <div className="absolute bottom-0 left-0 p-8 md:p-10 w-full">
                  <span className="font-mono text-xs text-brand-primary bg-brand-primary/10 border border-brand-primary/20 px-3 py-1 rounded-full mb-3 inline-block">
                    {PORTFOLIO_ITEMS[0].category}
                  </span>
                  <h3 className="font-display text-2xl md:text-4xl font-extrabold text-white group-hover:text-brand-primary transition-colors mb-2">
                    {PORTFOLIO_ITEMS[0].title}
                  </h3>
                  <p className="text-sm text-brand-on-surface-variant/90 max-w-xl opacity-0 group-hover:opacity-100 transition-all duration-500 transform translate-y-2 group-hover:translate-y-0">
                    {PORTFOLIO_ITEMS[0].description}
                  </p>
                </div>
              </div>
            )}

            {/* Fractais de Éter - VERTICAL FEATURE (col-span-4) */}
            {filteredTattoos.some(t => t.id === "fractais-eter") && (
              <div 
                onClick={() => setSelectedTattoo(PORTFOLIO_ITEMS.find(t => t.id === "fractais-eter") || null)}
                className="md:col-span-4 group relative h-[500px] glass-panel rounded-3xl overflow-hidden cursor-pointer transition-all duration-500 hover:border-brand-primary/40 shadow-xl"
              >
                <div 
                  className="absolute inset-0 bg-cover bg-center transition-all duration-700 ease-out grayscale group-hover:grayscale-0 group-hover:scale-105"
                  style={{ backgroundImage: `url(${PORTFOLIO_ITEMS[1].imageUrl})` }}
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black via-black/30 to-transparent opacity-85 transition-opacity" />

                <div className="absolute top-6 right-6 glass-panel-elevated p-3 rounded-full opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                  <Eye className="w-5 h-5 text-brand-primary" />
                </div>

                <div className="absolute bottom-0 left-0 p-8 w-full">
                  <span className="font-mono text-xs text-brand-tertiary bg-brand-tertiary/10 border border-brand-tertiary/20 px-3 py-1 rounded-full mb-3 inline-block">
                    {PORTFOLIO_ITEMS[1].category}
                  </span>
                  <h3 className="font-display text-2xl font-extrabold text-white group-hover:text-brand-primary transition-colors mb-2">
                    {PORTFOLIO_ITEMS[1].title}
                  </h3>
                  <p className="text-sm text-brand-on-surface-variant/90 opacity-0 group-hover:opacity-100 transition-all duration-500 transform translate-y-2 group-hover:translate-y-0">
                    {PORTFOLIO_ITEMS[1].description}
                  </p>
                </div>
              </div>
            )}

            {/* Square Portfolio Cards (cols-span-4 each) */}
            {filteredTattoos.filter(t => t.id !== "sinfonia-carbono" && t.id !== "fractais-eter").map((item) => (
              <div 
                key={item.id}
                onClick={() => setSelectedTattoo(item)}
                className="md:col-span-4 group relative h-[400px] glass-panel rounded-3xl overflow-hidden cursor-pointer transition-all duration-500 hover:border-brand-primary/40 shadow-xl"
              >
                <div 
                  className="absolute inset-0 bg-cover bg-center transition-all duration-700 ease-out grayscale group-hover:grayscale-0 group-hover:scale-105"
                  style={{ backgroundImage: `url(${item.imageUrl})` }}
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black via-black/30 to-transparent opacity-85 transition-opacity" />

                <div className="absolute top-6 right-6 glass-panel-elevated p-3 rounded-full opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                  <Eye className="w-5 h-5 text-brand-primary" />
                </div>

                <div className="absolute bottom-0 left-0 p-6 md:p-8 w-full">
                  <span className="font-mono text-xs text-brand-secondary bg-brand-secondary/10 border border-brand-secondary/20 px-2 py-0.5 rounded-full mb-2.5 inline-block">
                    {item.category}
                  </span>
                  <h3 className="font-display text-xl font-extrabold text-white group-hover:text-brand-primary transition-colors mb-1">
                    {item.title}
                  </h3>
                  <p className="text-xs text-brand-on-surface-variant/90 opacity-0 group-hover:opacity-100 transition-all duration-500 transform translate-y-2 group-hover:translate-y-0">
                    {item.description}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Studio and Philosophy Section */}
        <section id="studio-section" className="py-24 bg-brand-surface-low/30 border-y border-white/5 relative">
          <div className="absolute inset-0 bg-gradient-to-b from-transparent via-brand-primary/5 to-transparent pointer-events-none" />
          
          <div className="max-w-7xl mx-auto px-6 md:px-12 grid grid-cols-1 md:grid-cols-2 gap-16 items-center">
            
            {/* Philosophy text */}
            <div className="space-y-10 relative z-10">
              <div>
                <span className="font-mono text-xs text-brand-primary tracking-widest uppercase block mb-3">
                  // O Santuário do Ink
                </span>
                <h2 className="font-display text-4xl md:text-5xl font-extrabold tracking-tight leading-tight">
                  Espaço onde a carne <br />
                  <span className="italic text-brand-primary">Transcende</span> o Vidro.
                </h2>
              </div>

              <p className="text-brand-on-surface-variant font-light leading-relaxed">
                Localizado num ambiente tecnológico e sofisticado de luxo, o nosso espaço foi planeado para oferecer as melhores condições de segurança sanitária, relaxamento artístico e atendimento VIP.
              </p>

              <div className="space-y-6">
                <div className="flex gap-5 items-start">
                  <div className="w-12 h-12 rounded-xl bg-brand-primary/10 border border-brand-primary/20 flex items-center justify-center flex-shrink-0 text-brand-primary">
                    <Activity className="w-5 h-5" />
                  </div>
                  <div>
                    <h4 className="font-display text-lg font-bold text-white mb-1">Higiene High-Tech</h4>
                    <p className="text-brand-on-surface-variant text-sm font-light leading-relaxed">
                      Utilizamos os padrões mais rigorosos de esterilização médica hospitalar combinados com tecnologias dermatológicas de ponta para uma cicatrização 100% acelerada.
                    </p>
                  </div>
                </div>

                <div className="flex gap-5 items-start">
                  <div className="w-12 h-12 rounded-xl bg-brand-secondary/10 border border-brand-secondary/20 flex items-center justify-center flex-shrink-0 text-brand-secondary">
                    <PenTool className="w-5 h-5" />
                  </div>
                  <div>
                    <h4 className="font-display text-lg font-bold text-white mb-1">Design Generativo Avançado</h4>
                    <p className="text-brand-on-surface-variant text-sm font-light leading-relaxed">
                      Cada peça é única e co-criada dinamicamente utilizando modelos de inteligência artificial de última geração (Gemini) integrados no nosso fluxo de trabalho para garantir exclusividade absoluta.
                    </p>
                  </div>
                </div>
              </div>
            </div>

            {/* Image display */}
            <div className="relative">
              <div className="absolute -inset-4 bg-brand-primary/20 blur-3xl rounded-full opacity-20 pointer-events-none" />
              <div className="glass-panel p-4 rounded-3xl rotate-2 hover:rotate-0 transition-transform duration-500 shadow-2xl">
                <div 
                  className="h-[480px] rounded-2xl bg-cover bg-center" 
                  style={{ backgroundImage: `url(${STUDIO_GALLERY_IMAGE})` }}
                  title="Aether Ink Studio interior"
                />
              </div>
            </div>
          </div>
        </section>

        {/* Resident Artists Showcase */}
        <section className="py-24 max-w-7xl mx-auto px-6 md:px-12">
          <div className="text-center max-w-2xl mx-auto mb-16">
            <span className="font-mono text-xs text-brand-secondary tracking-widest uppercase block mb-3">// Residentes</span>
            <h2 className="font-display text-3xl md:text-4xl font-extrabold">Mestres Criativos</h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            {RESIDENT_ARTISTS.map((artist) => (
              <div key={artist.id} className="glass-panel p-8 rounded-3xl flex flex-col md:flex-row gap-6 items-center md:items-start hover:border-white/10 transition-colors">
                <img 
                  src={artist.avatarUrl} 
                  alt={artist.name} 
                  className="w-24 h-24 rounded-2xl object-cover grayscale border border-white/10 flex-shrink-0"
                />
                <div className="text-center md:text-left space-y-2">
                  <h3 className="font-display text-xl font-bold text-white">{artist.name}</h3>
                  <span className="text-xs uppercase tracking-wider text-brand-primary block">{artist.role}</span>
                  <p className="font-mono text-[11px] text-brand-secondary uppercase">{artist.specialty}</p>
                  <p className="text-xs text-brand-on-surface-variant font-light leading-relaxed pt-2">
                    {artist.bio}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Call to Action Section with Mini Booking Launcher */}
        <section className="py-28 text-center relative overflow-hidden bg-gradient-to-t from-brand-surface-lowest to-transparent border-t border-white/5">
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[700px] h-[700px] bg-brand-primary/10 blur-[130px] rounded-full pointer-events-none" />
          
          <div className="relative z-10 px-6 max-w-3xl mx-auto">
            <h2 className="font-display text-4xl md:text-6xl font-extrabold mb-6 leading-tight">
              Pronto para <span className="italic text-transparent bg-clip-text bg-gradient-to-r from-brand-primary to-brand-secondary">Transcender</span>?
            </h2>
            <p className="font-sans text-brand-on-surface-variant max-w-lg mx-auto mb-10 font-light">
              As vagas são estritamente limitadas para garantir exclusividade e atenção máxima a cada detalhe técnico. Comece a sua jornada de transformação artística hoje mesmo.
            </p>
            
            <button 
              onClick={() => setIsBookingModalOpen(true)}
              className="bg-brand-primary text-brand-on-primary font-bold px-10 py-4 rounded-full uppercase text-sm tracking-widest hover:scale-105 active:scale-95 transition-all shadow-xl shadow-brand-primary/20 inline-flex items-center gap-3 group"
            >
              <span>Iniciar Consulta Exclusiva</span>
              <ArrowRight className="w-4 h-4 group-hover:translate-x-1.5 transition-transform" />
            </button>
          </div>
        </section>

        {/* Submitted Consultations Dashboard (Full-Stack interaction visualizer) */}
        {bookings.length > 0 && (
          <section className="py-16 max-w-5xl mx-auto px-6">
            <div className="glass-panel p-8 rounded-3xl border-brand-primary/10">
              <div className="flex items-center justify-between mb-6 pb-4 border-b border-white/5">
                <div className="flex items-center gap-2.5">
                  <Database className="w-5 h-5 text-brand-secondary" />
                  <h3 className="font-display text-lg font-bold text-white uppercase tracking-wider">Consultas Solicitadas ({bookings.length})</h3>
                </div>
                <span className="font-mono text-[10px] text-brand-on-surface-variant uppercase">[ Banco de Dados de Luxo ]</span>
              </div>

              <div className="space-y-4 max-h-[300px] overflow-y-auto pr-2">
                {bookings.map((b) => (
                  <div key={b.id} className="p-4 bg-white/5 border border-white/5 rounded-xl hover:border-brand-secondary/30 transition-all flex flex-col md:flex-row md:items-center justify-between gap-3">
                    <div className="space-y-1">
                      <div className="flex items-center gap-2">
                        <span className="font-sans font-bold text-sm text-white">{b.name}</span>
                        <span className="font-mono text-[10px] text-brand-primary px-2 py-0.5 rounded-full bg-brand-primary/10">{b.style}</span>
                      </div>
                      <p className="text-xs text-brand-on-surface-variant">Tatuador: <strong className="text-white">{b.artist}</strong> | Local: <strong className="text-white">{b.placement}</strong></p>
                      {b.aiConcept && (
                        <div className="text-[11px] text-brand-secondary flex items-center gap-1.5 mt-1 font-mono">
                          <Sparkles className="w-3 h-3" /> Conceito de Luxo IA Co-Criado: "{b.aiConcept.conceptName}"
                        </div>
                      )}
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="font-mono text-[10px] text-brand-on-surface-variant">{new Date(b.createdAt || "").toLocaleDateString("pt-PT")}</span>
                      <span className="font-mono text-[10px] font-bold text-emerald-400 bg-emerald-500/10 px-2.5 py-1 rounded-md border border-emerald-500/20 flex items-center gap-1">
                        <CheckCircle2 className="w-3 h-3" /> {b.status}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </section>
        )}

      </main>

      {/* Footer */}
      <footer id="footer-section" className="w-full py-12 px-6 md:px-12 flex flex-col md:flex-row justify-between items-center gap-6 bg-brand-surface-lowest border-t border-white/5 relative z-20">
        <div className="flex flex-col items-center md:items-start gap-1">
          <div 
            onClick={() => {
              const top = document.getElementById("home-hero");
              top?.scrollIntoView({ behavior: "smooth" });
            }}
            className="font-display text-2xl font-black text-brand-primary cursor-pointer hover:text-white transition-colors"
          >
            Aether Ink
          </div>
          <p className="font-mono text-[10px] text-brand-on-surface-variant">
            © 2026 Aether Ink Studio. Transcending Skin.
          </p>
        </div>

        <div className="flex gap-8">
          <a href="#" className="text-brand-secondary hover:text-brand-primary font-mono text-xs transition-all uppercase hover:tracking-widest">Instagram</a>
          <a href="#" className="text-brand-secondary hover:text-brand-primary font-mono text-xs transition-all uppercase hover:tracking-widest">Behance</a>
          <button 
            onClick={handleSecretTrigger}
            className="text-brand-secondary hover:text-brand-primary font-mono text-xs transition-all uppercase hover:tracking-widest"
          >
            Secret Access
          </button>
        </div>
      </footer>

      {/* Secret Ripple Visualizer Element */}
      <button 
        id="secret-trigger" 
        onClick={handleSecretTrigger}
        className="fixed bottom-6 right-6 z-40 opacity-20 hover:opacity-100 transition-opacity p-2 cursor-crosshair glass-panel rounded-lg"
      >
        <span className="font-mono text-[10px] text-brand-primary tracking-widest uppercase">
          [ 0X_AETHER ]
        </span>
      </button>


      {/* MODAL: TATTOO DETAILS VIEWER */}
      {selectedTattoo && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md transition-opacity duration-300">
          <div 
            className="relative w-full max-w-4xl glass-panel-elevated rounded-3xl overflow-hidden shadow-2xl animate-in fade-in zoom-in-95 duration-200"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Close button */}
            <button 
              onClick={() => setSelectedTattoo(null)}
              className="absolute top-6 right-6 z-20 bg-black/60 hover:bg-brand-primary text-white p-2.5 rounded-full transition-colors"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="grid grid-cols-1 md:grid-cols-2">
              {/* Image side */}
              <div className="h-[350px] md:h-[600px] relative">
                <img 
                  src={selectedTattoo.imageUrl} 
                  alt={selectedTattoo.title} 
                  className="w-full h-full object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent md:hidden" />
              </div>

              {/* Text side */}
              <div className="p-8 md:p-12 flex flex-col justify-between max-h-[600px] overflow-y-auto">
                <div className="space-y-6">
                  <div>
                    <span className="font-mono text-xs text-brand-primary uppercase bg-brand-primary/10 border border-brand-primary/20 px-3 py-1 rounded-full inline-block mb-3">
                      {selectedTattoo.category}
                    </span>
                    <h3 className="font-display text-3xl md:text-4xl font-extrabold text-white">
                      {selectedTattoo.title}
                    </h3>
                  </div>

                  <p className="text-brand-on-surface-variant text-sm font-light leading-relaxed">
                    {selectedTattoo.description}
                  </p>

                  <div className="space-y-4 pt-4 border-t border-white/5">
                    <div>
                      <span className="text-xs font-mono uppercase text-brand-secondary tracking-wider block mb-1">Tatuador Residente</span>
                      <p className="text-sm text-white font-bold">{selectedTattoo.artist}</p>
                    </div>

                    <div>
                      <span className="text-xs font-mono uppercase text-brand-secondary tracking-wider block mb-1">Especificações Técnicas</span>
                      <p className="text-xs text-brand-on-surface-variant font-light leading-relaxed">{selectedTattoo.techDetails}</p>
                    </div>
                  </div>
                </div>

                <div className="pt-8 md:pt-0">
                  <button 
                    onClick={() => {
                      setFormData(prev => ({
                        ...prev,
                        style: selectedTattoo.category,
                        message: `Olá, tenho muito interesse na peça "${selectedTattoo.title}" de ${selectedTattoo.artist}. Gostaria de solicitar uma consulta.`
                      }));
                      setSelectedTattoo(null);
                      setIsBookingModalOpen(true);
                    }}
                    className="w-full bg-brand-primary text-brand-on-primary font-bold py-4 rounded-full uppercase text-xs tracking-widest shadow-lg shadow-brand-primary/15 hover:scale-102 active:scale-98 transition-all"
                  >
                    Agendar Estilo Semelhante
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}


      {/* MODAL: EXCLUSIVE CONSULTATION & AI CO-CREATION FLOW */}
      {isBookingModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85 backdrop-blur-lg overflow-y-auto">
          <div 
            className="relative w-full max-w-4xl glass-panel-elevated rounded-3xl shadow-2xl p-6 md:p-10 my-8 max-h-[90vh] overflow-y-auto animate-in fade-in zoom-in-95 duration-200"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Close button */}
            <button 
              onClick={() => {
                setIsBookingModalOpen(false);
                setBookingSuccess(false);
                setRecentBooking(null);
              }}
              className="absolute top-6 right-6 bg-black/60 hover:bg-brand-primary text-white p-2.5 rounded-full transition-colors"
            >
              <X className="w-5 h-5" />
            </button>

            {/* Header */}
            <div className="mb-8 text-center md:text-left">
              <span className="font-mono text-xs text-brand-primary tracking-widest uppercase block mb-2">
                [ LUXURY PORTAL // IA DESIGN ]
              </span>
              <h3 className="font-display text-2xl md:text-4xl font-extrabold text-white">
                Agendamento & Co-Criação
              </h3>
              <p className="text-xs md:text-sm text-brand-on-surface-variant font-light mt-1">
                Submeta os seus dados para agendar e, opcionalmente, use o nosso consultor generativo Gemini para criar um conceito exclusivo.
              </p>
            </div>

            {bookingSuccess ? (
              /* Booking Success message card */
              <div className="p-8 bg-emerald-500/5 border border-emerald-500/20 rounded-2xl text-center space-y-6 animate-in fade-in duration-300">
                <div className="w-16 h-16 bg-emerald-500/20 text-emerald-400 border border-emerald-400/20 rounded-full flex items-center justify-center mx-auto">
                  <Check className="w-8 h-8" />
                </div>
                
                <div className="space-y-2">
                  <h4 className="font-display text-2xl font-bold text-white">Consulta Solicitada com Sucesso!</h4>
                  <p className="text-sm text-brand-on-surface-variant max-w-lg mx-auto leading-relaxed">
                    Obrigado, <strong className="text-white">{recentBooking?.name}</strong>. Recebemos o seu pedido de agendamento artístico. Iremos analisar o seu conceito e responder no prazo de 24 horas para o email <strong className="text-white">{recentBooking?.email}</strong>.
                  </p>
                </div>

                {recentBooking?.aiConcept && (
                  <div className="glass-panel p-6 rounded-xl text-left max-w-xl mx-auto space-y-3">
                    <span className="font-mono text-[10px] text-brand-primary uppercase block">// Conceito IA Vinculado:</span>
                    <h5 className="font-display text-lg font-bold text-white">{recentBooking.aiConcept.conceptName}</h5>
                    <p className="text-xs text-brand-on-surface-variant italic">"{recentBooking.aiConcept.poeticDescription.slice(0, 180)}..."</p>
                  </div>
                )}

                <div className="pt-4 flex justify-center gap-4">
                  <button
                    onClick={() => {
                      setBookingSuccess(false);
                      setRecentBooking(null);
                    }}
                    className="px-6 py-2 bg-white/5 border border-white/10 hover:bg-white/10 text-white rounded-full text-xs font-mono uppercase tracking-wider"
                  >
                    Novo Agendamento
                  </button>
                  <button
                    onClick={() => setIsBookingModalOpen(false)}
                    className="px-6 py-2 bg-brand-primary text-brand-on-primary font-bold rounded-full text-xs uppercase tracking-widest shadow-lg shadow-brand-primary/20"
                  >
                    Voltar ao Estúdio
                  </button>
                </div>
              </div>
            ) : (
              /* The Main Booking & Generation form */
              <form onSubmit={handleBookingSubmit} className="space-y-8">
                
                {/* 1. Client Credentials Grid */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                  <div className="space-y-2">
                    <label className="text-xs font-mono text-brand-secondary uppercase tracking-widest block">Nome Completo *</label>
                    <input 
                      type="text" 
                      required
                      placeholder="Ex: Alexandre Santos"
                      value={formData.name}
                      onChange={(e) => setFormData({...formData, name: e.target.value})}
                      className="w-full bg-white/5 border border-white/10 focus:border-brand-primary rounded-xl px-4 py-3.5 text-white placeholder-white/30 text-sm outline-none transition-colors"
                    />
                  </div>

                  <div className="space-y-2">
                    <label className="text-xs font-mono text-brand-secondary uppercase tracking-widest block">Endereço de Email *</label>
                    <input 
                      type="email" 
                      required
                      placeholder="Ex: alexandre@gmail.com"
                      value={formData.email}
                      onChange={(e) => setFormData({...formData, email: e.target.value})}
                      className="w-full bg-white/5 border border-white/10 focus:border-brand-primary rounded-xl px-4 py-3.5 text-white placeholder-white/30 text-sm outline-none transition-colors"
                    />
                  </div>
                </div>

                {/* 2. Style, Placement, and Artist choices */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
                  <div className="space-y-2">
                    <label className="text-xs font-mono text-brand-on-surface-variant uppercase tracking-wider block">Estilo Pretendido</label>
                    <select 
                      value={formData.style}
                      onChange={(e) => setFormData({...formData, style: e.target.value})}
                      className="w-full bg-brand-surface-low border border-white/10 rounded-xl px-4 py-3 text-white text-sm outline-none focus:border-brand-primary"
                    >
                      <option value="Neo-Tribal Digital">Neo-Tribal Digital</option>
                      <option value="Minimalismo Abstrato">Minimalismo Abstrato</option>
                      <option value="Geometria Sagrada">Geometria Sagrada</option>
                      <option value="Cyberpunk">Cyberpunk</option>
                      <option value="Liquid Chrome">Liquid Chrome</option>
                      <option value="Outro Estilo">Outro Estilo Personalizado</option>
                    </select>
                  </div>

                  <div className="space-y-2">
                    <label className="text-xs font-mono text-brand-on-surface-variant uppercase tracking-wider block">Zona do Corpo</label>
                    <select 
                      value={formData.placement}
                      onChange={(e) => setFormData({...formData, placement: e.target.value})}
                      className="w-full bg-brand-surface-low border border-white/10 rounded-xl px-4 py-3 text-white text-sm outline-none focus:border-brand-primary"
                    >
                      <option value="Antebraço">Antebraço</option>
                      <option value="Costas">Costas Inteiras</option>
                      <option value="Mão / Pulso">Mão / Pulso</option>
                      <option value="Ombro / Articulação">Ombro / Articulação</option>
                      <option value="Perna / Coxa">Perna / Coxa</option>
                      <option value="Peito / Costelas">Peito / Costelas</option>
                    </select>
                  </div>

                  <div className="space-y-2">
                    <label className="text-xs font-mono text-brand-on-surface-variant uppercase tracking-wider block">Tatuador de Preferência</label>
                    <select 
                      value={formData.artist}
                      onChange={(e) => setFormData({...formData, artist: e.target.value})}
                      className="w-full bg-brand-surface-low border border-white/10 rounded-xl px-4 py-3 text-white text-sm outline-none focus:border-brand-primary"
                    >
                      <option value="kai-aether">Kai Aether (Estilo Cyber / Chrome)</option>
                      <option value="nix-chronos">Nix Chronos (Mestre de Geometria)</option>
                      <option value="qualquer">Qualquer Artista Disponível</option>
                    </select>
                  </div>
                </div>

                {/* 3. AI DESIGN CREATOR PORTAL SWITCH */}
                <div className="p-1 px-1.5 rounded-2xl bg-white/5 border border-white/5">
                  <button
                    type="button"
                    onClick={() => setFormData({...formData, useAiCreator: !formData.useAiCreator})}
                    className={`w-full flex items-center justify-between p-4 rounded-xl text-left transition-all ${
                      formData.useAiCreator 
                        ? "bg-brand-primary/10 border border-brand-primary/30" 
                        : "hover:bg-white/5"
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <div className={`p-2 rounded-lg ${formData.useAiCreator ? "bg-brand-primary text-brand-on-primary" : "bg-white/5 text-brand-primary"}`}>
                        <Sparkles className="w-5 h-5" />
                      </div>
                      <div>
                        <h4 className="font-display font-bold text-white text-sm md:text-base flex items-center gap-2">
                          Ativar Consultor Generativo IA (Gemini)
                        </h4>
                        <p className="text-xs text-brand-on-surface-variant font-light">
                          Co-crie um conceito poético, visualizações técnicas e prompt de arte dinamicamente.
                        </p>
                      </div>
                    </div>
                    <div className={`w-10 h-6 rounded-full p-1 transition-colors duration-300 ${formData.useAiCreator ? "bg-brand-primary" : "bg-white/15"}`}>
                      <div className={`w-4 h-4 rounded-full bg-white transition-transform duration-300 ${formData.useAiCreator ? "translate-x-4" : "translate-x-0"}`} />
                    </div>
                  </button>

                  {formData.useAiCreator && (
                    <div className="p-6 border-t border-white/5 space-y-6 animate-in fade-in slide-in-from-top-2 duration-300">
                      
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                        <div className="space-y-2">
                          <label className="text-xs font-mono text-brand-secondary uppercase tracking-wider block">Palavras-chave (Keywords em inglês ou português)</label>
                          <input 
                            type="text" 
                            placeholder="Ex: liquid metal, sacred geometry, stars, void, flow"
                            value={formData.aiKeywords}
                            onChange={(e) => setFormData({...formData, aiKeywords: e.target.value})}
                            className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-white placeholder-white/20 text-xs outline-none focus:border-brand-primary"
                          />
                        </div>

                        <div className="space-y-2">
                          <label className="text-xs font-mono text-brand-secondary uppercase tracking-wider block">Tamanho da Tatuagem</label>
                          <select 
                            value={formData.aiSize}
                            onChange={(e) => setFormData({...formData, aiSize: e.target.value})}
                            className="w-full bg-brand-surface-low border border-white/10 rounded-xl px-4 py-3 text-white text-xs outline-none focus:border-brand-primary"
                          >
                            <option value="Pequeno (Até 8cm)">Pequeno (Até 8cm)</option>
                            <option value="Médio (8cm - 15cm)">Médio (8cm - 15cm)</option>
                            <option value="Grande (15cm - 25cm)">Grande (15cm - 25cm)</option>
                            <option value="Fechamento Completo (Membro Inteiro)">Fechamento Completo (Membro Inteiro)</option>
                          </select>
                        </div>
                      </div>

                      <div className="space-y-2">
                        <label className="text-xs font-mono text-brand-secondary uppercase tracking-wider block">Descrição de Ideias / Referências Emocionais</label>
                        <textarea 
                          rows={3}
                          placeholder="Ex: Quero algo que simbolize a passagem do tempo mesclando o futurismo com a delicadeza de uma flor..."
                          value={formData.aiDescription}
                          onChange={(e) => setFormData({...formData, aiDescription: e.target.value})}
                          className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-white placeholder-white/20 text-xs outline-none focus:border-brand-primary resize-none"
                        />
                      </div>

                      <div className="pt-2">
                        <button
                          type="button"
                          disabled={isGenerating}
                          onClick={generateAIDesign}
                          className="w-full md:w-auto px-8 py-3.5 bg-gradient-to-r from-brand-primary to-brand-secondary text-brand-on-primary font-bold rounded-full text-xs uppercase tracking-widest shadow-lg shadow-brand-primary/15 hover:scale-103 active:scale-97 disabled:opacity-50 transition-all flex items-center justify-center gap-2"
                        >
                          {isGenerating ? (
                            <>
                              <span className="w-4 h-4 border-2 border-brand-on-primary border-t-transparent rounded-full animate-spin" />
                              <span>Co-Criando Design de Luxo...</span>
                            </>
                          ) : (
                            <>
                              <Sparkles className="w-4 h-4" />
                              <span>Gerar Conceito Exclusivo IA (Gemini)</span>
                            </>
                          )}
                        </button>
                      </div>

                      {/* Display Gemini AI Error if any */}
                      {aiError && (
                        <div className="p-4 bg-red-500/10 border border-red-500/20 rounded-xl flex gap-3 text-red-300 text-xs">
                          <AlertTriangle className="w-4 h-4 flex-shrink-0 text-red-400" />
                          <p>{aiError}</p>
                        </div>
                      )}

                      {/* Display Generated AI Concept details card */}
                      {coCreatedConcept && (
                        <div className="p-6 bg-white/5 border border-brand-primary/30 rounded-2xl space-y-5 animate-in fade-in zoom-in-98 duration-500">
                          <div className="flex items-center justify-between border-b border-white/10 pb-3">
                            <div className="flex items-center gap-2">
                              <span className="w-2.5 h-2.5 rounded-full bg-brand-primary animate-pulse" />
                              <span className="font-mono text-xs text-brand-primary uppercase tracking-widest">Conceito de Luxo Co-Criado</span>
                            </div>
                            <span className="font-mono text-[9px] text-white/40 uppercase">[ Gemini Flash Engine ]</span>
                          </div>

                          <div className="space-y-4">
                            <div>
                              <span className="text-[10px] font-mono text-brand-secondary uppercase block mb-1">Nome do Conceito</span>
                              <h5 className="font-display text-xl font-bold text-white tracking-tight">{coCreatedConcept.conceptName}</h5>
                            </div>

                            <div>
                              <span className="text-[10px] font-mono text-brand-secondary uppercase block mb-1">Descrição Poética</span>
                              <p className="text-xs text-brand-on-surface-variant font-light leading-relaxed">{coCreatedConcept.poeticDescription}</p>
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                              <div className="space-y-2">
                                <span className="text-[10px] font-mono text-brand-secondary uppercase block">Elementos Visuais</span>
                                <ul className="space-y-1">
                                  {coCreatedConcept.visualElements.map((el, idx) => (
                                    <li key={idx} className="text-xs text-brand-on-surface-variant flex items-center gap-1.5 font-light">
                                      <span className="w-1.5 h-1.5 rounded-full bg-brand-primary" /> {el}
                                    </li>
                                  ))}
                                </ul>
                              </div>

                              <div className="space-y-2">
                                <span className="text-[10px] font-mono text-brand-secondary uppercase block">Pain &amp; Sessions Info</span>
                                <div className="space-y-1 font-sans text-xs">
                                  <p className="text-brand-on-surface-variant font-light">Est. Dor: <strong className="text-white font-medium">{coCreatedConcept.painLevelEstimation}</strong></p>
                                  <p className="text-brand-on-surface-variant font-light">Sessões: <strong className="text-white font-medium">{coCreatedConcept.estimatedSessions}</strong></p>
                                </div>
                              </div>
                            </div>

                            <div className="p-3 bg-black/40 rounded-xl border border-white/5">
                              <span className="text-[9px] font-mono text-brand-primary uppercase block mb-1">[ Prompt Técnico Para o Artista - Midjourney/Stable Diffusion ]</span>
                              <p className="text-[11px] font-mono text-brand-on-surface-variant italic leading-relaxed">{coCreatedConcept.artistPrompt}</p>
                            </div>

                            <div>
                              <span className="text-[10px] font-mono text-brand-secondary uppercase block mb-1">Notas Técnicas de Cicatrização</span>
                              <p className="text-xs text-brand-on-surface-variant font-light leading-relaxed">{coCreatedConcept.technicalNotes}</p>
                            </div>
                          </div>
                        </div>
                      )}

                    </div>
                  )}
                </div>

                {/* 4. Custom Messages / Notes */}
                <div className="space-y-2">
                  <label className="text-xs font-mono text-brand-on-surface-variant uppercase tracking-wider block">Notas Adicionais / Mensagem para o Tatuador</label>
                  <textarea 
                    rows={4}
                    placeholder="Quero agendar para finais de semana... Alguma restrição dermatológica de segurança?"
                    value={formData.message}
                    onChange={(e) => setFormData({...formData, message: e.target.value})}
                    className="w-full bg-white/5 border border-white/10 focus:border-brand-primary rounded-xl px-4 py-3 text-white placeholder-white/20 text-sm outline-none resize-none transition-colors"
                  />
                </div>

                {/* 5. Submit Panel */}
                <div className="flex flex-col md:flex-row items-center justify-between gap-4 pt-6 border-t border-white/5">
                  <div className="flex items-center gap-2 text-brand-on-surface-variant text-xs">
                    <Lock className="w-3.5 h-3.5 text-brand-secondary" />
                    <span>Conexão Segura e Criptografada</span>
                  </div>

                  <button 
                    type="submit"
                    disabled={isBookingSubmitting}
                    className="w-full md:w-auto px-10 py-4 bg-brand-primary text-brand-on-primary font-bold rounded-full uppercase text-xs tracking-widest shadow-xl shadow-brand-primary/20 hover:scale-105 active:scale-95 disabled:opacity-50 transition-all flex items-center justify-center gap-2"
                  >
                    {isBookingSubmitting ? (
                      <>
                        <span className="w-4 h-4 border-2 border-brand-on-primary border-t-transparent rounded-full animate-spin" />
                        <span>Submetendo Consulta...</span>
                      </>
                    ) : (
                      <>
                        <span>Confirmar e Agendar Consulta</span>
                        <ChevronRight className="w-4 h-4" />
                      </>
                    )}
                  </button>
                </div>

              </form>
            )}

          </div>
        </div>
      )}

    </div>
  );
}
