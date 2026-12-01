import { Product, ProductVariant } from '@prisma/client';

// Public API shape of a variant (decoupled from the database model)
export class VariantResponseDto {
  id: string;
  productId: string;
  name: string;
  sku: string;
  /** Price in the smallest currency unit (paisa) */
  price: number;
  stock: number;

  static from(variant: ProductVariant): VariantResponseDto {
    return {
      id: variant.id,
      productId: variant.productId,
      name: variant.name,
      sku: variant.sku,
      price: variant.price,
      stock: variant.stock,
    };
  }
}

// GET /v1/products/variants/:variantId: a variant plus its product's name,
// so callers (e.g. Order Service) get everything in one request
export class VariantDetailResponseDto extends VariantResponseDto {
  productName: string;

  static fromWithProduct(
    variant: ProductVariant & { product: Pick<Product, 'name'> },
  ): VariantDetailResponseDto {
    return {
      ...VariantResponseDto.from(variant),
      productName: variant.product.name,
    };
  }
}

// Public API shape of a product with its variants
export class ProductResponseDto {
  id: string;
  name: string;
  description: string | null;
  variants: VariantResponseDto[];
  createdAt: Date;

  static from(
    product: Product & { variants: ProductVariant[] },
  ): ProductResponseDto {
    return {
      id: product.id,
      name: product.name,
      description: product.description,
      variants: product.variants.map((v) => VariantResponseDto.from(v)),
      createdAt: product.createdAt,
    };
  }
}
