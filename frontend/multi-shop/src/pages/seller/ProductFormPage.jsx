import { useRef, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';

import { getCategories } from '../../api/catalog';
import {
  addVariant, createProduct, deleteImage, deleteVariant, getMyProduct, setImagePosition, updateProduct, updateVariant, uploadImage,
} from '../../api/vendor';
import { useSeller } from '../../components/seller/useSeller';
import ProductImage from '../../components/shop/ProductImage';
import { ErrorState } from '../../components/shop/States';
import Alert from '../../components/ui/Alert';
import Button from '../../components/ui/Button';
import Icon from '../../components/ui/Icon';
import TextField from '../../components/ui/TextField';
import { PRODUCT_CONDITIONS, PRODUCT_STATUS, ROUTES } from '../../constant';
import { useShop } from '../../context/useShop';
import { useApi } from '../../hooks/useApi';
import NotFoundPage from '../NotFoundPage';

const MAX_IMAGES = 10;
const EMPTY = {
  title: '', description: '', category: '', price: '', member_price: '', stock: '0', sku: '', visibility: 'public', status: 'draft',
  condition: 'new', condition_note: '',
};

function toForm(p) {
  return {
    title: p.title, description: p.description, category: String(p.category), price: p.price, member_price: p.member_price || '',
    stock: String(p.stock), sku: p.sku, visibility: p.visibility, status: p.status,
    condition: p.condition, condition_note: p.condition_note,
  };
}

function flatCategories(tree, depth = 0) {
  return tree.flatMap((c) => [{ id: c.id, name: `${'— '.repeat(depth)}${c.name}` }, ...flatCategories(c.children, depth + 1)]);
}

function DetailsForm({ product, approved, onSaved }) {
  const { chat } = useShop();
  const { data: tree } = useApi(getCategories, []);
  const [form, setForm] = useState(product ? toForm(product) : EMPTY);
  const [errors, setErrors] = useState({});
  const [message, setMessage] = useState({ tone: '', text: '' });
  const [busy, setBusy] = useState(false);
  const set = (field) => (e) => {
    setForm((f) => ({ ...f, [field]: e.target.value }));
    setErrors((x) => ({ ...x, [field]: undefined }));
  };

  async function save(e) {
    e.preventDefault();
    const found = {};
    if (!form.title.trim()) found.title = 'Give the product a title.';
    if (!form.category) found.category = 'Choose a category.';
    if (!(Number(form.price) > 0)) found.price = 'Enter a price above 0.';
    if (form.member_price && Number(form.member_price) > Number(form.price)) found.member_price = 'The member price must not be higher than the normal price.';
    if (!(Number(form.stock) >= 0) || form.stock === '') found.stock = 'Enter how many you have (0 or more).';
    if (form.condition === 'fair' && !form.condition_note.trim()) found.condition_note = 'Tell buyers what is worn or faulty.';
    setErrors(found);
    if (Object.keys(found).length) return;
    setBusy(true);
    setMessage({ tone: '', text: '' });
    const payload = {
      ...form, title: form.title.trim(), sku: form.sku.trim(), category: Number(form.category), stock: Number(form.stock),
      member_price: form.member_price === '' ? null : form.member_price,
      condition_note: form.condition === 'new' ? '' : form.condition_note.trim(),
    };
    try {
      const saved = product ? await updateProduct(product.id, payload) : await createProduct(payload);
      setMessage({ tone: 'success', text: product ? 'Saved.' : 'Product created. Now add photos and, if you like, sizes or colours.' });
      onSaved(saved, !product);
    } catch (err) {
      setErrors(err.fields);
      setMessage({ tone: 'error', text: err.fields.status || (Object.keys(err.fields).length ? 'Please check the fields marked below.' : err.message) });
    } finally {
      setBusy(false);
    }
  }

  return (
    <form className="panel" onSubmit={save} noValidate>
      <h2 className="panel__title">Product details</h2>
      {message.text && <Alert tone={message.tone}>{message.text}</Alert>}
      <TextField id="pf-title" label="Title" value={form.title} maxLength={200} onChange={set('title')} error={errors.title} />
      <div className="field">
        <label htmlFor="pf-desc" className="field__label">Description (optional)</label>
        <textarea id="pf-desc" rows={5} className="textarea" value={form.description} onChange={set('description')} placeholder="Material, size guide, care…" />
      </div>
      <div className="field">
        <label htmlFor="pf-cat" className="field__label">Category</label>
        <select id="pf-cat" className={`select select--field${errors.category ? ' field__input--error' : ''}`} value={form.category} onChange={set('category')}>
          <option value="">Choose a category</option>
          {flatCategories(tree || []).map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
        </select>
        {errors.category && <p className="field__error">{errors.category}</p>}
      </div>
      <fieldset className="field condition-pick">
        <legend className="field__label">Condition</legend>
        <div className="condition-pick__options" role="radiogroup">
          {PRODUCT_CONDITIONS.map((c) => (
            <label key={c.value} htmlFor={`pf-cond-${c.value}`} className={`condition-pick__option${form.condition === c.value ? ' condition-pick__option--on' : ''}`}>
              <input id={`pf-cond-${c.value}`} type="radio" name="pf-condition" value={c.value} checked={form.condition === c.value}
                onChange={set('condition')} />
              <span><strong>{c.label}</strong><span className="muted">{c.hint}</span></span>
            </label>
          ))}
        </div>
      </fieldset>
      {form.condition !== 'new' && (
        <TextField id="pf-cond-note" label={form.condition === 'fair' ? 'What should buyers know?' : 'What should buyers know? (optional)'}
          value={form.condition_note} maxLength={255} onChange={set('condition_note')} error={errors.condition_note}
          hint="Be honest about wear, marks, missing parts or how long you used it. It helps avoid returns." />
      )}
      <div className="form-grid form-grid--3">
        <TextField id="pf-price" label="Price (৳)" type="number" min="0" step="0.01" inputMode="decimal" value={form.price} onChange={set('price')} error={errors.price} />
        <TextField id="pf-member" label="Member price (৳, optional)" type="number" min="0" step="0.01" inputMode="decimal" value={form.member_price}
          onChange={set('member_price')} error={errors.member_price} hint="Empty = the plan discount applies" />
        <TextField id="pf-stock" label="Stock" type="number" min="0" step="1" inputMode="numeric" value={form.stock} onChange={set('stock')} error={errors.stock}
          hint="Used when there are no options" />
      </div>
      <button type="button" className="ask-link" onClick={() => chat.ask(
        `What price should I set for ${form.condition === 'new' ? '' : 'a used '}${form.title.trim() || 'my product'}${form.condition === 'new' ? '' : ` in ${PRODUCT_CONDITIONS.find((c) => c.value === form.condition).label.toLowerCase()} condition`}?`,
      )}>
        <Icon name="chat" size={18} />Not sure about the price? Ask AI
      </button>
      <div className="form-grid form-grid--3">
        <TextField id="pf-sku" label="SKU (optional)" value={form.sku} maxLength={64} onChange={set('sku')} error={errors.sku} />
        <div className="field">
          <label htmlFor="pf-vis" className="field__label">Who can see it</label>
          <select id="pf-vis" className="select select--field" value={form.visibility} onChange={set('visibility')}>
            <option value="public">Everyone</option>
            <option value="members_only">Members only</option>
          </select>
        </div>
        <div className="field">
          <label htmlFor="pf-status" className="field__label">Status</label>
          <select id="pf-status" className={`select select--field${errors.status ? ' field__input--error' : ''}`} value={form.status} onChange={set('status')}>
            {Object.entries(PRODUCT_STATUS).map(([v, s]) => <option key={v} value={v} disabled={v === 'published' && !approved}>{s.label}</option>)}
          </select>
          {!approved && <p className="field__hint">Publishing opens when your store is approved.</p>}
        </div>
      </div>
      <Button type="submit" loading={busy} className="panel__submit">{product ? 'Save changes' : 'Create product'}</Button>
    </form>
  );
}

function Photos({ product, onChange }) {
  const input = useRef(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const images = [...product.images].sort((a, b) => a.position - b.position);

  async function upload(files) {
    setBusy(true);
    setError('');
    try {
      let pos = images.length;
      for (const file of [...files].slice(0, MAX_IMAGES - images.length)) {
        await uploadImage(product.id, file, pos);
        pos += 1;
      }
    } catch (err) {
      setError(err.fields.image || err.message);
    } finally {
      setBusy(false);
      onChange();
      if (input.current) input.current.value = '';
    }
  }

  async function run(fn) {
    setError('');
    try { await fn(); } catch (err) { setError(err.message); }
    onChange();
  }

  /** The chosen photo becomes position 0 (the main picture); the others keep their order after it. */
  const makeMain = (img) => run(async () => {
    const rest = images.filter((i) => i.id !== img.id);
    await setImagePosition(product.id, img.id, 0);
    for (const [n, other] of rest.entries()) await setImagePosition(product.id, other.id, n + 1);
  });

  return (
    <section className="panel">
      <div className="panel__head">
        <h2 className="panel__title">Photos <span className="muted">({images.length}/{MAX_IMAGES})</span></h2>
        <label htmlFor="ph-upload" className={`btn btn--secondary btn--small${images.length >= MAX_IMAGES ? ' btn--disabled' : ''}`}>
          <Icon name="upload" size={17} />{busy ? 'Uploading…' : 'Add photos'}
        </label>
        <input id="ph-upload" ref={input} type="file" accept="image/*" multiple className="visually-hidden"
          disabled={busy || images.length >= MAX_IMAGES} onChange={(e) => e.target.files?.length && upload(e.target.files)} />
      </div>
      {error && <Alert tone="error">{error}</Alert>}
      {!images.length ? (
        <p className="muted">Add at least one clear photo. The first one is the main picture buyers see.</p>
      ) : (
        <ul className="photo-grid">
          {images.map((img, i) => (
            <li key={img.id} className={`photo${i === 0 ? ' photo--main' : ''}`}>
              <ProductImage src={img.image} alt={img.alt_text || `Photo ${i + 1}`} ratio="1 / 1" />
              {i === 0 ? <span className="photo__tag">Main</span> : (
                <button type="button" className="photo__btn" onClick={() => makeMain(img)}>Make main</button>
              )}
              <button type="button" className="photo__delete" aria-label={`Delete photo ${i + 1}`} onClick={() => run(() => deleteImage(product.id, img.id))}>
                <Icon name="trash" size={16} />
              </button>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

function VariantRow({ productId, variant, onChange }) {
  const [row, setRow] = useState({
    name: variant?.name || '', sku: variant?.sku || '', price_override: variant?.price_override || '',
    member_price_override: variant?.member_price_override || '', stock: String(variant?.stock ?? 0), is_active: variant?.is_active ?? true,
  });
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const set = (field) => (e) => setRow((r) => ({ ...r, [field]: e.target.type === 'checkbox' ? e.target.checked : e.target.value }));

  async function save() {
    if (!row.name.trim()) { setError('Name the option, e.g. M or Red.'); return; }
    setBusy(true);
    setError('');
    const payload = { ...row, name: row.name.trim(), stock: Number(row.stock) || 0,
      price_override: row.price_override === '' ? null : row.price_override,
      member_price_override: row.member_price_override === '' ? null : row.member_price_override };
    try {
      if (variant) await updateVariant(productId, variant.id, payload);
      else await addVariant(productId, payload);
      onChange(true);
    } catch (err) {
      setError(Object.values(err.fields)[0] || err.message);
    } finally {
      setBusy(false);
    }
  }

  async function remove() {
    setBusy(true);
    try { await deleteVariant(productId, variant.id); onChange(true); } catch (err) { setError(err.message); setBusy(false); }
  }

  const id = variant ? variant.id : 'new';
  return (
    <tr>
      <td><label className="visually-hidden" htmlFor={`v-name-${id}`}>Option name</label><input id={`v-name-${id}`} value={row.name} onChange={set('name')} placeholder="M" maxLength={100} /></td>
      <td><label className="visually-hidden" htmlFor={`v-stock-${id}`}>Stock</label><input id={`v-stock-${id}`} type="number" min="0" value={row.stock} onChange={set('stock')} /></td>
      <td><label className="visually-hidden" htmlFor={`v-price-${id}`}>Own price</label><input id={`v-price-${id}`} type="number" min="0" step="0.01" value={row.price_override} onChange={set('price_override')} placeholder="Same" /></td>
      <td><label className="visually-hidden" htmlFor={`v-mprice-${id}`}>Own member price</label><input id={`v-mprice-${id}`} type="number" min="0" step="0.01" value={row.member_price_override} onChange={set('member_price_override')} placeholder="Same" /></td>
      <td><label className="visually-hidden" htmlFor={`v-sku-${id}`}>SKU</label><input id={`v-sku-${id}`} value={row.sku} onChange={set('sku')} maxLength={64} /></td>
      <td className="center"><label className="visually-hidden" htmlFor={`v-on-${id}`}>For sale</label><input id={`v-on-${id}`} type="checkbox" checked={row.is_active} onChange={set('is_active')} /></td>
      <td className="row-actions">
        <Button className="btn--small" onClick={save} loading={busy}>{variant ? 'Save' : 'Add'}</Button>
        {variant && <button type="button" className="link-btn link-btn--muted" onClick={remove} disabled={busy} aria-label={`Delete option ${variant.name}`}><Icon name="trash" size={17} /></button>}
        {error && <span className="field__error block">{error}</span>}
      </td>
    </tr>
  );
}

function Variants({ product, onChange }) {
  const [adding, setAdding] = useState(false);
  return (
    <section className="panel">
      <div className="panel__head">
        <h2 className="panel__title">Sizes and colours <span className="muted">(optional)</span></h2>
        {!adding && <button type="button" className="btn btn--secondary btn--small" onClick={() => setAdding(true)}><Icon name="plus" size={17} />Add an option</button>}
      </div>
      <p className="muted">Each option has its own stock. Leave the prices empty to use the product’s prices.</p>
      {(product.variants.length > 0 || adding) && (
        <div className="table-box">
          <table className="data-table data-table--edit">
            <thead><tr><th>Option</th><th>Stock</th><th>Own price</th><th>Own member price</th><th>SKU</th><th className="center">For sale</th><th><span className="visually-hidden">Actions</span></th></tr></thead>
            <tbody>
              {product.variants.map((v) => <VariantRow key={`${v.id}-${v.stock}-${v.name}`} productId={product.id} variant={v} onChange={onChange} />)}
              {adding && <VariantRow key={`new-${product.variants.length}`} productId={product.id} onChange={(done) => { if (done) setAdding(false); onChange(); }} />}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}

/** /vendor/products/new and /vendor/products/:id — the simple product form (plan.md 3.12). */
export default function ProductFormPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { approved, reloadStore } = useSeller();
  const { data: loaded, error, reload } = useApi(() => (id ? getMyProduct(id) : null), [id], { keepPrevious: true });
  const product = id && loaded && String(loaded.id) === String(id) ? loaded : null;

  if (error?.status === 404) return <NotFoundPage what="product" />;
  if (id && !product && !error) return <div className="skeleton skeleton--block" />;
  if (error) return <ErrorState error={error} onRetry={reload} />;

  function saved(p, created) {
    reloadStore();
    if (created) navigate(ROUTES.vendorProduct(p.id), { replace: true });
    else reload();
  }

  return (
    <>
      <Link to={ROUTES.vendorProducts} className="back-link"><Icon name="chevronLeft" size={16} />All products</Link>
      <div className="page-head">
        <h1 className="page-title page-title--account">{product ? product.title : 'Add a product'}</h1>
        {product?.status === 'published' && <Link to={ROUTES.product(product.slug)} className="btn btn--secondary btn--small">View in shop</Link>}
      </div>
      <div className="form-columns">
        <DetailsForm key={product ? `${product.id}-${product.updated_at}` : 'new'} product={product} approved={approved} onSaved={saved} />
        {product ? (
          <div className="form-columns__side">
            <Photos product={product} onChange={reload} />
            <Variants product={product} onChange={reload} />
          </div>
        ) : (
          <aside className="panel panel--tip">
            <h2 className="panel__title">Only four things are needed</h2>
            <p>Title, price, stock and category. Photos and sizes come next, once the product is created.</p>
          </aside>
        )}
      </div>
    </>
  );
}
