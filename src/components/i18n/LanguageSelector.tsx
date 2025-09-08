// components/i18n/LanguageSelector.tsx
import { useTranslation } from '@/hooks/useTranslation';
import { Button } from '@/components/ui/Button/Button';
import { Dropdown } from '@/components/ui/Dropdown/Dropdown';

export function LanguageSelector() {
  const { i18n, getAvailableLanguages, changeLanguage } = useTranslation();

  const languages = getAvailableLanguages();
  const currentLanguage = languages.find(lang => lang.code === i18n.language);

  const handleLanguageChange = async (languageCode: string) => {
    await changeLanguage(languageCode);
  };

  return (
    <Dropdown>
      <Dropdown.Trigger asChild>
        <Button variant="ghost" size="sm">
          <span className="mr-2">{currentLanguage?.flag}</span>
          <span className="hidden sm:inline">{currentLanguage?.name}</span>
          <span className="sm:hidden">{currentLanguage?.code.toUpperCase()}</span>
        </Button>
      </Dropdown.Trigger>

      <Dropdown.Content align="end">
        {languages.map((language) => (
          <Dropdown.Item
            key={language.code}
            onClick={() => handleLanguageChange(language.code)}
            className={`flex items-center space-x-3 ${
              i18n.language === language.code ? 'bg-blue-50' : ''
            }`}
          >
            <span>{language.flag}</span>
            <span>{language.name}</span>
            {i18n.language === language.code && (
              <span className="text-blue-600">✓</span>
            )}
          </Dropdown.Item>
        ))}
      </Dropdown.Content>
    </Dropdown>
  );
}