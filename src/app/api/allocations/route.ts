import { NextResponse } from 'next/server';
import axios from 'axios';
import * as cheerio from 'cheerio';
import https from 'https';
import { COMMODITIES } from '@/lib/constants';

const agent = new https.Agent({ rejectUnauthorized: false });

export async function GET(request: Request) {
    try {
        const { searchParams } = new URL(request.url);
        const commCode = searchParams.get('code') || COMMODITIES.FRICE.code; // Default to FRice
        const month = searchParams.get('month') || '1'; // Default Jan
        const year = searchParams.get('year') || '2026'; // Default 2026 (or dynamic)

        // The form requires specific params.
        const params = new URLSearchParams();
        params.append('comm_id', commCode);
        params.append('month', month);
        params.append('year', year);
        params.append('alot_month', month);
        params.append('alot_year', year);

        const { data } = await axios.post('https://epos.uk.gov.in/Scheme_Sale_Dist.jsp', params, {
            headers: {
                'User-Agent': 'Mozilla/5.0',
                'Content-Type': 'application/x-www-form-urlencoded'
            },
            httpsAgent: agent
        });

        const $ = cheerio.load(data);
        const allocationData: any[] = [];

        // Parse the result table
        $('table tr').each((i, row) => {
            const cells = $(row).find('td');
            if (cells.length > 1) {
                const distName = $(cells[1]).text().trim();
                const allotment = $(cells[2]).text().trim();
                const sale = $(cells[3]).text().trim();

                if (distName && !distName.includes('Total') && isNaN(Number(distName))) {
                    allocationData.push({
                        district: distName,
                        allotment: parseFloat(allotment) || 0,
                        sale: parseFloat(sale) || 0,
                        percentage: parseFloat($(cells[4]).text()) || 0
                    });
                }
            }
        });

        return NextResponse.json({
            commodity: commCode,
            data: allocationData
        });

    } catch (error) {
        console.error(error);
        return NextResponse.json({ error: 'Failed to fetch allocation' }, { status: 500 });
    }
}
