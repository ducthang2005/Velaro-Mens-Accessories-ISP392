//components/product/ProductControls.jsx
// components/product/ProductControls.jsx

export default function ProductControls({
    search,
    setSearch,
}) {
    return (
        <div className="border-b border-outline/10 py-20 text-center bg-surface">
            <p className="text-secondary uppercase tracking-[0.4em] text-xs mb-4">
                Collection
            </p>

            <h1 className="text-5xl font-display uppercase tracking-widest mb-10">
                All Products
            </h1>

            <input
                type="text"
                placeholder="Search products..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="bg-transparent border-b border-on-surface/30 px-4 pb-2 text-sm focus:outline-none focus:border-secondary transition w-64 placeholder:text-on-surface/30"
            />
        </div>
    );
}