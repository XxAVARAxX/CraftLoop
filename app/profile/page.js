'use client';
import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import ProfileView from '@/components/ProfileView';
import { useMe } from '@/lib/client';

export default function Profile() {
  const router = useRouter();
  const { user, loaded } = useMe();
  useEffect(() => { if (loaded && !user) router.replace('/auth?next=/profile'); }, [loaded, user]);
  if (!user) return <div className="spinner" />;
  return <ProfileView key={user.username} username={user.username} self />;
}
