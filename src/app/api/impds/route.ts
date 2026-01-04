import { NextResponse } from 'next/server';
import axios from 'axios';
import * as cheerio from 'cheerio';
import https from 'https';

const agent = new https.Agent({ rejectUnauthorized: false });

export async function GET(request: Request) {
    try {
        const { searchParams } = new URL(request.url);
        const month = searchParams.get('month') || new Date().getMonth() + 1;
        const year = searchParams.get('year') || new Date().getFullYear();

        // Use impds_interface.jsp endpoint
        const params = new URLSearchParams();
        params.append('month', month.toString());
        params.append('year', year.toString());

        const { data } = await axios.post('https://epos.uk.gov.in/impds_interface.jsp', params, {
            headers: {
                'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36',
                'Content-Type': 'application/x-www-form-urlencoded',
                'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8'
            },
            httpsAgent: agent,
            timeout: 30000
        });

        const $ = cheerio.load(data);
        const impdsData: any[] = [];

        // Parse IMPDS data (Integrated Management of Public Distribution System)
        $('table tr').each((i, row) => {
            const cells = $(row).find('td');
            if (cells.length >= 4) {
                const district = $(cells[0]).text().trim() || $(cells[1]).text().trim();
                const transactionsStr = $(cells[1]).text().trim() || $(cells[2]).text().trim();
                const beneficiariesStr = $(cells[2]).text().trim() || $(cells[3]).text().trim();
                const amountStr = $(cells[3]).text().trim() || $(cells[4]).text().trim();

                const cleanNumber = (str: string) => {
                    return parseFloat(str.replace(/,/g, '').replace(/[^\d.]/g, '')) || 0;
                };

                if (district && district.length > 0 && !district.match(/^(total|grand|s\.no|district)$/i)) {
                    const transactions = cleanNumber(transactionsStr);
                    const beneficiaries = cleanNumber(beneficiariesStr);
                    const amount = cleanNumber(amountStr);

                    if (transactions > 0 || beneficiaries > 0) {
                        impdsData.push({
                            district,
                            transactions,
                            beneficiaries,
                            amount
                        });
                    }
                }
            }
        });

        return NextResponse.json({
            month: parseInt(month.toString()),
            year: parseInt(year.toString()),
            data: impdsData,
            summary: {
                totalTransactions: impdsData.reduce((sum, d) => sum + d.transactions, 0),
                totalBeneficiaries: impdsData.reduce((sum, d) => sum + d.beneficiaries, 0),
                totalAmount: impdsData.reduce((sum, d) => sum + d.amount, 0)
            }
        });

    } catch (error: any) {
        console.error('IMPDS API Error:', error.message);
        return NextResponse.json(
            { error: 'Failed to fetch IMPDS data', details: error.message },
            { status: 500 }
        );
    }
}
