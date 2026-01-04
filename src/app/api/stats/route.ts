import { NextResponse } from 'next/server';
import axios from 'axios';
import * as cheerio from 'cheerio';
import https from 'https';

// Create an axios instance with SSL verification disabled for this specific gov site if needed,
// though usually headers are more important. Standard gov sites might have legacy SSL.
const agent = new https.Agent({
    rejectUnauthorized: false
});

export async function GET() {
    try {
        const { data } = await axios.get('https://epos.uk.gov.in/DashBoard.jsp', {
            headers: {
                'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36'
            },
            httpsAgent: agent
        });

        const $ = cheerio.load(data);
        const stats: Record<string, string> = {};

        // The dashboard typically uses tables or divs with specific text
        // Strategy: Look for labels and get the next element's text

        // Example strategy based on common patterns:
        // <td>Total Cards</td> <td>12345</td>

        // Try to find key-value pairs in tables
        $('table tr').each((_, row) => {
            const cells = $(row).find('td, th');
            if (cells.length >= 2) {
                const label = $(cells[0]).text().trim();
                const value = $(cells[1]).text().trim();
                
                if (label && value) {
                    const key = label.toLowerCase()
                        .replace(/[^a-zA-Z0-9]/g, '')
                        .replace(/\s+/g, '');
                    if (key.length > 0 && key.length < 50) {
                        stats[key] = value;
                    }
                }
            }
        });

        // Also try looking for labels followed by values
        $('td, th').each((_, el) => {
            const text = $(el).text().trim();
            const nextText = $(el).next().text().trim();
            if (text && nextText && !stats[text.toLowerCase().replace(/[^a-zA-Z0-9]/g, '')]) {
                const key = text.replace(/[^a-zA-Z0-9]/g, '').toLowerCase();
                if (key.length < 30 && /[\d,.]/.test(nextText)) {
                    stats[key] = nextText;
                }
            }
        });

        // Specific hardcoded selectors if generic fails (Best guess based on research)
        // We can refine this after first run verification

        return NextResponse.json({
            raw: stats,
            timestamp: new Date().toISOString()
        });

    } catch (error) {
        console.error('Scraping error:', error);
        return NextResponse.json({ error: 'Failed to fetch stats' }, { status: 500 });
    }
}
