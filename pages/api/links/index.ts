import type { NextApiRequest, NextApiResponse } from 'next';
import { getPool, initDatabase } from '@/lib/db';
import { generateShortCode, isValidUrl, isValidCode, getBaseUrl } from '@/lib/utils';
import type { Link, CreateLinkRequest, CreateLinkResponse, ErrorResponse } from '@/lib/types';

export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse<Link[] | CreateLinkResponse | ErrorResponse>
) {
  await initDatabase();
  const pool = getPool();

  if (req.method === 'GET') {
    try {
      const result = await pool.query(
        'SELECT * FROM links ORDER BY created_at DESC'
      );
      return res.status(200).json(result.rows);
    } catch (error) {
      console.error('Error fetching links:', error);
      return res.status(500).json({ error: 'Failed to fetch links' });
    }
  }

  if (req.method === 'POST') {
    const { targetUrl, customCode } = req.body as CreateLinkRequest;

    if (!targetUrl || !isValidUrl(targetUrl)) {
      return res.status(400).json({ error: 'Invalid URL' });
    }

    let code = customCode || generateShortCode();
    
    if (!isValidCode(code)) {
      return res.status(400).json({ error: 'Code must be 6-8 alphanumeric characters' });
    }

    try {
      await pool.query(
        'INSERT INTO links (code, target_url) VALUES ($1, $2)',
        [code, targetUrl]
      );

      const shortUrl = `${getBaseUrl()}/${code}`;
      
      return res.status(201).json({
        code,
        targetUrl,
        shortUrl
      });
    } catch (error: any) {
      if (error.code === '23505') {
        return res.status(409).json({ error: 'Code already exists' });
      }
      console.error('Error creating link:', error);
      return res.status(500).json({ error: 'Failed to create link' });
    }
  }

  return res.status(405).json({ error: 'Method not allowed' });
}
