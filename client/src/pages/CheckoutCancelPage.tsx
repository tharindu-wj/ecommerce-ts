import { Link } from 'react-router-dom';
import { XCircle, ShoppingCart } from 'lucide-react';

/**
 * Checkout Cancel Page
 * 
 * Displayed when user cancels the Stripe checkout.
 * Their cart is still saved so they can try again.
 */
export const CheckoutCancelPage = () => {
    return (
        <div className="min-h-[60vh] flex items-center justify-center p-4">
            <div className="max-w-md w-full text-center space-y-6">
                {/* Cancel Icon */}
                <div className="flex justify-center">
                    <div className="w-20 h-20 bg-orange-100 rounded-full flex items-center justify-center">
                        <XCircle className="w-10 h-10 text-orange-600" />
                    </div>
                </div>

                {/* Heading */}
                <div>
                    <h1 className="text-2xl font-bold text-slate-900 mb-2">
                        Checkout Cancelled
                    </h1>
                    <p className="text-slate-600">
                        No worries! Your cart is still saved and you can complete your
                        purchase whenever you're ready.
                    </p>
                </div>

                {/* Info Box */}
                <div className="bg-slate-50 rounded-xl p-4 text-sm text-slate-600">
                    <p>
                        If you experienced any issues during checkout, please contact our
                        support team and we'll be happy to help.
                    </p>
                </div>

                {/* Actions */}
                <div className="flex flex-col sm:flex-row gap-3 justify-center">
                    <Link
                        to="/products"
                        className="px-6 py-3 border border-slate-200 text-slate-700 font-medium rounded-xl hover:bg-slate-50 transition-colors"
                    >
                        Continue Shopping
                    </Link>
                    <Link
                        to="/"
                        className="flex items-center justify-center gap-2 px-6 py-3 bg-accent text-white font-medium rounded-xl hover:bg-accent/90 transition-colors"
                    >
                        <ShoppingCart size={18} />
                        Return to Cart
                    </Link>
                </div>
            </div>
        </div>
    );
};
