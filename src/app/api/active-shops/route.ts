import { NextResponse } from 'next/server';
import axios from 'axios';
import * as cheerio from 'cheerio';
import https from 'https';

const agent = new https.Agent({ rejectUnauthorized: false });

export async function GET() {
    try {
        const { data } = await axios.get('https://epos.uk.gov.in/active_inactive', {
            headers: { 'User-Agent': 'Mozilla/5.0' },
            httpsAgent: agent
        });

        const $ = cheerio.load(data);
        const shopStats: any[] = [];

        // Parse the Active/Inactive table - handle different table structures
        $('table tr').each((i, row) => {
            const cells = $(row).find('td');
            if (cells.length >= 3) {
                // Try different column positions
                let district = '';
                let active = '0';
                let inactive = '0';
                let others = '0';

                // Find district name (usually first or second column, not numeric)
                for (let idx = 0; idx < Math.min(cells.length, 3); idx++) {
                    const text = $(cells[idx]).text().trim();
                    if (text && !text.match(/^\d+$/) && !text.match(/^(total|grand|s\.no|sr\.?|district)$/i)) {
                        district = text;
                        // Active/inactive/others are usually in subsequent columns
                        if (idx + 1 < cells.length) active = $(cells[idx + 1]).text().trim();
                        if (idx + 2 < cells.length) inactive = $(cells[idx + 2]).text().trim();
                        if (idx + 3 < cells.length) others = $(cells[idx + 3]).text().trim();
                        break;
                    }
                }

                const cleanNumber = (str: string) => parseInt(str.replace(/,/g, '').replace(/\D/g, '')) || 0;

                if (district && district.length > 0 && !district.match(/^(total|grand)$/i)) {
                    const activeNum = cleanNumber(active);
                    const inactiveNum = cleanNumber(inactive);
                    const othersNum = cleanNumber(others);

                    shopStats.push({
                        district,
                        active: activeNum,
                        inactive: inactiveNum,
                        others: othersNum,
                        total: activeNum + inactiveNum + othersNum
                    });
                }
            }
        });

        return NextResponse.json(shopStats);
    } catch (error) {
        return NextResponse.json({ error: 'Failed to fetch shop stats' }, { status: 500 });
    }
}
