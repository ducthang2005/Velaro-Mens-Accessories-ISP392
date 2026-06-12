export default function HeroSection() {
    return (
        <section className="relative h-screen flex items-center bg-primary text-on-primary overflow-hidden">

            <div className="absolute inset-0 bg-gradient-to-b from-black/30 to-black/80" />

            <div className="relative max-w-7xl mx-auto px-6 md:px-16">

                <p className="uppercase tracking-[0.5em] text-xs opacity-70 mb-4">
                    The Collector's Atelier
                </p>

                <h1 className="text-7xl font-display tracking-[0.3em] uppercase mb-6">
                    VELARO
                </h1>

                <p className="max-w-lg text-lg opacity-80 mb-10">
                    Luxury men's accessories crafted for timeless elegance.
                </p>

                <button className="bg-secondary text-black px-10 py-4 tracking-widest uppercase hover:scale-105 transition">
                    Discover Now
                </button>

            </div>

        </section>
    );
}