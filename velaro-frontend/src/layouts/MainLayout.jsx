import Navbar from "../components/layout/Navbar";
import Footer from "../components/layout/Footer";

export default function MainLayout({ children }) {
    return (
        <div className="min-h-screen bg-primary text-textPrimary flex flex-col">
            <Navbar />
            <main className="pt-[72px] flex-grow min-h-[calc(100vh-72px)]">
                {children}
            </main>
            <Footer />
        </div>
    );
}
