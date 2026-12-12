export type AppLanguage = {
  code: string;
  label: string;
  nativeName: string;
  direction?: 'rtl' | 'ltr';
  htmlLang?: string;
  memoryCode?: string;
};

export const APP_LANGUAGES: AppLanguage[] = [
  { code: 'en', label: 'English', nativeName: 'English', htmlLang: 'en' },
  { code: 'hi', label: 'Hindi', nativeName: 'हिन्दी', htmlLang: 'hi', memoryCode: 'hi-IN' },
  { code: 'kn', label: 'Kannada', nativeName: 'ಕನ್ನಡ', htmlLang: 'kn', memoryCode: 'kn-IN' },
  { code: 'ta', label: 'Tamil', nativeName: 'தமிழ்', htmlLang: 'ta', memoryCode: 'ta-IN' },
  { code: 'te', label: 'Telugu', nativeName: 'తెలుగు', htmlLang: 'te', memoryCode: 'te-IN' },
  { code: 'ml', label: 'Malayalam', nativeName: 'മലയാളം', htmlLang: 'ml', memoryCode: 'ml-IN' },
  { code: 'mr', label: 'Marathi', nativeName: 'मराठी', htmlLang: 'mr', memoryCode: 'mr-IN' },
  { code: 'bn', label: 'Bengali', nativeName: 'বাংলা', htmlLang: 'bn', memoryCode: 'bn-IN' },
  { code: 'gu', label: 'Gujarati', nativeName: 'ગુજરાતી', htmlLang: 'gu', memoryCode: 'gu-IN' },
  { code: 'pa', label: 'Punjabi', nativeName: 'ਪੰਜਾਬੀ', htmlLang: 'pa', memoryCode: 'pa-IN' },
  { code: 'or', label: 'Odia', nativeName: 'ଓଡ଼ିଆ', htmlLang: 'or', memoryCode: 'or-IN' },
  { code: 'ur', label: 'Urdu', nativeName: 'اردو', direction: 'rtl', htmlLang: 'ur', memoryCode: 'ur-PK' },
  { code: 'as', label: 'Assamese', nativeName: 'অসমীয়া', htmlLang: 'as', memoryCode: 'as-IN' },
  { code: 'sa', label: 'Sanskrit', nativeName: 'संस्कृतम्', htmlLang: 'sa', memoryCode: 'sa-IN' },
  { code: 'kok', label: 'Konkani', nativeName: 'कोंकणी', htmlLang: 'kok', memoryCode: 'kok-IN' },
  { code: 'ks', label: 'Kashmiri', nativeName: 'कॉशुर', direction: 'rtl', htmlLang: 'ks', memoryCode: 'ks-IN' },
  { code: 'mai', label: 'Maithili', nativeName: 'मैथिली', htmlLang: 'mai', memoryCode: 'mai-IN' },
  { code: 'ne', label: 'Nepali', nativeName: 'नेपाली', htmlLang: 'ne', memoryCode: 'ne-NP' },
  { code: 'sd', label: 'Sindhi', nativeName: 'سنڌي', direction: 'rtl', htmlLang: 'sd', memoryCode: 'sd-IN' },
  { code: 'brx', label: 'Bodo', nativeName: 'बड़ो', htmlLang: 'brx', memoryCode: 'brx-IN' },
  { code: 'doi', label: 'Dogri', nativeName: 'डोगरी', htmlLang: 'doi', memoryCode: 'doi-IN' },
  { code: 'mni', label: 'Manipuri (Meitei)', nativeName: 'মৈতৈলোন্', htmlLang: 'mni', memoryCode: 'mni-IN' },
  { code: 'sat', label: 'Santali', nativeName: 'ᱥᱟᱱᱛᱟᱲᱤ', htmlLang: 'sat', memoryCode: 'sat-IN' }
];

export const LANGUAGE_BY_CODE = Object.fromEntries(
  APP_LANGUAGES.map((language) => [language.code, language])
) as Record<string, AppLanguage>;
