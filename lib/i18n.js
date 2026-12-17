'use client';
import { useEffect, useState } from 'react';
import { useMe } from './client';

export const LANGS = [
  { id: 'en', name: 'English', native: 'English' },
  { id: 'de', name: 'German', native: 'Deutsch' },
  { id: 'fr', name: 'French', native: 'Français' },
  { id: 'ar', name: 'Arabic', native: 'العربية' },
];

const D = {
  home: { de: 'Start', fr: 'Accueil', ar: 'الرئيسية' },
  discover: { de: 'Entdecken', fr: 'Découvrir', ar: 'استكشاف' },
  inbox: { de: 'Postfach', fr: 'Messages', ar: 'الرسائل' },
  profile: { de: 'Profil', fr: 'Profil', ar: 'الملف' },
  following: { de: 'Folge ich', fr: 'Abonnements', ar: 'أتابعهم' },
  forYou: { de: 'Für dich', fr: 'Pour toi', ar: 'لك' },
  followers: { de: 'Follower', fr: 'Abonnés', ar: 'المتابعون' },
  likes: { de: 'Likes', fr: 'J’aime', ar: 'إعجابات' },
  editProfile: { de: 'Profil bearbeiten', fr: 'Modifier le profil', ar: 'تعديل الملف' },
  settings: { de: 'Einstellungen und Datenschutz', fr: 'Paramètres et confidentialité', ar: 'الإعدادات والخصوصية' },
  activity: { de: 'Aktivität', fr: 'Activité', ar: 'النشاط' },
  managePosts: { de: 'Beiträge verwalten', fr: 'Gérer les publications', ar: 'إدارة المنشورات' },
  language: { de: 'Sprache', fr: 'Langue', ar: 'اللغة' },
  appearance: { de: 'Darstellung', fr: 'Apparence', ar: 'المظهر' },
  account: { de: 'Konto', fr: 'Compte', ar: 'الحساب' },
  shareProfile: { de: 'Profil teilen', fr: 'Partager le profil', ar: 'مشاركة الملف' },
  privacySafety: { de: 'Privatsphäre und Sicherheit', fr: 'Confidentialité et sécurité', ar: 'الخصوصية والأمان' },
  blocked: { de: 'Blockierte Konten', fr: 'Comptes bloqués', ar: 'الحسابات المحظورة' },
  support: { de: 'Hilfe und Infos', fr: 'Aide et infos', ar: 'الدعم والمعلومات' },
  contact: { de: 'Kontakt', fr: 'Nous contacter', ar: 'اتصل بنا' },
  guidelines: { de: 'Community-Richtlinien', fr: 'Règles de la communauté', ar: 'إرشادات المجتمع' },
  terms: { de: 'Nutzungsbedingungen', fr: 'Conditions d’utilisation', ar: 'شروط الاستخدام' },
  privacy: { de: 'Datenschutzerklärung', fr: 'Politique de confidentialité', ar: 'سياسة الخصوصية' },
  moderation: { de: 'Moderation', fr: 'Modération', ar: 'الإشراف' },
  logout: { de: 'Abmelden', fr: 'Se déconnecter', ar: 'تسجيل الخروج' },
  accountInfo: { de: 'Kontoinformationen', fr: 'Informations du compte', ar: 'معلومات الحساب' },
  password: { de: 'Passwort', fr: 'Mot de passe', ar: 'كلمة المرور' },
  downloadData: { de: 'Deine Daten herunterladen', fr: 'Télécharger tes données', ar: 'تنزيل بياناتك' },
  downloadDataSub: { de: 'Eine Kopie von allem, was Forge über dich speichert.', fr: 'Une copie de tout ce que Forge garde sur toi.', ar: 'نسخة من كل ما يحفظه Forge عنك.' },
  deleteAccount: { de: 'Konto löschen', fr: 'Supprimer le compte', ar: 'حذف الحساب' },
  username: { de: 'Benutzername', fr: 'Nom d’utilisateur', ar: 'اسم المستخدم' },
  name: { de: 'Name', fr: 'Nom', ar: 'الاسم' },
  email: { de: 'E-Mail', fr: 'E-mail', ar: 'البريد الإلكتروني' },
  phone: { de: 'Telefonnummer', fr: 'Numéro de téléphone', ar: 'رقم الهاتف' },
  bio: { de: 'Bio', fr: 'Bio', ar: 'نبذة' },
  links: { de: 'Links', fr: 'Liens', ar: 'الروابط' },
  changePhoto: { de: 'Foto ändern', fr: 'Changer la photo', ar: 'تغيير الصورة' },
  save: { de: 'Speichern', fr: 'Enregistrer', ar: 'حفظ' },
  saved: { de: 'Gespeichert', fr: 'Enregistré', ar: 'تم الحفظ' },
  notSet: { de: 'Nicht festgelegt', fr: 'Non défini', ar: 'غير محدد' },
  system: { de: 'System', fr: 'Système', ar: 'النظام' },
  dark: { de: 'Dunkel', fr: 'Sombre', ar: 'داكن' },
  light: { de: 'Hell', fr: 'Clair', ar: 'فاتح' },
  message: { de: 'Nachricht', fr: 'Message', ar: 'مراسلة' },
  follow: { de: 'Folgen', fr: 'Suivre', ar: 'متابعة' },
  photo: { de: 'Foto', fr: 'Photo', ar: 'صورة' },
  video: { de: 'Video', fr: 'Vidéo', ar: 'فيديو' },
  gallery: { de: 'Galerie', fr: 'Galerie', ar: 'المعرض' },
  flip: { de: 'Drehen', fr: 'Retourner', ar: 'قلب' },
  next: { de: 'Weiter', fr: 'Suivant', ar: 'التالي' },
  post: { de: 'Posten', fr: 'Publier', ar: 'نشر' },
};

export function translate(lang, key) {
  if (lang === 'en' || !D[key]) return EN[key] || key;
  return D[key][lang] || EN[key] || key;
}

const EN = {
  home: 'Home', discover: 'Discover', inbox: 'Inbox', profile: 'Profile', following: 'Following', forYou: 'For You',
  followers: 'Followers', likes: 'Likes', editProfile: 'Edit profile', settings: 'Settings and privacy', activity: 'Activity',
  managePosts: 'Manage posts', language: 'Language', appearance: 'Appearance', account: 'Account', shareProfile: 'Share profile',
  privacySafety: 'Privacy and safety', blocked: 'Blocked accounts', support: 'Support and about', contact: 'Contact us',
  guidelines: 'Community Guidelines', terms: 'Terms of Use', privacy: 'Privacy Policy', moderation: 'Moderation', logout: 'Log out',
  accountInfo: 'Account information', password: 'Password', downloadData: 'Download your data',
  downloadDataSub: 'Get a copy of everything Forge keeps about you.', deleteAccount: 'Delete account', username: 'Username',
  name: 'Name', email: 'Email', phone: 'Phone number', bio: 'Bio', links: 'Links', changePhoto: 'Change photo', save: 'Save',
  saved: 'Saved', notSet: 'Not set', system: 'System', dark: 'Dark', light: 'Light', message: 'Message', follow: 'Follow',
  photo: 'Photo', video: 'Video', gallery: 'Gallery', flip: 'Flip', next: 'Next', post: 'Post',
};

function stored() { try { return localStorage.getItem('lang'); } catch { return null; } }

export function applyLang(l) {
  try { localStorage.setItem('lang', l); } catch {}
  document.documentElement.lang = l;
  document.documentElement.dir = l === 'ar' ? 'rtl' : 'ltr';
  window.dispatchEvent(new Event('cl-lang'));
}

export function useT() {
  const { user } = useMe();
  const [lang, setLang] = useState('en');
  useEffect(() => {
    const pick = () => setLang(stored() || user?.lang || 'en');
    pick();
    window.addEventListener('cl-lang', pick);
    return () => window.removeEventListener('cl-lang', pick);
  }, [user?.lang]);
  useEffect(() => {
    if (user?.lang && !stored()) applyLang(user.lang);
  }, [user?.lang]);
  return Object.assign(key => translate(lang, key), { lang });
}
