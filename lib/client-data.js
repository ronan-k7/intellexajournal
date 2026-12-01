// Small browser-safe data set generated from articles.json before dev/build.
// Keeping full article bodies out of the Header client bundle reduces JS payload.
import searchIndex from '@/public/data/search-index.json';

export const categoryList = searchIndex.categories;
export const searchArticles = searchIndex.articles;
