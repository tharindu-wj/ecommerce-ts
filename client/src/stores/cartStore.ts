import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export interface CartItem {
    productId: string;
    name: string;
    priceCents: number;
    image: string;
    size: string;
    quantity: number;
    maxStock: number;
}

interface CartState {
    items: CartItem[];
    isOpen: boolean;

    // Actions
    addItem: (item: Omit<CartItem, 'quantity'> & { quantity?: number }) => void;
    removeItem: (productId: string, size: string) => void;
    updateQuantity: (productId: string, size: string, quantity: number) => void;
    clearCart: () => void;
    toggleCart: () => void;
    openCart: () => void;
    closeCart: () => void;

    // Computed
    getTotalItems: () => number;
    getTotalCents: () => number;
}

export const useCartStore = create<CartState>()(
    persist(
        (set, get) => ({
            items: [],
            isOpen: false,

            addItem: (item) => {
                const { items } = get();
                const existingIndex = items.findIndex(
                    (i) => i.productId === item.productId && i.size === item.size
                );

                if (existingIndex >= 0) {
                    // Update quantity if item exists
                    const newItems = [...items];
                    const newQty = newItems[existingIndex].quantity + (item.quantity || 1);
                    newItems[existingIndex].quantity = Math.min(newQty, item.maxStock);
                    set({ items: newItems });
                } else {
                    // Add new item
                    set({
                        items: [...items, { ...item, quantity: item.quantity || 1 }],
                    });
                }

                // Open cart drawer when adding
                set({ isOpen: true });
            },

            removeItem: (productId, size) => {
                set({
                    items: get().items.filter(
                        (i) => !(i.productId === productId && i.size === size)
                    ),
                });
            },

            updateQuantity: (productId, size, quantity) => {
                if (quantity <= 0) {
                    get().removeItem(productId, size);
                    return;
                }

                const newItems = get().items.map((item) =>
                    item.productId === productId && item.size === size
                        ? { ...item, quantity: Math.min(quantity, item.maxStock) }
                        : item
                );
                set({ items: newItems });
            },

            clearCart: () => set({ items: [] }),

            toggleCart: () => set({ isOpen: !get().isOpen }),
            openCart: () => set({ isOpen: true }),
            closeCart: () => set({ isOpen: false }),

            getTotalItems: () => get().items.reduce((sum, item) => sum + item.quantity, 0),

            getTotalCents: () =>
                get().items.reduce((sum, item) => sum + item.priceCents * item.quantity, 0),
        }),
        {
            name: 'cart-storage',
            partialize: (state) => ({ items: state.items }), // Only persist items
        }
    )
);
