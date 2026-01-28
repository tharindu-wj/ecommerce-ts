import { Router, Request, Response } from 'express';
import Stripe from 'stripe';
import { Product } from '../models';

const router = Router();

// Initialize Stripe - will be null if no valid key provided
const stripeKey = process.env.STRIPE_SECRET_KEY;
const stripe = stripeKey && !stripeKey.includes('YOUR_KEY')
    ? new Stripe(stripeKey, { apiVersion: '2025-12-15.clover' })
    : null;

if (!stripe) {
    console.warn('⚠️  Stripe not configured. Set STRIPE_SECRET_KEY in .env to enable checkout.');
}

interface CartItem {
    productId: string;
    name: string;
    size: string;
    quantity: number;
}

interface CheckoutRequest {
    items: CartItem[];
    customerEmail?: string;
}

/**
 * POST /api/checkout
 * 
 * Creates a Stripe Checkout Session.
 */
router.post('/checkout', async (req: Request, res: Response) => {
    try {
        if (!stripe) {
            return res.status(503).json({ message: 'Stripe is not configured. Please set STRIPE_SECRET_KEY in .env' });
        }

        const { items, customerEmail } = req.body as CheckoutRequest;

        if (!items || items.length === 0) {
            return res.status(400).json({ message: 'Cart is empty' });
        }

        // Fetch product details from database to get REAL prices
        const lineItems: Stripe.Checkout.SessionCreateParams.LineItem[] = [];
        const metadata: Record<string, string> = {};

        for (let i = 0; i < items.length; i++) {
            const item = items[i];
            const product = await Product.findById(item.productId);

            if (!product) {
                return res.status(400).json({ message: `Product not found: ${item.productId}` });
            }

            if (product.stockQuantity < item.quantity) {
                return res.status(400).json({
                    message: `Insufficient stock for ${product.name}. Available: ${product.stockQuantity}`
                });
            }

            lineItems.push({
                price_data: {
                    currency: 'aud',
                    product_data: {
                        name: product.name,
                        description: `Size: ${item.size}`,
                        images: product.images.length > 0 ? [product.images[0]] : undefined,
                    },
                    unit_amount: product.priceCents,
                },
                quantity: item.quantity,
            });

            metadata[`item_${i}_productId`] = item.productId;
            metadata[`item_${i}_size`] = item.size;
            metadata[`item_${i}_quantity`] = String(item.quantity);
            metadata[`item_${i}_name`] = product.name;
            metadata[`item_${i}_sku`] = product.sku;
            metadata[`item_${i}_priceCents`] = String(product.priceCents);
        }

        metadata['itemCount'] = String(items.length);

        const session = await stripe.checkout.sessions.create({
            mode: 'payment',
            payment_method_types: ['card'],
            line_items: lineItems,
            customer_email: customerEmail,
            metadata: metadata,
            shipping_options: [
                {
                    shipping_rate_data: {
                        type: 'fixed_amount',
                        fixed_amount: { amount: 1000, currency: 'aud' },
                        display_name: 'Standard Shipping',
                        delivery_estimate: {
                            minimum: { unit: 'business_day', value: 3 },
                            maximum: { unit: 'business_day', value: 7 },
                        },
                    },
                },
                {
                    shipping_rate_data: {
                        type: 'fixed_amount',
                        fixed_amount: { amount: 0, currency: 'aud' },
                        display_name: 'Free Shipping (Orders over $100)',
                        delivery_estimate: {
                            minimum: { unit: 'business_day', value: 5 },
                            maximum: { unit: 'business_day', value: 10 },
                        },
                    },
                },
            ],
            shipping_address_collection: {
                allowed_countries: ['AU'],
            },
            success_url: `${process.env.FRONTEND_URL || 'http://localhost:5173'}/checkout/success?session_id={CHECKOUT_SESSION_ID}`,
            cancel_url: `${process.env.FRONTEND_URL || 'http://localhost:5173'}/checkout/cancel`,
        });

        res.json({ url: session.url, sessionId: session.id });

    } catch (error) {
        console.error('Checkout error:', error);
        res.status(500).json({ message: 'Failed to create checkout session' });
    }
});

/**
 * GET /api/checkout/session/:sessionId
 */
router.get('/checkout/session/:sessionId', async (req: Request, res: Response) => {
    try {
        if (!stripe) {
            return res.status(503).json({ message: 'Stripe is not configured.' });
        }

        const { sessionId } = req.params;

        if (typeof sessionId !== 'string') {
            return res.status(400).json({ message: 'Invalid session ID' });
        }

        const session = await stripe.checkout.sessions.retrieve(sessionId, {
            expand: ['line_items', 'customer'],
        });

        res.json({
            customerEmail: session.customer_email,
            amountTotal: session.amount_total,
            paymentStatus: session.payment_status,
        });
    } catch (error) {
        console.error('Session retrieval error:', error);
        res.status(500).json({ message: 'Failed to retrieve session' });
    }
});

export default router;
