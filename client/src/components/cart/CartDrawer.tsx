import { useState } from 'react';
import { X, Plus, Minus, ShoppingBag, Loader2 } from 'lucide-react';
import { useCartStore, type CartItem } from '../../stores/cartStore';
import { api } from '../../lib/api';

export const CartDrawer = () => {
    const { items, isOpen, closeCart, removeItem, updateQuantity, getTotalCents } = useCartStore();
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);

    if (!isOpen) return null;

    const formatPrice = (cents: number) => {
        return new Intl.NumberFormat('en-AU', {
            style: 'currency',
            currency: 'AUD',
        }).format(cents / 100);
    };

    /**
     * Handle Checkout
     * 
     * This function:
     * 1. Sends cart items to our backend API
     * 2. Backend creates a Stripe Checkout Session
     * 3. We redirect the user to Stripe's hosted checkout page
     * 4. After payment, Stripe redirects back to success/cancel URL
     */
    const handleCheckout = async () => {
        setIsLoading(true);
        setError(null);

        try {
            // Send cart items to our backend
            const response = await api.post('/checkout', {
                items: items.map(item => ({
                    productId: item.productId,
                    name: item.name,
                    size: item.size,
                    quantity: item.quantity,
                })),
            });

            // Backend returns the Stripe Checkout URL
            const { url } = response.data;

            if (url) {
                // Redirect to Stripe's hosted checkout page
                window.location.href = url;
            } else {
                setError('Failed to create checkout session');
            }
        } catch (err: unknown) {
            console.error('Checkout error:', err);
            const message = err instanceof Error ? err.message : 'Checkout failed. Please try again.';
            setError(message);
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <>
            {/* Backdrop */}
            <div
                className="fixed inset-0 bg-black/50 z-40 transition-opacity"
                onClick={closeCart}
            />

            {/* Drawer */}
            <div className="fixed right-0 top-0 h-full w-full max-w-md bg-white z-50 shadow-2xl flex flex-col">
                {/* Header */}
                <div className="flex items-center justify-between p-4 border-b border-slate-200">
                    <h2 className="text-lg font-semibold text-primary flex items-center gap-2">
                        <ShoppingBag size={20} />
                        Your Cart
                    </h2>
                    <button
                        onClick={closeCart}
                        className="p-2 hover:bg-slate-100 rounded-full transition-colors"
                    >
                        <X size={20} />
                    </button>
                </div>

                {/* Cart Items */}
                <div className="flex-1 overflow-y-auto p-4">
                    {items.length === 0 ? (
                        <div className="flex flex-col items-center justify-center h-full text-slate-500">
                            <ShoppingBag size={48} className="mb-4 opacity-50" />
                            <p className="text-lg font-medium">Your cart is empty</p>
                            <p className="text-sm">Add some items to get started</p>
                            <button
                                onClick={closeCart}
                                className="mt-4 px-6 py-2 bg-primary text-white rounded-lg hover:bg-primary/90 transition-colors"
                            >
                                Continue Shopping
                            </button>
                        </div>
                    ) : (
                        <ul className="space-y-4">
                            {items.map((item) => (
                                <CartItemRow
                                    key={`${item.productId}-${item.size}`}
                                    item={item}
                                    onRemove={() => removeItem(item.productId, item.size)}
                                    onUpdateQty={(qty) => updateQuantity(item.productId, item.size, qty)}
                                    formatPrice={formatPrice}
                                />
                            ))}
                        </ul>
                    )}
                </div>

                {/* Footer */}
                {items.length > 0 && (
                    <div className="border-t border-slate-200 p-4 space-y-4">
                        <div className="flex items-center justify-between text-lg font-semibold">
                            <span>Subtotal</span>
                            <span>{formatPrice(getTotalCents())}</span>
                        </div>
                        <p className="text-sm text-slate-500">
                            Shipping and taxes calculated at checkout
                        </p>

                        {/* Error Message */}
                        {error && (
                            <p className="text-sm text-red-600 bg-red-50 p-2 rounded-lg">
                                {error}
                            </p>
                        )}

                        {/* Checkout Button */}
                        <button
                            onClick={handleCheckout}
                            disabled={isLoading}
                            className="flex items-center justify-center gap-2 w-full py-3 bg-accent text-white font-medium rounded-lg hover:bg-accent/90 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                        >
                            {isLoading ? (
                                <>
                                    <Loader2 size={20} className="animate-spin" />
                                    Processing...
                                </>
                            ) : (
                                'Proceed to Checkout'
                            )}
                        </button>
                    </div>
                )}
            </div>
        </>
    );
};

interface CartItemRowProps {
    item: CartItem;
    onRemove: () => void;
    onUpdateQty: (qty: number) => void;
    formatPrice: (cents: number) => string;
}

const CartItemRow = ({ item, onRemove, onUpdateQty, formatPrice }: CartItemRowProps) => {
    return (
        <li className="flex gap-4 p-3 bg-slate-50 rounded-xl">
            {/* Image */}
            <div className="w-20 h-20 bg-white rounded-lg overflow-hidden flex-shrink-0">
                <img
                    src={item.image}
                    alt={item.name}
                    className="w-full h-full object-cover"
                />
            </div>

            {/* Details */}
            <div className="flex-1 min-w-0">
                <h3 className="font-medium text-primary truncate">{item.name}</h3>
                <p className="text-sm text-slate-500">Size: {item.size}</p>
                <p className="text-sm font-medium text-accent mt-1">
                    {formatPrice(item.priceCents)}
                </p>
            </div>

            {/* Quantity Controls */}
            <div className="flex flex-col items-end gap-2">
                <button
                    onClick={onRemove}
                    className="p-1 text-slate-400 hover:text-red-500 transition-colors"
                >
                    <X size={16} />
                </button>

                <div className="flex items-center gap-1 bg-white rounded-lg border border-slate-200">
                    <button
                        onClick={() => onUpdateQty(item.quantity - 1)}
                        className="p-1.5 hover:bg-slate-100 rounded-l-lg transition-colors"
                        disabled={item.quantity <= 1}
                    >
                        <Minus size={14} />
                    </button>
                    <span className="w-8 text-center text-sm font-medium">
                        {item.quantity}
                    </span>
                    <button
                        onClick={() => onUpdateQty(item.quantity + 1)}
                        className="p-1.5 hover:bg-slate-100 rounded-r-lg transition-colors"
                        disabled={item.quantity >= item.maxStock}
                    >
                        <Plus size={14} />
                    </button>
                </div>
            </div>
        </li>
    );
};
