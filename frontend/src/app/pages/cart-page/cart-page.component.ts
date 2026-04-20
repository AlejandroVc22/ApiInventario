import { DecimalPipe } from '@angular/common';
import { Component, OnInit, inject } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatDividerModule } from '@angular/material/divider';
import { MatIconModule } from '@angular/material/icon';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { MatTooltipModule } from '@angular/material/tooltip';
import { MatDialog } from '@angular/material/dialog';
import { RouterLink } from '@angular/router';
import { firstValueFrom } from 'rxjs';
import {
  ConfirmDialogComponent,
  type ConfirmDialogData,
} from '../../dialogs/confirm-dialog.component';
import { CartService } from '../../core/cart.service';
import { DataStoreService } from '../../core/data-store.service';
import type { CartItem } from '../../core/models';

@Component({
  selector: 'app-cart-page',
  standalone: true,
  imports: [
    RouterLink,
    MatCardModule,
    MatButtonModule,
    MatIconModule,
    MatDividerModule,
    MatSnackBarModule,
    MatTooltipModule,
    DecimalPipe,
  ],
  templateUrl: './cart-page.component.html',
  styleUrl: './cart-page.component.scss',
})
export class CartPageComponent implements OnInit {
  readonly cart = inject(CartService);
  private readonly data = inject(DataStoreService);
  private readonly snack = inject(MatSnackBar);
  private readonly dialog = inject(MatDialog);

  ngOnInit(): void {
    void this.data.loadAll().then(() => this.syncStockFromCatalog());
  }

  /** Ajusta límites de stock con el catálogo actual */
  private syncStockFromCatalog(): void {
    for (const line of this.cart.lines()) {
      if (!line.key.startsWith('product-')) continue;
      const id = Number(line.key.slice('product-'.length));
      if (Number.isNaN(id)) continue;
      const p = this.data.products().find((x) => x.id === id);
      if (p) this.cart.updateLineStock(line.key, p.stock);
    }
  }

  maxQty(line: CartItem): number {
    if (line.kind === 'horse') return 99;
    const id = this.productIdFromKey(line.key);
    if (id != null) {
      const p = this.data.products().find((x) => x.id === id);
      if (p) return Math.max(1, p.stock);
    }
    if (line.maxStock != null && line.maxStock >= 0) return Math.max(1, line.maxStock);
    return 999;
  }

  lineTotal(line: CartItem): number {
    return Number(line.price) * line.qty;
  }

  inc(line: CartItem): void {
    const max = this.maxQty(line);
    if (line.qty >= max) {
      this.snack.open('No hay más stock disponible de este producto.', 'OK', { duration: 3000 });
      return;
    }
    this.cart.setQty(line.key, line.qty + 1);
  }

  dec(line: CartItem): void {
    this.cart.setQty(line.key, line.qty - 1);
  }

  remove(line: CartItem): void {
    this.cart.remove(line.key);
  }

  async clear(): Promise<void> {
    const ref = this.dialog.open<ConfirmDialogComponent, ConfirmDialogData, boolean>(ConfirmDialogComponent, {
      width: 'min(420px, 92vw)',
      data: {
        title: 'Vaciar carrito',
        message: 'Se quitarán todas las líneas del carrito. ¿Continuar?',
        confirmText: 'Vaciar',
        destructive: true,
      },
    });
    const ok = await firstValueFrom(ref.afterClosed());
    if (!ok) return;
    this.cart.clear();
    this.snack.open('Carrito vaciado', 'OK', { duration: 2000 });
  }

  checkout(): void {
    if (this.cart.lines().length === 0) return;
    this.snack.open(
      'Pedido registrado (demo). En producción aquí iría el pago y la venta.',
      'OK',
      { duration: 4500 },
    );
    this.cart.clear();
  }

  private productIdFromKey(key: string): number | null {
    if (!key.startsWith('product-')) return null;
    const id = Number(key.slice('product-'.length));
    return Number.isNaN(id) ? null : id;
  }
}
