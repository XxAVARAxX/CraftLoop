import Legal from '@/components/Legal';

export const metadata = { title: 'Privacy Policy · CraftLoop' };

export default function Privacy() {
  return (
    <Legal title="Privacy Policy">
      <p>This policy explains what data CraftLoop collects and why. We follow the EU General Data Protection Regulation (GDPR).</p>
      <h2>Who is responsible</h2>
      <p className="note">Ryadh Ben Amor (CraftLoop), Aachen, Germany<br />Email: <a href="mailto:ryadh.benamor@gmail.com">ryadh.benamor@gmail.com</a><br />Phone: <a href="tel:+4917624609121">+49 176 24609121</a></p>
      <h2>What we collect</h2>
      <ul>
        <li><b>Account:</b> email, username, name, password (stored only as a secure hash), bio and profile photo.</li>
        <li><b>Your content:</b> photos and videos you post, captions, tags, comments, likes, saves, follows, blocks and reports.</li>
        <li><b>Messages:</b> direct messages you send and receive.</li>
        <li><b>Technical data:</b> a login cookie to keep you signed in, and server logs (such as IP address and time) kept for security.</li>
      </ul>
      <p>We use the camera and microphone only while you record in the app. Nothing is recorded or uploaded unless you tap Post.</p>
      <h2>Why we use it</h2>
      <ul>
        <li>To run your account and show your posts (contract, Art. 6(1)(b) GDPR).</li>
        <li>To keep CraftLoop safe, handle reports and prevent abuse (legitimate interest, Art. 6(1)(f) GDPR).</li>
      </ul>
      <p>No ads, no tracking cookies, and we don’t sell your data.</p>
      <h2>Where it is stored</h2>
      <p>Data is stored with our hosting providers in the EU (Frankfurt, Germany): Render (app hosting) and Neon (database and file storage). They process data only on our behalf.</p>
      <h2>How long we keep it</h2>
      <p>As long as your account exists. When you delete your account, your data is deleted. Reports may be kept for a short time to protect the community.</p>
      <h2>Your rights</h2>
      <p>You can access, correct, download or delete your data, object to processing, and complain to a data protection authority. You can edit your profile and delete your account in Settings. For anything else, contact us.</p>
      <h2>Children</h2>
      <p>CraftLoop is for people aged 16 and over.</p>
    </Legal>
  );
}
