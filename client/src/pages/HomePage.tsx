
import { Link } from 'react-router-dom';

export const HomePage = () => {
    return (
        <div className="space-y-12">
            {/* Hero Section */}
            <section className="relative h-[600px] flex items-center justify-center bg-slate-100 rounded-2xl overflow-hidden">
                {/* Placeholder for Hero Image */}
                <div className="absolute inset-0 bg-gradient-to-r from-slate-900/50 to-transparent z-10"></div>
                <img
                    src="https://images.unsplash.com/photo-1483985988355-763728e1935b?auto=format&fit=crop&q=80&w=2070"
                    alt="Hero"
                    className="absolute inset-0 w-full h-full object-cover"
                />

                <div className="relative z-20 text-center text-white space-y-6 max-w-2xl px-4">
                    <h1 className="text-5xl md:text-6xl font-bold tracking-tight">
                        Effortless Style.
                    </h1>
                    <p className="text-lg md:text-xl text-slate-200">
                        Premium essentials designed for the modern individual.
                    </p>
                    <div className="flex justify-center gap-4">
                        <Link
                            to="/products"
                            className="bg-white text-slate-900 px-8 py-3 rounded-full font-semibold hover:bg-slate-100 transition-colors"
                        >
                            Shop Collection
                        </Link>
                    </div>
                </div>
            </section>

            {/* Featured Categories Placeholder */}
            <section>
                <span className="text-accent text-sm font-bold uppercase tracking-wider mb-2 block">Categories</span>
                <h2 className="text-3xl font-bold mb-8">Shop by Category</h2>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    {['Tops', 'Bottoms', 'Accessories'].map((cat) => (
                        <Link
                            key={cat}
                            to={`/products?category=${cat.toLowerCase()}`}
                            className="group relative h-80 rounded-2xl overflow-hidden bg-slate-200"
                        >
                            <div className="absolute inset-0 bg-black/20 group-hover:bg-black/30 transition-colors z-10" />
                            <div className="absolute bottom-6 left-6 z-20">
                                <h3 className="text-white text-2xl font-bold">{cat}</h3>
                            </div>
                        </Link>
                    ))}
                </div>
            </section>
        </div>
    );
};
