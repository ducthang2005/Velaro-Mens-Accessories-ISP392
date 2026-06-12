import Navbar from "../components/layout/Navbar";

export default function MainLayout({ children }) {
    return (
        <div className="pt-20 bg-surface min-h-screen">
            <Navbar />
            {children}
        </div>
    );
}