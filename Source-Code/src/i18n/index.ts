import type { LanguageCode } from '../types';

export const LANGUAGES: { code: LanguageCode; label: string; nativeLabel: string }[] = [
  { code: 'en', label: 'English', nativeLabel: 'English' },
  { code: 'hi', label: 'Hindi', nativeLabel: 'हिन्दी' },
  { code: 'kn', label: 'Kannada', nativeLabel: 'ಕನ್ನಡ' },
];

type TranslationKey =
  | 'appName'
  | 'tabHome'
  | 'tabCrops'
  | 'tabDiary'
  | 'tabCalendar'
  | 'tabProfile'
  | 'goodMorning'
  | 'goodAfternoon'
  | 'goodEvening'
  | 'totalCrops'
  | 'growing'
  | 'harvested'
  | 'growingNow'
  | 'allCrops'
  | 'recentActivity'
  | 'addCrop'
  | 'editCrop'
  | 'deleteCrop'
  | 'searchPlaceholder'
  | 'allStages'
  | 'allCategories'
  | 'myCrops'
  | 'fieldDiary'
  | 'calendar'
  | 'profile'
  | 'settings'
  | 'reports'
  | 'darkMode'
  | 'language'
  | 'notifications'
  | 'watering'
  | 'fertilizer'
  | 'harvest'
  | 'signOut'
  | 'save'
  | 'cancel'
  | 'delete'
  | 'weather'
  | 'harvestCalc';

const translations: Record<LanguageCode, Record<TranslationKey, string>> = {
  en: {
    appName: 'Crop Growth Diary',
    tabHome: 'Home',
    tabCrops: 'Crops',
    tabDiary: 'Diary',
    tabCalendar: 'Calendar',
    tabProfile: 'Profile',
    goodMorning: 'Good morning',
    goodAfternoon: 'Good afternoon',
    goodEvening: 'Good evening',
    totalCrops: 'Total crops',
    growing: 'Growing',
    harvested: 'Harvested',
    growingNow: 'Growing now',
    allCrops: 'All crops',
    recentActivity: 'Recent field notes',
    addCrop: 'Add Crop',
    editCrop: 'Edit Crop',
    deleteCrop: 'Delete Crop',
    searchPlaceholder: 'Search by name, type, or date...',
    allStages: 'All stages',
    allCategories: 'All types',
    myCrops: 'My crops',
    fieldDiary: 'Field diary',
    calendar: 'Farm calendar',
    profile: 'Profile',
    settings: 'Settings',
    reports: 'Growth reports',
    darkMode: 'Dark mode',
    language: 'Language',
    notifications: 'Notifications',
    watering: 'Watering',
    fertilizer: 'Fertilizer',
    harvest: 'Harvest',
    signOut: 'Sign out',
    save: 'Save',
    cancel: 'Cancel',
    delete: 'Delete',
    weather: 'Live weather',
    harvestCalc: 'Harvest calc',
  },
  hi: {
    appName: 'फसल विकास डायरी',
    tabHome: 'होम',
    tabCrops: 'फसलें',
    tabDiary: 'डायरी',
    tabCalendar: 'कैलेंडर',
    tabProfile: 'प्रोफ़ाइल',
    goodMorning: 'सुप्रभात',
    goodAfternoon: 'नमस्कार',
    goodEvening: 'शुभ संध्या',
    totalCrops: 'कुल फसलें',
    growing: 'उग रही हैं',
    harvested: 'कटी हुई',
    growingNow: 'अभी उग रही हैं',
    allCrops: 'सभी फसलें',
    recentActivity: 'हाल की गतिविधियाँ',
    addCrop: 'फसल जोड़ें',
    editCrop: 'फसल संपादित करें',
    deleteCrop: 'फसल हटाएँ',
    searchPlaceholder: 'नाम, प्रकार या तारीख से खोजें...',
    allStages: 'सभी चरण',
    allCategories: 'सभी प्रकार',
    myCrops: 'मेरी फसलें',
    fieldDiary: 'खेत की डायरी',
    calendar: 'कृषि कैलेंडर',
    profile: 'प्रोफ़ाइल',
    settings: 'सेटिंग्स',
    reports: 'विकास रिपोर्ट',
    darkMode: 'डार्क मोड',
    language: 'भाषा',
    notifications: 'सूचनाएँ',
    watering: 'सिंचाई',
    fertilizer: 'उर्वरक',
    harvest: 'कटाई',
    signOut: 'साइन आउट',
    save: 'सहेजें',
    cancel: 'रद्द करें',
    delete: 'हटाएँ',
    weather: 'मौसम',
    harvestCalc: 'कटाई कैलकुलेटर',
  },
  kn: {
    appName: 'ಬೆಳೆ ಬೆಳವಣಿಗೆ ಡೈರಿ',
    tabHome: 'ಮುಖಪುಟ',
    tabCrops: 'ಬೆಳೆಗಳು',
    tabDiary: 'ಡೈರಿ',
    tabCalendar: 'ಕ್ಯಾಲೆಂಡರ್',
    tabProfile: 'ಪ್ರೊಫೈಲ್',
    goodMorning: 'ಶುಭೋದಯ',
    goodAfternoon: 'ಶುಭ ಮಧ್ಯಾಹ್ನ',
    goodEvening: 'ಶುಭ ಸಂಜೆ',
    totalCrops: 'ಒಟ್ಟು ಬೆಳೆಗಳು',
    growing: 'ಬೆಳೆಯುತ್ತಿದೆ',
    harvested: 'ಕೊಯ್ಲಾಗಿದೆ',
    growingNow: 'ಈಗ ಬೆಳೆಯುತ್ತಿರುವವು',
    allCrops: 'ಎಲ್ಲಾ ಬೆಳೆಗಳು',
    recentActivity: 'ಇತ್ತೀಚಿನ ಟಿಪ್ಪಣಿಗಳು',
    addCrop: 'ಬೆಳೆ ಸೇರಿಸಿ',
    editCrop: 'ಬೆಳೆ ತಿದ್ದುಪಡಿ',
    deleteCrop: 'ಬೆಳೆ ಅಳಿಸಿ',
    searchPlaceholder: 'ಹೆಸರು, ವಿಧ ಅಥವಾ ದಿನಾಂಕದಿಂದ ಹುಡುಕಿ...',
    allStages: 'ಎಲ್ಲಾ ಹಂತಗಳು',
    allCategories: 'ಎಲ್ಲಾ ವಿಧಗಳು',
    myCrops: 'ನನ್ನ ಬೆಳೆಗಳು',
    fieldDiary: 'ಕೃಷಿ ಡೈರಿ',
    calendar: 'ಕೃಷಿ ಕ್ಯಾಲೆಂಡರ್',
    profile: 'ಪ್ರೊಫೈಲ್',
    settings: 'ಸೆಟ್ಟಿಂಗ್ಸ್',
    reports: 'ಬೆಳವಣಿಗೆ ವರದಿ',
    darkMode: 'ಡಾರ್ಕ್ ಮೋಡ್',
    language: 'ಭಾಷೆ',
    notifications: 'ಸೂಚನೆಗಳು',
    watering: 'ನೀರಾವರಿ',
    fertilizer: 'ಗೊಬ್ಬರ',
    harvest: 'ಕೊಯ್ಲು',
    signOut: 'ಸೈನ್ ಔಟ್',
    save: 'ಉಳಿಸಿ',
    cancel: 'ರದ್ದು',
    delete: 'ಅಳಿಸಿ',
    weather: 'ಹವಾಮಾನ',
    harvestCalc: 'ಕೊಯ್ಲು ಲೆಕ್ಕ',
  },
};

export function t(language: LanguageCode, key: TranslationKey): string {
  return translations[language]?.[key] ?? translations.en[key];
}
