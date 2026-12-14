'use client';
import { use } from 'react';
import ProfileView from '@/components/ProfileView';

export default function UserPage({ params }) {
  const { username } = use(params);
  return <ProfileView username={decodeURIComponent(username).toLowerCase()} />;
}
