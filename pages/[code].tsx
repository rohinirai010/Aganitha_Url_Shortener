import { GetServerSideProps } from 'next';
import { getPool, initDatabase } from '@/lib/db';

export default function RedirectPage() {
  return null;
}

export const getServerSideProps: GetServerSideProps = async (context) => {
  const { code } = context.params as { code: string };

  await initDatabase();
  const pool = getPool();

  try {
    const result = await pool.query(
      'SELECT target_url FROM links WHERE code = $1',
      [code]
    );

    if (result.rows.length === 0) {
      return {
        notFound: true,
      };
    }

    await pool.query(
      'UPDATE links SET total_clicks = total_clicks + 1, last_clicked = CURRENT_TIMESTAMP WHERE code = $1',
      [code]
    );

    return {
      redirect: {
        destination: result.rows[0].target_url,
        statusCode: 302,
      },
    };
  } catch (error) {
    console.error('Error redirecting:', error);
    return {
      notFound: true,
    };
  }
};
