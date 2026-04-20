export type UserRole = 'ADMIN' | 'OPERADOR' | 'USER';

export interface AuthUser {
  userId: number;
  username: string;
  email: string;
  role: UserRole;
}

export interface AuthResponse {
  token: string;
  userId: number;
  username: string;
  email: string;
  role: UserRole;
}

export interface Horse {
  id: number;
  name: string;
  father: string;
  mother: string;
  preferredDistance: string;
  preferredTrack: string;
  coatColor: string;
  birthDate: string | null;
  /** Precio de referencia del ejemplar (USD), igual que unitPrice en productos. */
  unitPrice: number;
  hasPhoto: boolean;
  photoUrl: string;
  createdByUserId: number;
  createdAt: string;
}

export interface Product {
  id: number;
  name: string;
  category: string;
  description: string | null;
  unitPrice: number;
  stock: number;
  active: boolean;
  hasPhoto: boolean;
  photoUrl: string;
  createdByUserId: number;
  createdAt: string;
}

export interface AccessUser {
  id: number;
  username: string;
  email: string;
  role: UserRole;
  active: boolean;
  createdAt: string;
}

export interface InventoryMovement {
  id: number;
  productId: number;
  movementType: string;
  quantity: number;
  reason: string;
  performedByUserId: number;
  movementDate: string;
}

export interface AuditLog {
  id: number;
  username: string;
  role: string;
  action: string;
  entityType: string;
  entityId: number | null;
  details: string | null;
  actionDate: string;
}

export interface CartItem {
  key: string;
  label: string;
  price: number;
  qty: number;
  /** product | horse — para mostrar y límites de stock */
  kind?: 'product' | 'horse';
  /** Solo productos: tope al subir cantidad */
  maxStock?: number;
}

export interface RecentItem {
  type: 'horse' | 'product';
  id: number;
  label: string;
  at: string;
}
