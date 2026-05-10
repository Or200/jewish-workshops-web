/**
 * i18n.js — מנוע תרגום קל משקל
 * שימוש: t('nav.backBtn') → מחזיר את המחרוזת בשפה הנוכחית
 */

const I18n = (() => {
  let _translations = {};
  let _currentLang = 'he';

  /** טוען קובץ JSON של שפה מה-server */
  async function load(lang) {
    const res = await fetch(`./locales/${lang}.json`);
    if (!res.ok) throw new Error(`Could not load locale: ${lang}`);
    _translations = await res.json();
    _currentLang = lang;

    // כיוון טקסט + שפת עמוד
    document.documentElement.setAttribute('dir', _translations.dir);
    document.documentElement.setAttribute('lang', lang);

    // שמירה ב-localStorage לביקור הבא
    localStorage.setItem('lang', lang);
  }

  /**
   * t('nav.backBtn') — מחזיר ערך לפי מפתח מקוננן עם נקודות
   * אם המפתח לא קיים, מחזיר את המפתח עצמו (קל לאתר חסרים)
   */
  function t(key) {
    return key.split('.').reduce((obj, k) => (obj && obj[k] !== undefined ? obj[k] : null), _translations) ?? key;
  }

  /** כל ה-translations הנוכחיים (לגישה ישירה ל-arrays כמו testimonials) */
  function all() {
    return _translations;
  }

  function currentLang() {
    return _currentLang;
  }

  /**
   * מחזיר את שפת ברירת המחדל:
   * 1. localStorage — אם המשתמש בחר בעבר
   * 2. עברית תמיד
   */
  function defaultLang() {
    return localStorage.getItem('lang') || 'he';
  }

  return { load, t, all, currentLang, defaultLang };
})();
