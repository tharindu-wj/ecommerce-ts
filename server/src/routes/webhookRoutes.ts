import { Router, Request, Response } from 'express';
import Stripe from 'stripe';
import { Order, Product } from '../models';

const router = Router();

// Initialize Stripe - will be null if no valid key provided
const stripeKey = process.env.STRIPE_SECRET_KEY;
const stripe = stripeKey && !stripeKey.includes('YOUR_KEY')
    ? new Stripe(stripeKey, { apiVersion: '2025-12-15.clover' })
    : null;

const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET || '';

/**
 * POST /api/webhook
 * 
 * Stripe Webhook Handler
 */
router.post(
    '/webhook',
    async (req: Request, res: Response) => {
        if (!stripe) {
            console.warn('Webhook received but Stripe is not configured');
            return res.status(503).send('Stripe not configured');
        }

        const sig = req.headers['stripe-signature'];

        if (!sig) {
            console.error('Missing stripe-signature header');
            return res.status(400).send('Missing signature');
        }

        let event: Stripe.Event;

        try {
            event = stripe.webhooks.constructEvent(req.body, sig, webhookSecret);
        } catch (err) {
            console.error('Webhook signature verification failed:', err);
            return res.status(400).send(`Webhook Error: ${err}`);
        }

        switch (event.type) {
            case 'checkout.session.completed': {
                const session = event.data.object as Stripe.Checkout.Session;
                await handleCheckoutCompleted(session);
                break;
            }

            case 'payment_intent.payment_failed': {
                const paymentIntent = event.data.object as Stripe.PaymentIntent;
                console.log(`Payment failed for ${paymentIntent.id}`);
                break;
            }

            default:
                console.log(`Unhandled event type: ${event.type}`);
        }

        res.json({ received: true });
    }
);

/**
 * Handle successful checkout
 */
async function handleCheckoutCompleted(session: Stripe.Checkout.Session) {
    console.log('Processing checkout.session.completed:', session.id);

    try {
        const metadata = session.metadata || {};
        const itemCount = parseInt(metadata.itemCount || '0');

        if (itemCount === 0) {
            console.error('No items in session metadata');
            return;
        }

        const orderItems = [];
        let subtotalCents = 0;

        for (let i = 0; i < itemCount; i++) {
            const productId = metadata[`item_${i}_productId`];
            const quantity = parseInt(metadata[`item_${i}_quantity`] || '0');
            const priceCents = parseInt(metadata[`item_${i}_priceCents`] || '0');

            orderItems.push({
                productId,
                productNameSnapshot: metadata[`item_${i}_name`],
                skuSnapshot: metadata[`item_${i}_sku`],
                priceCentsSnapshot: priceCents,
                quantity,
            });

            subtotalCents += priceCents * quantity;

            await Product.findByIdAndUpdate(productId, {
                $inc: { stockQuantity: -quantity },
            });
        }

        const shippingCents = session.shipping_cost?.amount_total || 0;
        const taxCents = Math.round(subtotalCents * 0.10);
        const totalCents = session.amount_total || subtotalCents + shippingCents + taxCents;

        const orderNumber = `ORD-${Date.now()}-${Math.random().toString(36).substring(2, 7).toUpperCase()}`;

        const order = await Order.create({
            orderNumber,
            customerEmail: session.customer_email || session.customer_details?.email || '',
            customerName: session.customer_details?.name || 'Guest',
            shippingAddress: session.collected_information?.shipping_details?.address || (session as any).shipping_details?.address || {},
            subtotalCents,
            shippingCents,
            taxCents,
            totalCents,
            currency: 'AUD',
            paymentStatus: 'PAID',
            status: 'PAID',
            stripeSessionId: session.id,
            items: orderItems,
        });

        console.log(`Order created: ${order.orderNumber}`);

    } catch (error) {
        console.error('Error processing checkout:', error);
    }
}

export default router;
