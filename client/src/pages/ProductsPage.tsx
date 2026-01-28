import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { api } from '../lib/api';
import { ProductCard } from '../components/ui/ProductCard';
import { Filter } from 'lucide-react';

interface Product {
    id: string;
    name: string;
    priceCents: number;
    stockQuantity: number;
    images: string[];
    category: { name: string };
}

interface Category {
    id: string;
    name: string;
    slug: string;
}

export const ProductsPage = () => {
    const [searchParams, setSearchParams] = useSearchParams();
    const [products, setProducts] = useState<Product[]>([]);
    const [categories, setCategories] = useState<Category[]>([]);
    const [loading, setLoading] = useState(true);
    const [showFilters, setShowFilters] = useState(false);

    const categoryParam = searchParams.get('category') || '';
    const sortParam = searchParams.get('sort') || '';
    const searchParam = searchParams.get('search') || '';

    useEffect(() => {
        const fetchCategories = async () => {
            try {
                const res = await api.get('/categories');
                setCategories(res.data);
            } catch (err) {
                console.error('Failed to fetch categories', err);
            }
        };
        fetchCategories();
    }, []);

    useEffect(() => {
        const fetchProducts = async () => {
            setLoading(true);
            try {
                const params: any = {};
                if (categoryParam) params.category = categoryParam;
                if (sortParam) params.sort = sortParam;
                if (searchParam) params.search = searchParam;

                const res = await api.get('/products', { params });
                setProducts(res.data.data);
            } catch (err) {
                console.error(err);
            } finally {
                setLoading(false);
            }
        };
        fetchProducts();
    }, [categoryParam, sortParam, searchParam]);

    const updateFilter = (key: string, value: string) => {
        const newParams = new URLSearchParams(searchParams);
        if (value) {
            newParams.set(key, value);
        } else {
            newParams.delete(key);
        }
        setSearchParams(newParams);
    };

    return (
        <div className="container mx-auto px-4">
            <div className="flex items-baseline justify-between border-b border-slate-200 pb-6 pt-12">
                <h1 className="text-3xl font-bold tracking-tight text-slate-900">All Products</h1>

                <div className="flex items-center">
                    <select
                        value={sortParam}
                        onChange={(e) => updateFilter('sort', e.target.value)}
                        className="border-none text-sm font-medium text-slate-700 hover:text-slate-900 focus:ring-0 cursor-pointer"
                    >
                        <option value="">Sort by: Newest</option>
                        <option value="price_asc">Price: Low to High</option>
                        <option value="price_desc">Price: High to Low</option>
                    </select>
                    <button
                        className="ml-4 p-2 text-slate-400 hover:text-slate-500 lg:hidden"
                        onClick={() => setShowFilters(!showFilters)}
                    >
                        <Filter size={20} />
                    </button>
                </div>
            </div>

            <div className="pt-12 pb-24 lg:grid lg:grid-cols-4 lg:gap-x-8">
                {/* Filters (Desktop) */}
                <aside className="hidden lg:block space-y-6">
                    <div>
                        <h3 className="text-sm font-medium text-slate-900 mb-4">Categories</h3>
                        <ul className="space-y-3 pb-6 border-b border-slate-200">
                            <li>
                                <button
                                    onClick={() => updateFilter('category', '')}
                                    className={`text-sm ${!categoryParam ? 'font-medium text-primary' : 'text-slate-500 hover:text-slate-700'}`}
                                >
                                    All Categories
                                </button>
                            </li>
                            {categories.map((cat) => (
                                <li key={cat.id}>
                                    <button
                                        onClick={() => updateFilter('category', cat.slug)}
                                        className={`text-sm ${categoryParam === cat.slug ? 'font-medium text-primary' : 'text-slate-500 hover:text-slate-700'}`}
                                    >
                                        {cat.name}
                                    </button>
                                </li>
                            ))}
                        </ul>
                    </div>
                </aside>

                {/* Product Grid */}
                <div className="lg:col-span-3">
                    {loading ? (
                        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
                            {[...Array(6)].map((_, i) => (
                                <div key={i} className="animate-pulse">
                                    <div className="bg-slate-200 aspect-[3/4] rounded-2xl mb-4"></div>
                                    <div className="h-4 bg-slate-200 rounded w-3/4 mb-2"></div>
                                    <div className="h-4 bg-slate-200 rounded w-1/4"></div>
                                </div>
                            ))}
                        </div>
                    ) : products.length === 0 ? (
                        <div className="text-center py-12">
                            <p className="text-slate-500">No products found.</p>
                            <button
                                onClick={() => setSearchParams({})}
                                className="mt-4 text-primary font-medium hover:underline"
                            >
                                Clear Filters
                            </button>
                        </div>
                    ) : (
                        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
                            {products.map((product) => (
                                <ProductCard key={product.id} product={product} />
                            ))}
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};
