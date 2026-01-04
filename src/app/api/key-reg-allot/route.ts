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

        // Use KeyReg_Allot_Interface.jsp endpoint
        const params = new URLSearchParams();
        params.append('month', month.toString());
        params.append('year', year.toString());

        const { data } = await axios.post('https://epos.uk.gov.in/KeyReg_Allot_Interface.jsp', params, {
            headers: {
                'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36',
                'Content-Type': 'application/x-www-form-urlencoded',
                'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8'
            },
            httpsAgent: agent,
            timeout: 30000
        });

        const $ = cheerio.load(data);
        const allotmentData: any[] = [];

        // Parse key register allocation data
        $('table tr').each((i, row) => {
            const cells = $(row).find('td');
            if (cells.length >= 3) {
                const district = $(cells[0]).text().trim() || $(cells[1]).text().trim();
                const keyRegStr = $(cells[1]).text().trim() || $(cells[2]).text().trim();
                const allotmentStr = $(cells[2]).text().trim() || $(cells[3]).text().trim();

                const cleanNumber = (str: string) => {
                    return parseFloat(str.replace(/,/g, '').replace(/[^\d.]/g, '')) || 0;
                };

                if (district && district.length > 0 && !district.match(/^(total|grand|s\.no|district)$/i)) {
                    const keyReg = cleanNumber(keyRegStr);
                    const allotment = cleanNumber(allotmentStr);

                    if (keyReg > 0 || allotment > 0) {
                        allotmentData.push({
                            district,
                            keyRegisters: keyReg,
                            allotment
                        });
                    }
                }
            }
        });

        return NextResponse.json({
            month: parseInt(month.toString()),
            year: parseInt(year.toString()),
            data: allotmentData,
            summary: {
                totalKeyRegisters: allotmentData.reduce((sum, d) => sum + d.keyRegisters, 0),
                totalAllotment: allotmentData.reduce((sum, d) => sum + d.allotment, 0)
            }
        });

    } catch (error: any) {
        console.error('Key Reg Allot API Error:', error.message);
        return NextResponse.json(
            { error: 'Failed to fetch key register allocation data', details: error.message },
            { status: 500 }
        );
    }
}
