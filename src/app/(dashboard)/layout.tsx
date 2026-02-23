import { redirect } from 'next/navigation';
import { createClient } from '@/lib/supabase/server';
import Link from 'next/link';

export const dynamic = 'force-dynamic';

async function Navbar() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  const { data: profile } = await supabase
    .from('profiles')
    .select('display_name, role')
    .eq('id', user!.id)
    .single();

  return (
    <nav className="bg-white shadow-sm border-b">
      <div className="max-w-6xl mx-auto px-6 flex items-center justify-between h-16">
        <div className="flex items-center gap-8">
          <Link href="/lessons" className="text-xl font-bold text-purple-700">
            Portia Math Tutor
          </Link>
          <div className="hidden md:flex gap-6">
            <Link href="/lessons" className="text-gray-600 hover:text-purple-700 font-medium">Lessons</Link>
            <Link href="/practice" className="text-gray-600 hover:text-purple-700 font-medium">Practice</Link>
            <Link href="/progress" className="text-gray-600 hover:text-purple-700 font-medium">Progress</Link>
            {profile?.role === 'PARENT' && (
              <Link href="/parent" className="text-gray-600 hover:text-purple-700 font-medium">My Children</Link>
            )}
            {profile?.role === 'ADMIN' && (
              <Link href="/admin" className="text-gray-600 hover:text-purple-700 font-medium">Admin</Link>
            )}
          </div>
        </div>
        <div className="flex items-center gap-4">
          <span className="text-sm text-gray-600">{profile?.display_name || 'Student'}</span>
          <form action="/api/auth/signout" method="POST">
            <button type="submit" className="text-sm text-gray-500 hover:text-gray-700">
              Log out
            </button>
          </form>
        </div>
      </div>
    </nav>
  );
}

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) {
    redirect('/login');
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />
      <main className="max-w-6xl mx-auto px-6 py-8">
        {children}
      </main>
    </div>
  );
}
