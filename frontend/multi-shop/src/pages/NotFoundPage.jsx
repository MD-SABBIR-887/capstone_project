import { Link } from 'react-router-dom';

import Icon from '../components/ui/Icon';
import { ROUTES } from '../constant';

const TEXT = {
  page: ['Page not found', 'This page does not exist, or the link is wrong.'],
  product: ['Product not found', 'It may have been removed, or it is only for members.'],
  store: ['Store not found', 'This store does not exist or is not open right now.'],
};

/** Shown inside the shop layout for unknown links, and by pages whose item is missing (404 from the API). */
export default function NotFoundPage({ what = 'page' }) {
  const [title, body] = TEXT[what] || TEXT.page;
  return (
    <div className="container not-found">
      <span className="not-found__code" aria-hidden="true">404</span>
      <h1 className="page-title">{title}</h1>
      <p className="muted">{body}</p>
      <form className="site-search not-found__search" role="search" action={ROUTES.shop}>
        <Icon name="search" size={18} className="site-search__icon" />
        <label htmlFor="nf-search" className="visually-hidden">Search products</label>
        <input id="nf-search" name="search" type="search" placeholder="Search products instead" className="site-search__input" />
        <button type="submit" className="site-search__btn">Search</button>
      </form>
      <div className="not-found__links">
        <Link to={ROUTES.home} className="btn btn--primary">Go to the home page</Link>
        <Link to={ROUTES.shop} className="btn btn--outline">Browse all products</Link>
      </div>
    </div>
  );
}
