import Legal from '@/components/Legal';
import Link from 'next/link';

export const metadata = { title: 'Terms of Use · Meko' };

export default function Terms() {
  return (
    <Legal title="Terms of Use">
      <p>These terms apply when you use Meko (the website and apps). By creating an account you agree to them.</p>
      <h2>Who can use Meko</h2>
      <p>You must be at least 16 years old. Keep your password safe. You are responsible for what happens on your account.</p>
      <h2>Your content</h2>
      <p>You keep the rights to the photos, videos and text you post. You give Meko a free, worldwide licence to store, show and share your content inside Meko so the service can work. This ends when you delete the content or your account.</p>
      <p>Only post content you have the right to share. Follow the <Link href="/guidelines">Community Guidelines</Link>.</p>
      <h2>Zero tolerance for abuse</h2>
      <p>There is no tolerance for objectionable content or abusive users. We review reports and may remove content or suspend accounts without notice when the rules are broken.</p>
      <h2>Deleting your account</h2>
      <p>You can delete your account at any time in Settings. Your posts, comments, likes and messages are deleted with it.</p>
      <h2>The service</h2>
      <h2>Coins and gifts</h2>
      <p>You can buy coins in packs (10 coins = $1) and send them to creators as gifts. Coins have no cash value outside Meko, can’t be transferred except as gifts, and purchases are final unless the law where you live says otherwise. Payments are handled by Stripe; we never see your full card details.</p>
      <p>Meko is offered as it is. We work to keep it running and safe but can’t promise it will always be available or free of errors. We may change features or these terms; if the changes are important, we’ll tell you in the app.</p>
      <h2>Contact</h2>
      <p>Ryadh Ben Amor (Meko), Aachen, Germany. Email <a href="mailto:ryadh.benamor@gmail.com">ryadh.benamor@gmail.com</a>, phone <a href="tel:+4917624609121">+49 176 24609121</a>.</p>
    </Legal>
  );
}
