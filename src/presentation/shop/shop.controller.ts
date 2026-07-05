import { Controller, Get, Param, Query } from "@nestjs/common";
import { ApiOperation, ApiParam, ApiResponse, ApiTags } from "@nestjs/swagger";
import { QueryBus } from "@nestjs/cqrs";
import { ShopProductQueryDto } from "./dto/shop-product-query.dto";
import {
  ShopProductDetailDto,
  ShopProductListItemDto,
} from "./dto/shop-product.dto";
import { ShopCategoryDto } from "./dto/shop-category.dto";
import { ShopBannerDto } from "./dto/shop-banner.dto";
import { PaginatedResponse } from "../common/dto/paginated-response.dto";
import type { PaginatedResult } from "../../domain/product/product.repository";
import type { Product } from "../../domain/product/product.entity";
import type { Category } from "../../domain/category/category.entity";
import type { Banner } from "../../domain/banner/banner.entity";
import {
  GetShopCategoriesQuery,
  GetShopProductDetailQuery,
  GetShopProductsQuery,
  ShopProductDetail,
} from "../../application/shop/queries";
import { GetActiveBannersQuery } from "../../application/banner/queries";

/**
 * Public storefront API — no authentication. Only exposes active products.
 */
@ApiTags("shop")
@Controller({ path: "shop", version: "1" })
export class ShopController {
  constructor(private readonly queryBus: QueryBus) {}

  @Get("categories")
  @ApiOperation({ summary: "List all categories (public)" })
  @ApiResponse({ status: 200, type: [ShopCategoryDto] })
  async categories(): Promise<ShopCategoryDto[]> {
    const categories = await this.queryBus.execute<
      GetShopCategoriesQuery,
      Category[]
    >(new GetShopCategoriesQuery());
    return categories.map(ShopCategoryDto.fromDomain);
  }

  @Get("banners")
  @ApiOperation({ summary: "List active banners (public)" })
  @ApiResponse({ status: 200, type: [ShopBannerDto] })
  async banners(): Promise<ShopBannerDto[]> {
    const banners = await this.queryBus.execute<
      GetActiveBannersQuery,
      Banner[]
    >(new GetActiveBannersQuery());
    return banners.map(ShopBannerDto.fromDomain);
  }

  @Get("products")
  @ApiOperation({ summary: "List active products (public, paginated)" })
  @ApiResponse({ status: 200, description: "Paginated active products." })
  async products(
    @Query() q: ShopProductQueryDto,
  ): Promise<PaginatedResponse<ShopProductListItemDto>> {
    const result = await this.queryBus.execute<
      GetShopProductsQuery,
      PaginatedResult<Product>
    >(
      new GetShopProductsQuery(
        q.page,
        q.limit,
        q.sortBy,
        q.sortOrder,
        q.categoryId,
        q.search,
      ),
    );
    return PaginatedResponse.build(
      result.items.map(ShopProductListItemDto.fromDomain),
      result.total,
      q.page,
      q.limit,
    );
  }

  @Get("products/:id")
  @ApiOperation({ summary: "Get an active product's detail (public)" })
  @ApiParam({ name: "id", description: "Product UUID", type: "string" })
  @ApiResponse({ status: 200, type: ShopProductDetailDto })
  @ApiResponse({ status: 404, description: "Product not found or inactive." })
  async productDetail(@Param("id") id: string): Promise<ShopProductDetailDto> {
    const detail = await this.queryBus.execute<
      GetShopProductDetailQuery,
      ShopProductDetail
    >(new GetShopProductDetailQuery(id));
    return ShopProductDetailDto.fromDetail(detail);
  }
}
