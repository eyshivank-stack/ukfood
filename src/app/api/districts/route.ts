import { NextResponse } from 'next/server';
import axios from 'axios';
import * as cheerio from 'cheerio';
import https from 'https';

const agent = new https.Agent({ rejectUnauthorized: false });

export async function GET() {
    try {
        // This page normally loads via a POST or GET with default current month
        // We'll try GET first as it often defaults to current month
        const { data } = await axios.get('https://epos.uk.gov.in/Month_Trans_Interface.jsp', {
            headers: { 'User-Agent': 'Mozilla/5.0' },
            httpsAgent: agent
        });

        const $ = cheerio.load(data);
        const districtStats: any[] = [];

        // Robust strategy: Iterate all rows in all tables
        // Find rows where a cell matches a known District Name
        const KNOWN_DISTRICTS = [
            'Almora', 'Bageshwar', 'Chamoli', 'Champawat', 'Dehradun',
            'Haridwar', 'Nainital', 'Pauri Garhwal', 'Pithoragarh',
            'Rudra Prayag', 'Tehri Garhwal', 'Udam Singh Nagar', 'Uttar Kashi'
        ];

        $('table tr').each((_, row) => {
            const cells = $(row).find('td');
            let matchedDistrict = '';
            let nameIndex = -1;

            // Check if any cell in this row is a known district
            cells.each((idx, cell) => {
                const text = $(cell).text().trim();
                if (KNOWN_DISTRICTS.includes(text)) {
                    matchedDistrict = text;
                    nameIndex = idx;
                    return false; // break loop
                }
            });

            if (matchedDistrict && nameIndex !== -1) {
                // Usually: Name | Total Shops | Active | Inactive ...
                // But we should be careful. 
                // Based on standard tables: Column after Name is typically Total Shops

                const totalShopsStr = $(cells[nameIndex + 1]).text().trim();
                const activeShopsStr = $(cells[nameIndex + 2]).text().trim();

                // Clean numbers (remove commas, non-digits)
                const clean = (str: string) => parseInt(str.replace(/,/g, '').replace(/\D/g, '')) || 0;

                districtStats.push({
                    name: matchedDistrict,
                    totalShops: clean(totalShopsStr),
                    activeShops: clean(activeShopsStr)
                });
            }
        });

        return NextResponse.json(districtStats);
    } catch (error) {
        return NextResponse.json({ error: 'Failed to fetch districts' }, { status: 500 });
    }
}
