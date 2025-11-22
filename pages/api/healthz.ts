import type { NextApiRequest, NextApiResponse } from 'next';

const startTime = Date.now();

export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse
) {
  if (req.method !== 'GET') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const uptime = Math.floor((Date.now() - startTime) / 1000);
  
  res.status(200).json({
    ok: true,
    version: '1.0',
    uptime,
    timestamp: new Date().toISOString()
  });
}
