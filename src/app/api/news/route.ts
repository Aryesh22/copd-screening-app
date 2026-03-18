import { NextResponse } from 'next/server';

const QUERY = 'COPD OR "respiratory health" OR "air pollution lung" OR "lung disease" OR emphysema OR "breathing difficulty"';
const FALLBACK_QUERY = 'COPD respiratory health';

interface NewsApiArticle {
    title: string;
    url: string;
    source: { name: string };
    publishedAt: string;
    description: string | null;
    urlToImage: string | null;
}

interface NewsApiResponse {
    status: string;
    articles: NewsApiArticle[];
    message?: string;
}

// Category labels we rotate through for display
const CATEGORIES = ['COPD', 'Respiratory', 'Lung Health', 'Air Quality', 'Research', 'Treatment', 'Prevention'];

// Fallback images if article has no image
const FALLBACK_IMAGES = [
    'https://images.unsplash.com/photo-1559839734-2b71ea197ec2?w=160&h=120&fit=crop',
    'https://images.unsplash.com/photo-1576091160399-112ba8d25d1d?w=160&h=120&fit=crop',
    'https://images.unsplash.com/photo-1545205597-3d9d02c29597?w=160&h=120&fit=crop',
    'https://images.unsplash.com/photo-1506126613408-eca07ce68773?w=160&h=120&fit=crop',
    'https://images.unsplash.com/photo-1615461066841-6116e61058f4?w=160&h=120&fit=crop',
];

function categorise(title: string, idx: number): string {
    const t = title.toLowerCase();
    if (t.includes('copd') || t.includes('emphysema') || t.includes('chronic obstructive')) return 'COPD';
    if (t.includes('pollution') || t.includes('air quality') || t.includes('smog') || t.includes('wildfire')) return 'Air Quality';
    if (t.includes('treatment') || t.includes('therapy') || t.includes('drug') || t.includes('inhaler')) return 'Treatment';
    if (t.includes('research') || t.includes('study') || t.includes('trial') || t.includes('findings')) return 'Research';
    if (t.includes('prevent') || t.includes('risk') || t.includes('smoking') || t.includes('quit')) return 'Prevention';
    if (t.includes('sleep') || t.includes('apnea') || t.includes('oxygen')) return 'Respiratory';
    return CATEGORIES[idx % CATEGORIES.length];
}

export async function GET() {
    const apiKey = process.env.NEWS_API_KEY;

    if (!apiKey || apiKey === 'your_newsapi_key_here') {
        return NextResponse.json(
            { error: 'NEWS_API_KEY not configured', articles: [] },
            { status: 503 }
        );
    }

    try {
        const url = new URL('https://newsapi.org/v2/everything');
        url.searchParams.set('q', QUERY);
        url.searchParams.set('language', 'en');
        url.searchParams.set('sortBy', 'publishedAt');
        url.searchParams.set('pageSize', '8');
        url.searchParams.set('apiKey', apiKey);

        const res = await fetch(url.toString(), {
            next: { revalidate: 1800 }, // cache for 30 min (revalidates quietly)
            headers: { 'User-Agent': 'RespiraHealthApp/1.0' },
        });

        if (!res.ok) {
            throw new Error(`NewsAPI responded with ${res.status}`);
        }

        const data: NewsApiResponse = await res.json();

        if (data.status !== 'ok' || !data.articles?.length) {
            throw new Error(data.message || 'No articles returned');
        }

        // Filter out removed articles and map to a clean shape
        const articles = data.articles
            .filter(a => a.title && a.title !== '[Removed]' && a.url)
            .slice(0, 6)
            .map((a, idx) => ({
                title: a.title,
                url: a.url,
                source: a.source.name || 'News',
                publishedAt: a.publishedAt,
                img: a.urlToImage || FALLBACK_IMAGES[idx % FALLBACK_IMAGES.length],
                category: categorise(a.title, idx),
                description: a.description || '',
            }));

        return NextResponse.json({ articles }, { status: 200 });
    } catch (err) {
        const message = err instanceof Error ? err.message : 'Unknown error';
        console.error('[/api/news] Error fetching news:', message);
        return NextResponse.json({ error: message, articles: [] }, { status: 500 });
    }
}
