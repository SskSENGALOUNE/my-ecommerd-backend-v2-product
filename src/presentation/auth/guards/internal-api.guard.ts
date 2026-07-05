import { CanActivate, ExecutionContext, Injectable } from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
import { Request } from "express";
import { UnauthorizedDomainException } from "../../../domain/exceptions";
import type { AppConfig } from "../../../config/app.config";

/**
 * Authorizes internal service-to-service calls by matching the
 * `x-internal-api-key` header against the shared `INTERNAL_API_KEY`. Used for
 * endpoints other services (e.g. order-service at checkout) call directly —
 * never exposed to end users.
 */
@Injectable()
export class InternalApiGuard implements CanActivate {
  private readonly expectedKey: string;

  constructor(config: ConfigService) {
    this.expectedKey = config.get<AppConfig>("app")!.internalApiKey;
  }

  canActivate(context: ExecutionContext): boolean {
    const request = context.switchToHttp().getRequest<Request>();
    const provided = request.headers["x-internal-api-key"];
    if (
      !this.expectedKey ||
      typeof provided !== "string" ||
      provided !== this.expectedKey
    ) {
      throw new UnauthorizedDomainException("Invalid internal API key");
    }
    return true;
  }
}
