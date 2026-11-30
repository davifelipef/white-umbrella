import rss from '@astrojs/rss';
import {
	SITE_DESCRIPTION,
	SITE_TITLE,
	SITE_LANGUAGE
} from '../consts';

import {
	getPublishedArticles,
	getArticleUrl
} from '../utils/articles';

export async function GET(context) {
	const articles = await getPublishedArticles();
	const base = import.meta.env.BASE_URL.replace(/\/$/, '');

	return rss({
		title: SITE_TITLE,
		description: SITE_DESCRIPTION,
		site: new URL(`${base}/`, context.site),

		items: articles.map((article) => ({
			title: article.data.title,
			description: article.data.description,
			pubDate: article.data.pubDate,
			link: new URL(getArticleUrl(article), context.site).href,
			categories: [article.data.category],
		})),

		customData: `<language>${SITE_LANGUAGE}</language>`,
	});
}