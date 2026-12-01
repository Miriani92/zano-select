// Emails the shop about a new order. Called by a Database Webhook on inserts
// into public.orders. Deploy with --no-verify-jwt; the shared secret header is
// what lets a caller in. Runs on Deno.
import { createClient } from 'npm:@supabase/supabase-js@2';

const SHOP_EMAIL = 'zanooutlet.ge@gmail.com';
// Resend's test sender. Replace once the shop has a verified domain.
const FROM = 'Zano Outlet <onboarding@resend.dev>';

interface Item {
  brand: string;
  name_ka: string;
  size_label: string;
  quantity: number;
  unit_price: number;
}

const PAYMENT: Record<string, string> = {
  bank_transfer: 'საბანკო გადარიცხვა',
  cash_in_store: 'ნაღდი ფული მაღაზიაში',
  card_in_store: 'ბარათი მაღაზიაში',
};

Deno.serve(async (request) => {
  const secret = Deno.env.get('ORDER_WEBHOOK_SECRET');
  if (!secret || request.headers.get('x-webhook-secret') !== secret) {
    return new Response('unauthorized', { status: 401 });
  }

  // Only the id is taken from the request; the rest is read from the database.
  const body = await request.json().catch(() => null);
  const id = body?.record?.id;
  if (typeof id !== 'string') {
    return new Response('bad request', { status: 400 });
  }

  const admin = createClient(
    Deno.env.get('SUPABASE_URL')!,
    Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!,
    { auth: { persistSession: false, autoRefreshToken: false } },
  );
  const { data: order, error } = await admin
    .from('orders')
    .select('*, order_items(*)')
    .eq('id', id)
    .single();
  if (error) {
    console.error('new-order-email: order not read', error);
    return new Response('order not found', { status: 404 });
  }

  const items = (order.order_items as Item[]).map(
    (item) =>
      `${item.brand} ${item.name_ka}${item.size_label ? `, ზომა ${item.size_label}` : ''} × ${item.quantity} (₾${item.unit_price})`,
  );
  const text = [
    `ახალი შეკვეთა №${order.number}`,
    '',
    `სახელი: ${order.name}`,
    `ტელეფონი: ${order.phone}`,
    order.method === 'courier'
      ? `კურიერი: ${order.city}, ${order.street}`
      : 'გატანა მაღაზიიდან',
    `გადახდა: ${PAYMENT[order.payment]}`,
    ...(order.note ? [`კომენტარი: ${order.note}`] : []),
    '',
    ...items,
    '',
    `ნივთები: ₾${order.goods_total}`,
    `მიწოდება: ₾${order.delivery_fee}`,
    `სულ: ₾${order.total}`,
  ].join('\n');

  const response = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${Deno.env.get('RESEND_API_KEY')}`,
      'Content-Type': 'application/json',
      'Idempotency-Key': `new-order-${order.id}`,
    },
    body: JSON.stringify({
      from: FROM,
      to: [SHOP_EMAIL],
      subject: `ახალი შეკვეთა №${order.number} · ₾${order.total}`,
      text,
    }),
  });
  if (!response.ok) {
    console.error('new-order-email: send failed', await response.text());
    return new Response('send failed', { status: 502 });
  }

  return new Response('sent');
});
