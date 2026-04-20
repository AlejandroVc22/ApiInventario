import { Component, inject } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { HttpClient } from '@angular/common/http';
import { Router } from '@angular/router';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { firstValueFrom } from 'rxjs';
import { AuthService } from '../../core/auth.service';
import { DataStoreService } from '../../core/data-store.service';

@Component({
  selector: 'app-product-create-page',
  standalone: true,
  imports: [
    ReactiveFormsModule,
    MatCardModule,
    MatFormFieldModule,
    MatInputModule,
    MatSelectModule,
    MatButtonModule,
    MatSnackBarModule,
  ],
  template: `
    <mat-card class="panel">
      <mat-card-header>
        <mat-card-title>Crear producto</mat-card-title>
      </mat-card-header>
      <mat-card-content>
        <form class="form" [formGroup]="form" (ngSubmit)="submit()">
          <mat-form-field>
            <mat-label>Nombre</mat-label>
            <input matInput formControlName="name" />
          </mat-form-field>
          <mat-form-field>
            <mat-label>Categoría</mat-label>
            <input matInput formControlName="category" />
          </mat-form-field>
          <mat-form-field>
            <mat-label>Descripción</mat-label>
            <textarea matInput rows="3" formControlName="description"></textarea>
          </mat-form-field>
          <div class="row2">
            <mat-form-field>
              <mat-label>Precio</mat-label>
              <input matInput type="number" step="0.01" formControlName="unitPrice" />
            </mat-form-field>
            <mat-form-field>
              <mat-label>Stock inicial</mat-label>
              <input matInput type="number" min="0" formControlName="initialStock" />
            </mat-form-field>
            <mat-form-field>
              <mat-label>Activo</mat-label>
              <mat-select formControlName="active">
                <mat-option [value]="true">Sí</mat-option>
                <mat-option [value]="false">No</mat-option>
              </mat-select>
            </mat-form-field>
          </div>
          <button mat-flat-button color="primary" type="submit" [disabled]="form.invalid">Guardar</button>
        </form>
      </mat-card-content>
    </mat-card>
  `,
  styles: `
    .panel {
      max-width: 560px;
      border-radius: 18px !important;
    }
    .form {
      display: flex;
      flex-direction: column;
      gap: 6px;
      margin-top: 8px;
    }
    .row2 {
      display: grid;
      grid-template-columns: 1fr 1fr 1fr;
      gap: 8px;
    }
    @media (max-width: 700px) {
      .row2 {
        grid-template-columns: 1fr;
      }
    }
  `,
})
export class ProductCreatePageComponent {
  private readonly fb = inject(FormBuilder);
  private readonly http = inject(HttpClient);
  private readonly auth = inject(AuthService);
  private readonly data = inject(DataStoreService);
  private readonly router = inject(Router);
  private readonly snack = inject(MatSnackBar);

  readonly form = this.fb.nonNullable.group({
    name: ['', Validators.required],
    category: ['', Validators.required],
    description: [''],
    unitPrice: [0, [Validators.required, Validators.min(0.01)]],
    initialStock: [0, [Validators.required, Validators.min(0)]],
    active: this.fb.nonNullable.control(true),
  });

  async submit(): Promise<void> {
    if (this.form.invalid || !this.auth.user()) return;
    const v = this.form.getRawValue();
    await firstValueFrom(
      this.http.post('/api/v1/products', {
        name: v.name,
        category: v.category,
        description: v.description || null,
        unitPrice: v.unitPrice,
        initialStock: v.initialStock,
        active: v.active,
        createdByUserId: this.auth.user()!.userId,
      }),
    );
    this.snack.open('Producto creado', 'OK', { duration: 2500 });
    await this.data.loadAll();
    void this.router.navigate(['/app', 'producto-editar']);
  }
}
