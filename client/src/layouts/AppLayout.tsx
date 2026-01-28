
import { Outlet, Link } from 'react-router-dom';
import { ShoppingCart, Search, Menu } from 'lucide-react';
import { useCartStore } from '../stores/cartStore';
import { CartDrawer } from '../components/cart/CartDrawer';

export const AppLayout = () => {
    const { getTotalItems, openCart } = useCartStore();
    const totalItems = getTotalItems();

    return (
        <div className="min-h-screen flex flex-col bg-slate-50 text-slate-900 font-sans">
            <header className="sticky top-0 z-50 bg-white/80 backdrop-blur-md border-b border-slate-200">
                <div className="container mx-auto px-4 h-16 flex items-center justify-between">
                    <div className="flex items-center gap-4">
                        <button className="md:hidden p-2 hover:bg-slate-100 rounded-lg text-slate-600">
                            <Menu size={24} />
                        </button>
                        <Link to="/" className="text-xl font-bold tracking-tight text-primary">
                            STORE<span className="text-accent">NAME</span>
                        </Link>
                    </div>

                    <nav className="hidden md:flex items-center gap-8 text-sm font-medium text-slate-600">
                        <Link to="/products" className="hover:text-primary transition-colors">Shop All</Link>
                        <Link to="/products?category=tops" className="hover:text-primary transition-colors">Tops</Link>
                        <Link to="/products?category=bottoms" className="hover:text-primary transition-colors">Bottoms</Link>
                    </nav>

                    <div className="flex items-center gap-2">
                        <button className="p-2 hover:bg-slate-100 rounded-full text-slate-600">
                            <Search size={20} />
                        </button>
                        <button
                            onClick={openCart}
                            className="p-2 hover:bg-slate-100 rounded-full text-slate-600 relative"
                        >
                            <ShoppingCart size={20} />
                            {totalItems > 0 && (
                                <span className="absolute -top-1 -right-1 bg-accent text-white text-[10px] font-bold h-5 w-5 rounded-full flex items-center justify-center">
                                    {totalItems > 99 ? '99+' : totalItems}
                                </span>
                            )}
                        </button>
                    </div>
                </div>
            </header>

            <main className="flex-1 container mx-auto px-4 py-8">
                <Outlet />
            </main>

            <footer className="bg-primary text-slate-400 py-12">
                <div className="container mx-auto px-4 grid md:grid-cols-4 gap-8">
                    <div>
                        <h3 className="text-white font-bold mb-4">About</h3>
                        <p className="text-sm">Minimalist clothing for the modern individual. Designed in Australia.</p>
                    </div>
                    <div>
                        <h3 className="text-white font-bold mb-4">Shop</h3>
                        <ul className="space-y-2 text-sm">
                            <li><Link to="/products" className="hover:text-white">All Products</Link></li>
                            <li><Link to="/products?category=new" className="hover:text-white">New Arrivals</Link></li>
                        </ul>
                    </div>
                    <div>
                        <h3 className="text-white font-bold mb-4">Support</h3>
                        <ul className="space-y-2 text-sm">
                            <li><Link to="/returns" className="hover:text-white">Returns</Link></li>
                            <li><Link to="/contact" className="hover:text-white">Contact Us</Link></li>
                        </ul>
                    </div>
                </div>
            </footer>

            {/* Cart Drawer */}
            <CartDrawer />
        </div>
    );
};
