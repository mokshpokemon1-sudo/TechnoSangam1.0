import { ArrowRight, Compass, LayoutDashboard } from 'lucide-react';
import TechnoSangamMark from './brand/TechnoSangamMark';
import { LanguagePicker, useLanguage } from '../lib/language';

export type SelectedModule = 'operations' | 'visitor';

interface ModuleSelectionProps {
  selected: SelectedModule;
  onSelect: (module: SelectedModule) => void;
  onContinue: () => void;
}

export default function ModuleSelection({ selected, onSelect, onContinue }: ModuleSelectionProps) {
  const { t } = useLanguage();
  return (
    <main className="module-selection-page">
      <section className="module-selection-card" aria-labelledby="module-selection-title">
        <TechnoSangamMark className="module-selection-logo" />
        <LanguagePicker />
        <h1 id="module-selection-title">{t('Choose your workspace')}</h1>
        <p>{t('Select the module you want to open.')}</p>
        <fieldset className="module-selection-options">
          <legend className="sr-only">{t('Workspace')}</legend>
          <label className={selected === 'operations' ? 'is-selected' : ''}>
            <input type="radio" name="workspace" value="operations" checked={selected === 'operations'} onChange={() => onSelect('operations')} />
            <LayoutDashboard size={22} aria-hidden="true" />
            <strong>{t('Temple Operations')}</strong>
            <span>{t('Crowd Management, Safety & Temple Administration')}</span>
          </label>
          <label className={selected === 'visitor' ? 'is-selected' : ''}>
            <input type="radio" name="workspace" value="visitor" checked={selected === 'visitor'} onChange={() => onSelect('visitor')} />
            <Compass size={22} aria-hidden="true" />
            <strong>{t('Visitor & Devotee Guidance')}</strong>
            <span>{t('Darshan, Travel, Facilities & Pilgrim Assistance')}</span>
          </label>
        </fieldset>
        <button className="module-selection-continue" type="button" onClick={onContinue}>
          {t('Continue')} <ArrowRight size={17} aria-hidden="true" />
        </button>
      </section>
    </main>
  );
}
