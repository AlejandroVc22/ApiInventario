import { HttpClient } from '@angular/common/http';
import { Injectable, inject, signal } from '@angular/core';
import { firstValueFrom } from 'rxjs';
import { AuthService } from './auth.service';
import type { AccessUser, AuditLog, Horse, InventoryMovement, Product } from './models';

@Injectable({ providedIn: 'root' })
export class DataStoreService {
  private readonly http = inject(HttpClient);
  private readonly auth = inject(AuthService);

  readonly horses = signal<Horse[]>([]);
  readonly products = signal<Product[]>([]);
  readonly users = signal<AccessUser[]>([]);
  readonly stockLogs = signal<InventoryMovement[]>([]);
  readonly auditLogs = signal<AuditLog[]>([]);

  /** Carga inicial o refresco del catálogo y datos de panel. */
  readonly isLoading = signal(false);
  readonly loadError = signal<string | null>(null);

  private loadGeneration = 0;

  async loadAll(): Promise<void> {
    const gen = ++this.loadGeneration;
    this.isLoading.set(true);
    this.loadError.set(null);
    try {
      const role = this.auth.user()?.role;
      const [horses, products] = await Promise.all([
        firstValueFrom(this.http.get<Horse[]>('/api/v1/horses')),
        firstValueFrom(this.http.get<Product[]>('/api/v1/products')),
      ]);
      if (gen !== this.loadGeneration) {
        return;
      }
      this.horses.set(horses);
      this.products.set(products);

      if (role === 'ADMIN') {
        this.users.set(await firstValueFrom(this.http.get<AccessUser[]>('/api/v1/users')));
      } else {
        this.users.set([]);
      }

      if (role === 'ADMIN' || role === 'OPERADOR') {
        const [stock, audit] = await Promise.all([
          firstValueFrom(this.http.get<InventoryMovement[]>('/api/v1/products/stock-adjustments')),
          firstValueFrom(this.http.get<AuditLog[]>('/api/v1/audit-logs')),
        ]);
        if (gen !== this.loadGeneration) {
          return;
        }
        this.stockLogs.set(stock);
        this.auditLogs.set(audit);
      } else {
        this.stockLogs.set([]);
        this.auditLogs.set([]);
      }
    } catch {
      if (gen !== this.loadGeneration) {
        return;
      }
      this.loadError.set(
        'No se pudieron cargar los datos. Comprueba que la API esté en marcha y vuelve a intentarlo.',
      );
    } finally {
      if (gen === this.loadGeneration) {
        this.isLoading.set(false);
      }
    }
  }
}
