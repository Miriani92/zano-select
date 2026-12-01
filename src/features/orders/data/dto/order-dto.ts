import type {
  FulfilmentMethod,
  Order,
  OrderStatus,
  PaymentMethod,
} from '@/features/orders/domain/entities/order';

export interface OrderItemDto {
  id: string;
  size_label: string;
  brand: string;
  name_ka: string;
  name_en: string;
  image_path: string | null;
  // Postgres numeric; may arrive as a string.
  unit_price: number | string;
  quantity: number;
}

// A row of public.orders with its items.
export interface OrderDto {
  id: string;
  number: number;
  status: OrderStatus;
  method: FulfilmentMethod;
  payment: PaymentMethod;
  name: string;
  phone: string;
  city: string | null;
  street: string | null;
  note: string | null;
  goods_total: number | string;
  delivery_fee: number | string;
  total: number | string;
  created_at: string;
  order_items: OrderItemDto[];
}

export const ORDER_COLUMNS =
  'id, number, status, method, payment, name, phone, city, street, note, goods_total, delivery_fee, total, created_at, order_items(id, size_label, brand, name_ka, name_en, image_path, unit_price, quantity)';

export function toOrder(
  dto: OrderDto,
  imageUrl: (path: string) => string,
): Order {
  return {
    id: dto.id,
    number: dto.number,
    status: dto.status,
    method: dto.method,
    payment: dto.payment,
    name: dto.name,
    phone: dto.phone,
    city: dto.city,
    street: dto.street,
    note: dto.note,
    goodsTotal: Number(dto.goods_total),
    deliveryFee: Number(dto.delivery_fee),
    total: Number(dto.total),
    createdAt: new Date(dto.created_at),
    items: dto.order_items.map((item) => ({
      id: item.id,
      brand: item.brand,
      name: { ka: item.name_ka, en: item.name_en },
      imageUrl: item.image_path ? imageUrl(item.image_path) : null,
      size: item.size_label || null,
      unitPrice: Number(item.unit_price),
      quantity: item.quantity,
    })),
  };
}
