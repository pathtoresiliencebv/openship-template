import { keystoneContext } from '@/features/keystone/context';
import { redirect } from 'next/navigation';
import { connection } from 'next/server';

export default async function Home() {
  await connection();

  const users = await keystoneContext.sudo().query.User.findMany({
    take: 1,
    query: 'id',
  });

  if (users.length === 0) {
    redirect('/dashboard/init');
  }

  redirect('/dashboard');
}
