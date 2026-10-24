import { toSlug } from './slug.util';

/** A category a post is filed under, with the slug its blog list lives at. */
export interface PostCategory {
  categoryID: number;
  name: string;
  slug: string;
}

/**
 * The categories a post is filed under, by name.
 *
 * A single post comes from the API with only its category ids ("16,17"), so
 * the names are looked up in the blog's category list. The article page shows
 * these, and its BlogPosting JSON-LD names the same ones as articleSection.
 */
export function postCategoriesOf(post: any, categories: any[]): PostCategory[] {
  const ids = String(post?.categoryIDs || '')
    .split(',')
    .map(id => Number(id.trim()))
    .filter(id => id > 0);

  return ids
    .map(id => (categories || []).find(c => c.categoryID === id))
    .filter(c => !!c)
    .map(c => ({ categoryID: c.categoryID, name: c.name, slug: toSlug(c.name) }));
}
