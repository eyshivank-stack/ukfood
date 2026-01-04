import { NextResponse } from 'next/server';
import axios from 'axios';
import * as cheerio from 'cheerio';
import https from 'https';

const agent = new https.Agent({ rejectUnauthorized: false });

export async function GET(request: Request) {
    try {
        const { searchParams } = new URL(request.url);
        const commCode = searchParams.get('code') || '98'; // Default to Fortified Rice
        const month = searchParams.get('month') || new Date().getMonth() + 1;
        const year = searchParams.get('year') || new Date().getFullYear();

        // Use Scheme_Sale_Interface.jsp endpoint
        const params = new URLSearchParams();
        params.append('comm_id', commCode);
        params.append('month', month.toString());
        params.append('year', year.toString());
        params.append('alot_month', month.toString());
        params.append('alot_year', year.toString());

        const { data } = await axios.post('https://epos.uk.gov.in/Scheme_Sale_Interface.jsp', params, {
            headers: {
                'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36',
                'Content-Type': 'application/x-www-form-urlencoded',
                'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8'
            },
            httpsAgent: agent,
            timeout: 30000
        });

        const $ = cheerio.load(data);
        const allocationData: any[] = [];

        // Parse tables - look for district-wise allocation and sale data
        $('table').each((_, table) => {
            $(table).find('tr').each((i, row) => {
                const cells = $(row).find('td');
                if (cells.length >= 4) {
                    const distName = $(cells[0]).text().trim() || $(cells[1]).text().trim();
                    const allotmentStr = $(cells[1]).text().trim() || $(cells[2]).text().trim();
                    const saleStr = $(cells[2]).text().trim() || $(cells[3]).text().trim();
                    const percentageStr = cells.length > 3 ? $(cells[3]).text().trim() || $(cells[4]).text().trim() : '0';

                    // Clean numeric values
                    const cleanNumber = (str: string) => {
                        return parseFloat(str.replace(/,/g, '').replace(/[^\d.]/g, '')) || 0;
                    };

                    if (distName && distName.length > 0 && !distName.match(/^(total|grand|s\.no|district)$/i) && !isNaN(Number(distName.charAt(0))) === false) {
                        const allotment = cleanNumber(allotmentStr);
                        const sale = cleanNumber(saleStr);
                        const percentage = cleanNumber(percentageStr);

                        if (allotment > 0 || sale > 0) {
                            allocationData.push({
                                district: distName,
                                allotment,
                                sale,
                                percentage: percentage || (allotment > 0 ? (sale / allotment) * 100 : 0),
                                balance: allotment - sale
                            });
                        }
                    }
                }
            });
        });

        // If no data found, try alternative parsing
        if (allocationData.length === 0) {
            $('tr').each((i, row) => {
                const cells = $(row).find('td');
                if (cells.length >= 3) {
                    const text = $(cells).text();
                    const parts = text.split(/\s+/);
                    if (parts.length >= 3) {
                        const distName = parts[0];
                        const allotment = parseFloat(parts[1]?.replace(/,/g, '')) || 0;
                        const sale = parseFloat(parts[2]?.replace(/,/g, '')) || 0;
                        if (distName && allotment > 0) {
                            allocationData.push({
                                district: distName,
                                allotment,
                                sale,
                                percentage: allotment > 0 ? (sale / allotment) * 100 : 0,
                                balance: allotment - sale
                            });
                        }
                    }
                }
            });
        }

        return NextResponse.json({
            commodity: commCode,
            month: parseInt(month.toString()),
            year: parseInt(year.toString()),
            data: allocationData,
            summary: {
                totalAllotment: allocationData.reduce((sum, d) => sum + d.allotment, 0),
                totalSale: allocationData.reduce((sum, d) => sum + d.sale, 0),
                totalBalance: allocationData.reduce((sum, d) => sum + d.balance, 0)
            }
        });

    } catch (error: any) {
        console.error('Scheme Sale API Error:', error.message);
        return NextResponse.json(
            { error: 'Failed to fetch scheme sale data', details: error.message },
            { status: 500 }
        );
    }
}
