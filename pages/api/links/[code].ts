import type { NextApiRequest, NextApiResponse } from 'next';
import { getPool, initDatabase } from '@/lib/db';
import type { Link, ErrorResponse } from '@/lib/types';

export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse<Link | ErrorResponse>
) {
  await initDatabase();
  const pool = getPool();
  const { code } = req.query;

  if (typeof code !== 'string') {
    return res.status(400).json({ error: 'Invalid code' });
  }

  if (req.method === 'GET') {
    try {
      const result = await pool.query(
        'SELECT * FROM links WHERE code = $1',
        [code]
      );

      if (result.rows.length === 0) {
        return res.status(404).json({ error: 'Link not found' });
      }

      return res.status(200).json(result.rows[0]);
    } catch (error) {
      console.error('Error fetching link:', error);
      return res.status(500).json({ error: 'Failed to fetch link' });
    }
  }

  if (req.method === 'DELETE') {
    try {
      const result = await pool.query(
        'DELETE FROM links WHERE code = $1 RETURNING *',
        [code]
      );

      if (result.rows.length === 0) {
        return res.status(404).json({ error: 'Link not found' });
      }

      return res.status(200).json(result.rows[0]);
    } catch (error) {
      console.error('Error deleting link:', error);
      return res.status(500).json({ error: 'Failed to delete link' });
    }
  }

  return res.status(405).json({ error: 'Method not allowed' });
}
