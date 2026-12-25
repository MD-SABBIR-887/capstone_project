import { useRef, useState } from 'react';
import { Link } from 'react-router-dom';

import { getCategories } from '../../api/catalog';
import { exportProducts, importProducts } from '../../api/vendor';
import Alert from '../../components/ui/Alert';
import Button from '../../components/ui/Button';
import Icon from '../../components/ui/Icon';
import { PRODUCT_CSV_COLUMNS, ROUTES } from '../../constant';
import { useApi } from '../../hooks/useApi';
import { saveBlob } from '../../utils/download';

const MAX_BYTES = 2 * 1024 * 1024; // same limit as the server

function templateCsv() {
  const rows = [
    ['Cotton T-shirt (Blue)', '100% cotton', 't-shirts', '450', '400', '25', 'RF-TS-01', 'public', 'draft', 'new', ''],
    ['Used Denim Jacket', 'Size L', 'clothing', '700', '', '1', 'RF-UJ-01', 'public', 'draft', 'good', 'Small fade on one sleeve'],
  ];
  const esc = (v) => (/[",\n]/.test(v) ? `"${v.replace(/"/g, '""')}"` : v);
  return `${PRODUCT_CSV_COLUMNS.join(',')}\n${rows.map((r) => r.map(esc).join(',')).join('\n')}\n`;
}

const flatSlugs = (tree) => tree.flatMap((c) => [c, ...flatSlugs(c.children)]);

/** /vendor/products/import — bulk import and export by CSV (FR-15). */
export default function ImportExportPage() {
  const input = useRef(null);
  const [file, setFile] = useState(null);
  const [result, setResult] = useState(null);
  const [message, setMessage] = useState('');
  const [busy, setBusy] = useState(false);
  const [exporting, setExporting] = useState(false);
  const { data: tree } = useApi(getCategories, []);

  async function upload(e) {
    e.preventDefault();
    if (!file) { setMessage('Choose a CSV file first.'); return; }
    if (file.size > MAX_BYTES) { setMessage('The file is larger than 2 MB. Split it into smaller files.'); return; }
    setBusy(true);
    setMessage('');
    setResult(null);
    try {
      setResult(await importProducts(file));
      setFile(null);
      if (input.current) input.current.value = '';
    } catch (err) {
      setMessage(err.fields.file || err.message);
    } finally {
      setBusy(false);
    }
  }

  async function download() {
    setExporting(true);
    setMessage('');
    try {
      const { blob, filename } = await exportProducts();
      saveBlob(blob, filename);
    } catch (err) {
      setMessage(err.message);
    } finally {
      setExporting(false);
    }
  }

  return (
    <>
      <Link to={ROUTES.vendorProducts} className="back-link"><Icon name="chevronLeft" size={16} />All products</Link>
      <h1 className="page-title page-title--account">Import & export</h1>
      {message && <Alert tone="error">{message}</Alert>}

      <div className="panel-grid">
        <form className="panel" onSubmit={upload}>
          <h2 className="panel__title">Import products from a CSV file</h2>
          <ol className="steps-list">
            <li>Download the <button type="button" className="link-btn" onClick={() => saveBlob(new Blob([templateCsv()], { type: 'text/csv' }), 'products-template.csv')}>template</button> and fill one product per row.</li>
            <li>A row whose SKU you already use <strong>updates</strong> that product; other rows create new ones.</li>
            <li>Upload the file. Bad rows are listed; the good ones are saved.</li>
          </ol>
          <label htmlFor="csv-file" className="file-drop">
            <Icon name="upload" size={22} />
            <span>{file ? `${file.name} · ${Math.ceil(file.size / 1024)} KB` : 'Choose a .csv file (up to 2 MB, 1000 rows)'}</span>
          </label>
          <input id="csv-file" ref={input} type="file" accept=".csv,text/csv" className="visually-hidden" onChange={(e) => { setFile(e.target.files?.[0] || null); setResult(null); }} />
          <Button type="submit" loading={busy} className="panel__submit">Import</Button>
        </form>

        <section className="panel">
          <h2 className="panel__title">Export your products</h2>
          <p className="muted">Download every product you have, in the same columns, to edit in Excel or Google Sheets and import again.</p>
          <Button variant="secondary" onClick={download} loading={exporting} className="panel__submit"><Icon name="download" size={18} />Download CSV</Button>
          <h3 className="panel__sub">Columns</h3>
          <p className="mono csv-columns">{PRODUCT_CSV_COLUMNS.join(', ')}</p>
          <p className="muted">visibility: public or members_only · status: draft, published or archived · condition: new, like_new, good or fair (empty = new) · condition_note: for used items</p>
        </section>
      </div>

      {result && (
        <section className="panel" aria-live="polite">
          <h2 className="panel__title">Import result</h2>
          <div className="result-tiles">
            <span className="money-box money-box--paid"><span>Created</span><strong>{result.created}</strong></span>
            <span className="money-box money-box--paid"><span>Updated</span><strong>{result.updated}</strong></span>
            <span className={`money-box ${result.errors.length ? 'money-box--error' : 'money-box--paid'}`}><span>Rows with problems</span><strong>{result.errors.length}</strong></span>
          </div>
          {result.errors.length > 0 && (
            <div className="table-box">
              <table className="data-table">
                <thead><tr><th className="num">Row</th><th>Problem</th></tr></thead>
                <tbody>{result.errors.map((er) => <tr key={`${er.row}-${er.error}`}><td className="num">{er.row}</td><td>{er.error}</td></tr>)}</tbody>
              </table>
            </div>
          )}
          {result.created + result.updated > 0 && <Link to={ROUTES.vendorProducts}>See your products</Link>}
        </section>
      )}

      {tree?.length > 0 && (
        <details className="panel panel--details">
          <summary>Category slugs to use in the category_slug column</summary>
          <p className="mono csv-columns">{flatSlugs(tree).map((c) => c.slug).join(', ')}</p>
        </details>
      )}
    </>
  );
}
