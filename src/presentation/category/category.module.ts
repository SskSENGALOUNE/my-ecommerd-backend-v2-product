import { Module } from "@nestjs/common";
import { CqrsModule } from "@nestjs/cqrs";
import { CategoryController } from "./category.controller";
import { ApplicationModule } from "../../application/application.module";
import { CategoryInfrastructureModule } from "../../infrastructure/category/category-infrastructure.module";
import { JwtAuthGuard } from "../auth/guards/jwt-auth.guard";
import { RolesGuard } from "../auth/guards/roles.guard";
import {
  CreateCategoryHandler,
  UpdateCategoryHandler,
  DeleteCategoryHandler,
} from "../../application/category/commands";
import {
  GetCategoryByIdHandler,
  GetAllCategoriesHandler,
} from "../../application/category/queries";

const CommandHandlers = [
  CreateCategoryHandler,
  UpdateCategoryHandler,
  DeleteCategoryHandler,
];

const QueryHandlers = [GetCategoryByIdHandler, GetAllCategoriesHandler];

@Module({
  imports: [CqrsModule, ApplicationModule, CategoryInfrastructureModule],
  controllers: [CategoryController],
  providers: [...CommandHandlers, ...QueryHandlers, JwtAuthGuard, RolesGuard],
})
export class CategoryModule {}
