import Navbar from "../components/layout/Navbar";
import Footer from "../components/layout/Footer"; // Import footer mới

export default function MainLayout({ children }) {
    return (
        <div className="min-h-screen bg-neutral-900 text-white">
            <Navbar />
            <main className="pt-[80px]">
                {children}
            </main>
            <Footer />
        </div>
    );
}