import { PERMISSIONS_KEY } from '@app/decorators/permissions.decorator';
import {
  CanActivate,
  ExecutionContext,
  ForbiddenException,
  Injectable,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';

@Injectable()
export class AclGuard implements CanActivate {
  constructor(private reflector: Reflector) {}

  canActivate(context: ExecutionContext): boolean {
    const requiredPermissions = this.reflector.getAllAndOverride<string[]>(
      PERMISSIONS_KEY,
      [context.getHandler(), context.getClass()],
    );
    if (!requiredPermissions) return true;

    const request = context.switchToHttp().getRequest();
    const user = request.user;
    if (!user || !user.role) throw new ForbiddenException('Access denied');

    const rolePermissions = this.getPermissionsForRole(user.role);
    const hasPermission = requiredPermissions.every((p) =>
      rolePermissions.includes(p),
    );
    if (!hasPermission) throw new ForbiddenException('Permission denied');

    return true;
  }

  getPermissionsForRole(role: string): string[] {
    switch (role) {
      case 'admin':
        return ['*'];
      case 'operator':
        return ['read:player', 'write:player', 'read:game', 'write:game'];
      default:
        return [];
    }
  }
}
