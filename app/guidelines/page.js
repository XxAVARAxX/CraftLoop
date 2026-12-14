import Legal from '@/components/Legal';

export const metadata = { title: 'Community Guidelines · CraftLoop' };

export default function Guidelines() {
  return (
    <Legal title="Community Guidelines">
      <p>CraftLoop is a place to share things you make: crafts, art, DIY and handmade work. Keep it kind, creative and safe.</p>
      <h2>Post your own work</h2>
      <ul>
        <li>Share crafts and art you made, or clearly credit the maker.</li>
        <li>Don’t post other people’s videos, photos or designs as your own.</li>
      </ul>
      <h2>Not allowed</h2>
      <ul>
        <li>Nudity or sexual content.</li>
        <li>Harassment, bullying, threats or sharing someone’s private information.</li>
        <li>Hate speech or attacks on people because of who they are.</li>
        <li>Violence, self-harm, or dangerous acts, including unsafe use of tools or chemicals.</li>
        <li>Spam, scams, fake accounts or misleading links.</li>
        <li>Anything illegal, or content that sexualises or endangers minors.</li>
      </ul>
      <h2>Stay safe with tools</h2>
      <p>Show safety gear and safe handling when you use blades, heat, resin or power tools.</p>
      <h2>Report and block</h2>
      <p>Tap ⋯ on a post or profile, or the flag on a comment, to report it. You can block anyone, and they won’t be able to see your posts, comment or message you. Our team reviews reports and removes content that breaks these rules. Posts with several reports are hidden until we review them.</p>
      <h2>What happens if you break the rules</h2>
      <p>We may remove content and suspend or delete accounts, especially for serious or repeated violations.</p>
    </Legal>
  );
}
