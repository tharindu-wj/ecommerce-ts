import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { api } from '../lib/api';
import { Truck, RotateCcw, Check } from 'lucide-react';
import { useCartStore } from '../stores/cartStore';

interface Product {
    id: string;
    name: string;
    description: string;
    priceCents: number;
    stockQuantity: number;
    images: string[];
    sizes: string[];
    category: { name: string };
    sku: string;
}

export const ProductDetailPage = () => {
    const { id } = useParams();
    const [product, setProduct] = useState<Product | null>(null);
    const [loading, setLoading] = useState(true);
    const [selectedSize, setSelectedSize] = useState('');
    const [addedToCart, setAddedToCart] = useState(false);

    const addItem = useCartStore((state) => state.addItem);

    useEffect(() => {
        const fetchProduct = async () => {
            try {
                const res = await api.get(`/products/${id}`);
                setProduct(res.data);
            } catch (err) {
                console.error(err);
            } finally {
                setLoading(false);
            }
        };
        fetchProduct();
    }, [id]);

    const handleAddToCart = () => {
        if (!product || !selectedSize) return;

        addItem({
            productId: product.id,
            name: product.name,
            priceCents: product.priceCents,
            image: product.images[0] || '',
            size: selectedSize,
            maxStock: product.stockQuantity,
        });

        // Show feedback
        setAddedToCart(true);
        setTimeout(() => setAddedToCart(false), 2000);
    };

    if (loading) return <div className="p-12 text-center">Loading...</div>;
    if (!product) return <div className="p-12 text-center">Product not found.</div>;

    const availableSizes = product.sizes || ['XS', 'S', 'M', 'L', 'XL'];

    return (
        <div className="container mx-auto px-4 py-12">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-12">
                {/* Images */}
                <div className="space-y-4">
                    <div className="aspect-[3/4] rounded-2xl overflow-hidden bg-slate-100">
                        <img
                            src={product.images[0]}
                            alt={product.name}
                            className="h-full w-full object-cover"
                        />
                    </div>
                </div>

                {/* Details */}
                <div className="flex flex-col">
                    <h1 className="text-3xl font-bold text-slate-900 mb-2">{product.name}</h1>
                    <p className="text-2xl font-medium text-slate-900 mb-8">
                        ${(product.priceCents / 100).toFixed(2)}
                    </p>

                    <div className="space-y-6 mb-8">
                        <div>
                            <h3 className="text-sm font-medium text-slate-900 mb-3">Select Size</h3>
                            <div className="flex flex-wrap gap-2">
                                {availableSizes.map((size) => (
                                    <button
                                        key={size}
                                        onClick={() => setSelectedSize(size)}
                                        className={`w-12 h-12 rounded-lg border flex items-center justify-center text-sm font-medium transition-colors
                       ${selectedSize === size
                                                ? 'border-primary bg-primary text-white'
                                                : 'border-slate-200 text-slate-900 hover:border-slate-300'}`}
                                    >
                                        {size}
                                    </button>
                                ))}
                            </div>
                        </div>

                        <button
                            onClick={handleAddToCart}
                            className={`w-full py-4 rounded-xl font-bold transition-all disabled:opacity-50 flex items-center justify-center gap-2
                                ${addedToCart
                                    ? 'bg-accent text-white'
                                    : 'bg-primary text-white hover:bg-slate-800'}`}
                            disabled={!selectedSize || product.stockQuantity === 0}
                        >
                            {addedToCart ? (
                                <>
                                    <Check size={20} />
                                    Added to Cart
                                </>
                            ) : product.stockQuantity === 0 ? (
                                'Out of Stock'
                            ) : (
                                'Add to Cart'
                            )}
                        </button>

                        <div className="grid grid-cols-2 gap-4 text-sm text-slate-600">
                            <div className="flex items-center gap-2">
                                <Truck size={18} />
                                <span>Free Shipping over $100</span>
                            </div>
                            <div className="flex items-center gap-2">
                                <RotateCcw size={18} />
                                <span>30-Day Returns</span>
                            </div>
                        </div>
                    </div>

                    <div className="prose prose-slate max-w-none border-t border-slate-200 pt-8">
                        <h3 className="text-lg font-bold">Description</h3>
                        <p>{product.description}</p>
                    </div>
                </div>
            </div>
        </div>
    );
};
