import {
  Injectable,
  NotFoundException,
  ServiceUnavailableException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';

// Only the fields Order Service needs from Product Service's API
// (tolerant reader: extra fields in the response are ignored)
export interface ProductVariant {
  id: string;
  productName: string;
  name: string;
  sku: string;
  price: number;
}

// HTTP client for Product Service's public REST API (v1)
@Injectable()
export class ProductClient {
  private readonly baseUrl: string;

  constructor(config: ConfigService) {
    this.baseUrl = config.getOrThrow<string>('PRODUCT_SERVICE_URL');
  }

  async getVariant(variantId: string): Promise<ProductVariant> {
    let response: Response;
    try {
      response = await fetch(
        `${this.baseUrl}/v1/products/variants/${variantId}`,
      );
    } catch {
      // Product Service is down or unreachable
      throw new ServiceUnavailableException('Product service is unavailable');
    }

    if (response.status === 404) {
      throw new NotFoundException(`Variant ${variantId} not found`);
    }
    if (!response.ok) {
      throw new ServiceUnavailableException('Product service error');
    }

    return (await response.json()) as ProductVariant;
  }
}
