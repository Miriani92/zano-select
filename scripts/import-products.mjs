// Creates or updates products from <folder>/products.csv and uploads their photos.
// See products.example.csv. `folder` names the photo folder next to the CSV
// (1.jpg is the cover). `sizes` is "S:2 M:3", or just "5" for a one-size item.
// A product with the same name_en and gender is updated, not duplicated.
//
//   SUPABASE_SECRET_KEY=... node --env-file=.env scripts/import-products.mjs ~/photos
// Add --check to only validate; nothing is written and no secret key is needed.
import { createClient } from '@supabase/supabase-js';
import { createHash } from 'node:crypto';
import { readdir, readFile, stat } from 'node:fs/promises';
import { extname, join } from 'node:path';

const TYPES = {
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.png': 'image/png',
  '.webp': 'image/webp',
};
const COLUMNS =
  'folder,name_ka,name_en,category,gender,brand,price,original_price,description_ka,description_en,sizes'.split(
    ',',
  );

const args = process.argv.slice(2);
const check = args.includes('--check');
const root = args.find((a) => !a.startsWith('--'));
const url = process.env.EXPO_PUBLIC_SUPABASE_URL;
const key =
  process.env.SUPABASE_SECRET_KEY ||
  (check ? process.env.EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY : undefined);
if (!url || !key || !root) {
  console.error('Need SUPABASE_SECRET_KEY, a .env file and a photos folder.');
  process.exit(1);
}
// Realtime is never used, but Node 20 has no WebSocket and the client wants one.
const supabase = createClient(url, key, {
  auth: { persistSession: false },
  realtime: { transport: class {} },
});

// Quoted fields may hold commas, line breaks and doubled quotes.
function parseCsv(text) {
  const rows = [[]];
  let field = '';
  let quoted = false;
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (quoted) {
      if (c !== '"') field += c;
      else if (text[i + 1] === '"') field += text[++i];
      else quoted = false;
    } else if (c === '"') quoted = true;
    else if (c === ',' || c === '\n') {
      rows.at(-1).push(field.trim());
      field = '';
      if (c === '\n') rows.push([]);
    } else field += c;
  }
  rows.at(-1).push(field.trim());
  return rows.filter((row) => row.some(Boolean));
}

const ok = ({ data, error }) => {
  if (error) throw error;
  return data;
};

// "5" -> { stock: 5 }, "S:2 M:3" -> two sizes, anything else -> null.
function parseSizes(text) {
  if (/^\d+$/.test(text)) return { stock: Number(text), sizes: [] };
  const sizes = text
    .split(/\s+/)
    .map((part) => part.match(/^([^:]+):(\d+)$/))
    .map(
      (m, i) =>
        m && {
          label: m[1],
          stock: Number(m[2]),
          sort_order: i,
        },
    );
  const labels = new Set(sizes.map((s) => s?.label));
  if (sizes.includes(null) || labels.size !== sizes.length) return null;
  return { stock: null, sizes };
}

const csv = await readFile(join(root, 'products.csv'), 'utf8');
const [header, ...lines] = parseCsv(csv.replace(/^\uFEFF/, ''));
const missing = COLUMNS.filter((c) => !header.includes(c));
if (missing.length) {
  console.error(`products.csv is missing columns: ${missing.join(', ')}`);
  process.exit(1);
}

const categories = ok(await supabase.from('categories').select('id, slug'));
const errors = [];
const seen = new Set();
const items = [];

// Every row is validated before anything is written.
for (const [index, line] of lines.entries()) {
  const row = Object.fromEntries(header.map((h, i) => [h, line[i] ?? '']));
  const fail = (message) => errors.push(`row ${index + 2}: ${message}`);

  for (const c of ['folder', 'name_ka', 'name_en', 'brand'])
    if (!row[c]) fail(`${c} is empty`);
  const category = categories.find((c) => c.slug === row.category);
  if (!category)
    fail(`category must be ${categories.map((c) => c.slug).join(', ')}`);
  if (!['women', 'men'].includes(row.gender)) fail('gender: women or men');
  const price = Number(row.price);
  const original = row.original_price ? Number(row.original_price) : null;
  if (!(price > 0)) fail('price must be a number, e.g. 189 or 189.50');
  if (original !== null && !(original > price))
    fail('original_price must be higher than price, or empty');
  const stock = parseSizes(row.sizes);
  if (!stock) fail('sizes: "S:2 M:3" or "5"');
  const id = `${row.name_en}|${row.gender}`;
  if (seen.has(id)) fail('same name_en and gender as an earlier row');
  seen.add(id);

  const dir = join(root, row.folder);
  let files = [];
  if (row.folder) {
    try {
      files = (await readdir(dir))
        .filter((f) => !f.startsWith('.'))
        .sort((a, b) => a.localeCompare(b, undefined, { numeric: true }));
      if (!files.length) fail('photo folder is empty');
    } catch {
      fail(`no folder "${row.folder}"`);
    }
  }
  for (const file of files) {
    if (!TYPES[extname(file).toLowerCase()]) fail(`${file}: JPG, PNG or WebP`);
    else if ((await stat(join(dir, file))).size > 5 * 1024 * 1024)
      fail(`${file} is over 5 MB`);
  }

  items.push({
    dir,
    files,
    stock,
    product: {
      category_id: category?.id,
      gender: row.gender,
      brand: row.brand,
      name_ka: row.name_ka,
      name_en: row.name_en,
      price,
      original_price: original,
      description_ka: row.description_ka,
      description_en: row.description_en,
      stock: stock?.stock,
    },
  });
}

if (errors.length) {
  console.error(`Nothing was written. Fix:\n${errors.join('\n')}`);
  process.exit(1);
}
if (check) {
  console.log(`${items.length} products look good.`);
  process.exit(0);
}

for (const { dir, files, stock, product } of items) {
  try {
    const found = ok(
      await supabase
        .from('products')
        .select('id')
        .eq('name_en', product.name_en)
        .eq('gender', product.gender),
    );
    if (found.length > 1) throw new Error('several products have this name');
    // A new product stays hidden until its sizes and photos are in.
    const { id } = found.length
      ? found[0]
      : ok(
          await supabase
            .from('products')
            .insert({ ...product, is_active: false })
            .select('id')
            .single(),
        );

    const paths = [];
    for (const file of files) {
      const ext = extname(file).toLowerCase();
      const body = await readFile(join(dir, file));
      // The content hash gives a changed photo a new URL, so no stale cache.
      const hash = createHash('sha1').update(body).digest('hex').slice(0, 10);
      const path = `products/${id}/${hash}${ext}`;
      ok(
        await supabase.storage
          .from('catalog')
          .upload(path, body, { contentType: TYPES[ext], upsert: true }),
      );
      paths.push(path);
    }

    const old = ok(
      await supabase
        .from('product_sizes')
        .select('id, label')
        .eq('product_id', id),
    );
    if (stock.sizes.length)
      ok(
        await supabase.from('product_sizes').upsert(
          stock.sizes.map((s) => ({ ...s, product_id: id })),
          { onConflict: 'product_id,label' },
        ),
      );
    const gone = old.filter(
      (o) => !stock.sizes.some((s) => s.label === o.label),
    );
    if (gone.length)
      ok(
        await supabase
          .from('product_sizes')
          .delete()
          .in(
            'id',
            gone.map((o) => o.id),
          ),
      );

    ok(
      await supabase
        .from('products')
        .update({ ...product, image_paths: paths, is_active: true })
        .eq('id', id),
    );
    console.log(`OK ${product.name_en}: ${paths.length} photos`);
  } catch (e) {
    console.log(`FAIL ${product.name_en}: ${e.message}`);
  }
}
