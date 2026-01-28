import { Router } from 'express';
import { getProducts, getProductBySlugOrId, getCategories } from '../controllers/productController';

const router = Router();

router.get('/products', getProducts);
router.get('/products/:id', getProductBySlugOrId);
router.get('/categories', getCategories);

export default router;
