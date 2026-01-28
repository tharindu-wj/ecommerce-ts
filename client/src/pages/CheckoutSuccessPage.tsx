import { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { CheckCircle, Package, Mail } from 'lucide-react';
import { useCartStore } from '../stores/cartStore';
import { api } from '../lib/api';

interface SessionData {
    customerEmail: string;
    amountTotal: number;
    paymentStatus: string;
}

/**
 * Checkout Success Page
 * 
 * Displayed after successful Stripe payment.
 * 
 * How it works:
 * 1. Stripe redirects here with ?session_id=... in URL
 * 2. We fetch session details from our backend
 * 3. Display confirmation to customer
 * 4. Clear the local cart
 */
export const CheckoutSuccessPage = () => {
    const [searchParams] = useSearchParams();
    const sessionId = searchParams.get('session_id');
    const [sessionData, setSessionData] = useState<SessionData | null>(null);
    const [loading, setLoading] = useState(true);
    const clearCart = useCartStore((state) => state.clearCart);

    useEffect(() => {
        // Clear the cart on successful checkout
        clearCart();

        // Fetch session details
        const fetchSession = async () => {
            if (!sessionId) {
                setLoading(false);
                return;
            }

            try {
                const response = await api.get(`/checkout/session/${sessionId}`);
                setSessionData(response.data);
            } catch (error) {
                console.error('Failed to fetch session:', error);
            } finally {
                setLoading(false);
            }
        };

        fetchSession();
    }, [sessionId, clearCart]);

    const formatPrice = (cents: number) => {
        return new Intl.NumberFormat('en-AU', {
            style: 'currency',
            currency: 'AUD',
        }).format(cents / 100);
    };

    if (loading) {
        return (
            <div className="min-h-[60vh] flex items-center justify-center">
                <div className="animate-pulse text-slate-400">Loading...</div>
            </div>
        );
    }

    return (
        <div className="min-h-[60vh] flex items-center justify-center p-4">
            <div className="max-w-md w-full text-center space-y-6">
                {/* Success Icon */}
                <div className="flex justify-center">
                    <div className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center">
                        <CheckCircle className="w-10 h-10 text-green-600" />
                    </div>
                </div>

                {/* Heading */}
                <div>
                    <h1 className="text-2xl font-bold text-slate-900 mb-2">
                        Thank you for your order!
                    </h1>
                    <p className="text-slate-600">
                        Your payment was successful and your order is being processed.
                    </p>
                </div>

                {/* Order Details */}
                {sessionData && (
                    <div className="bg-slate-50 rounded-xl p-6 space-y-4 text-left">
                        <div className="flex items-center gap-3">
                            <Mail className="w-5 h-5 text-slate-400" />
                            <div>
                                <p className="text-sm text-slate-500">Confirmation sent to</p>
                                <p className="font-medium">{sessionData.customerEmail}</p>
                            </div>
                        </div>

                        <div className="flex items-center gap-3">
                            <Package className="w-5 h-5 text-slate-400" />
                            <div>
                                <p className="text-sm text-slate-500">Order total</p>
                                <p className="font-medium">{formatPrice(sessionData.amountTotal)}</p>
                            </div>
                        </div>
                    </div>
                )}

                {/* What's Next */}
                <div className="bg-blue-50 rounded-xl p-4 text-sm text-blue-700">
                    <p className="font-medium mb-1">What happens next?</p>
                    <p>We'll send you shipping updates via email once your order ships.</p>
                </div>

                {/* Continue Shopping */}
                <Link
                    to="/products"
                    className="inline-block px-8 py-3 bg-primary text-white font-medium rounded-xl hover:bg-primary/90 transition-colors"
                >
                    Continue Shopping
                </Link>
            </div>
        </div>
    );
};
