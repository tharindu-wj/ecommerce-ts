import { Link } from 'react-router-dom';


interface Product {
    id: string;
    name: string;
    priceCents: number;
    images: string[];
    stockQuantity: number;
    category?: { name: string };
}

interface ProductCardProps {
    product: Product;
}

export const ProductCard: React.FC<ProductCardProps> = ({ product }) => {
    const isOutOfStock = product.stockQuantity <= 0;
    const isLowStock = product.stockQuantity > 0 && product.stockQuantity < 5;

    return (
        <Link to={`/products/${product.id}`} className="group block">
            <div className="relative aspect-[3/4] overflow-hidden rounded-2xl bg-slate-100 mb-4">
                {product.images[0] ? (
                    <img
                        src={product.images[0]}
                        alt={product.name}
                        className="h-full w-full object-cover object-center group-hover:scale-105 transition-transform duration-300"
                        loading="lazy"
                    />
                ) : (
                    <div className="h-full w-full flex items-center justify-center text-slate-400">No Image</div>
                )}

                {isOutOfStock && (
                    <div className="absolute top-2 right-2 bg-slate-900 text-white text-xs font-bold px-2 py-1 rounded">
                        Out of Stock
                    </div>
                )}
                {isLowStock && (
                    <div className="absolute top-2 right-2 bg-warning text-white text-xs font-bold px-2 py-1 rounded">
                        Low Stock
                    </div>
                )}
            </div>

            <div className="space-y-1">
                <h3 className="font-semibold text-slate-900 group-hover:text-primary transition-colors">
                    {product.name}
                </h3>
                <p className="text-sm text-slate-500">{product.category?.name}</p>
                <div className="flex items-center justify-between mt-2">
                    <p className="font-medium text-slate-900">
                        ${(product.priceCents / 100).toFixed(2)}
                    </p>
                    {/* Optional Quick Add button could go here */}
                </div>
            </div>
        </Link>
    );
};
