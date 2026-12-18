import { useState, useRef } from 'react';
import { privacyLinks, regions } from './content.js';
const fields = [
  { name: 'fullName', autoComplete: 'name' },
  { name: 'company', autoComplete: 'organization' },
  { name: 'position', autoComplete: 'organization-title' },
  { name: 'project', autoComplete: 'off' },
  { name: 'email', autoComplete: 'email', type: 'email' },
  { name: 'phone', autoComplete: 'tel', type: 'tel' },
];
function Application({ language, t, children }) {
  const [regionId, setRegionId] = useState('');
  const [country, setCountry] = useState('');
  const [values, setValues] = useState({});
  const [consent, setConsent] = useState(false);
  const [marketing, setMarketing] = useState(false);
  const [errors, setErrors] = useState({});
  const [unavailable, setUnavailable] = useState(false);
  const formRef = useRef(null);
  const region = regions.find(item => item.id === regionId);
  const countryNames = new Intl.DisplayNames(language, { type: 'region' });
  const sortNames = new Intl.Collator(language);
  const countries = (region?.countries ?? []).map(code => [code, countryNames.of(code)])
    .sort((a, b) => sortNames.compare(a[1], b[1]));

  function clearStatus(...names) {
    setUnavailable(false);
    setErrors(current => {
      const next = { ...current };
      for (const name of names) delete next[name];
      return next;
    });
  }

  function selectRegion(id) {
    setRegionId(id);
    setCountry('');
    clearStatus('region', 'country');
  }

  function submit(event) {
    event.preventDefault();
    const next = {};

    if (!region) next.region = 'regionError';
    else if (!region.countries.includes(country)) next.country = 'countryError';

    for (const { name } of fields) {
      if (!values[name]?.trim()) next[name] = 'requiredError';
    }

    const email = values.email?.trim() ?? '';
    const phone = values.phone?.trim() ?? '';
    const phoneDigits = phone.replace(/\D/g, '').length;
    if (email && formRef.current.elements.email.validity.typeMismatch) next.email = 'emailError';
    if (phone && (!/^\+?[\d\s().-]+$/.test(phone) || phoneDigits < 7 || phoneDigits > 15)) {
      next.phone = 'phoneError';
    }
    if (!consent) next.consent = 'consentError';

    setErrors(next);
    const firstInvalid = Object.keys(next)[0];
    // No submission service is configured yet. Never confirm delivery on validation alone.
    setUnavailable(!firstInvalid);
    if (firstInvalid) formRef.current?.querySelector('[name="' + firstInvalid + '"]')?.focus();
  }

  return (
    <section className="apply section" id="regions" aria-labelledby="apply-title">
      <div className="wrap">
        <div className="apply-intro section-heading">
          <p className="kicker">{t.formLabel}</p>
          <h2 id="apply-title">{t.formMain} <em>{t.formEmphasis}</em></h2>
        </div>
        <form className="apply-form glass-panel" ref={formRef} onSubmit={submit} onChange={() => setUnavailable(false)} noValidate>
          {children}
          <fieldset className="region-field" aria-describedby={errors.region ? 'region-error' : undefined}>
            <legend>{t.chooseRegion}</legend>
            <div className="region-grid">
              {regions.map((item, index) => (
                <label key={item.id} className={'region-card region-' + index}>
                  <input type="radio" name="region" value={item.id} checked={regionId === item.id}
                    onChange={() => selectRegion(item.id)} required />
                  <span className="region-art" aria-hidden="true" />
                  <span className="region-name">{item.labels[language]}</span>
                  <span className="region-indicator" aria-hidden="true" />
                </label>
              ))}
            </div>
            {errors.region && <span className="field-error" id="region-error">{t[errors.region]}</span>}
          </fieldset>
          <div className="form-fields">
            <label className="field country-field">
              {t.country}
              <select name="country" value={country} disabled={!region} required
                aria-invalid={Boolean(errors.country)}
                aria-describedby={errors.country ? 'country-error' : undefined}
                onChange={event => {
                  setCountry(event.target.value);
                  clearStatus('country');
                }}>
                <option value="">{region ? t.countryPrompt : t.regionPrompt}</option>
                {countries.map(([code, name]) => <option key={code} value={code}>{name}</option>)}
              </select>
              {errors.country && <span className="field-error" id="country-error">{t[errors.country]}</span>}
            </label>
            {fields.map(({ name, autoComplete, type = 'text' }, index) => (
              <label className="field" key={name}>
                {t.fields[index]}
                <input type={type} name={name} value={values[name] ?? ''} autoComplete={autoComplete} required
                  aria-invalid={Boolean(errors[name])}
                  aria-describedby={errors[name] ? name + '-error' : undefined}
                  onChange={event => {
                    setValues(current => ({ ...current, [name]: event.target.value }));
                    clearStatus(name);
                  }} />
                {errors[name] && <span className="field-error" id={name + '-error'}>{t[errors[name]]}</span>}
              </label>
            ))}
          </div>
          <div className="form-consents">
            <label>
              <input type="checkbox" name="consent" checked={consent} required
                aria-invalid={Boolean(errors.consent)} aria-describedby={errors.consent ? 'consent-error' : undefined}
                onChange={event => {
                  setConsent(event.target.checked);
                  clearStatus('consent');
                }} />
              <span>{t.consent}</span>
            </label>
            <a href={privacyLinks.policy} target="_blank" rel="noopener noreferrer">{t.policy}</a>
            {errors.consent && <span className="field-error" id="consent-error">{t[errors.consent]}</span>}
            <label>
              <input type="checkbox" name="marketing" checked={marketing} onChange={event => {
                setMarketing(event.target.checked);
                clearStatus('marketing');
              }} />
              <span>{t.marketing}</span>
            </label>
            <a href={privacyLinks.marketing} target="_blank" rel="noopener noreferrer">{t.marketingTerms}</a>
          </div>
          <div className="form-actions">
            <button type="submit" className="button button-primary">{t.action}</button>
            {unavailable && <p className="form-note" role="alert">{t.unavailable}</p>}
          </div>
        </form>
      </div>
    </section>
  );
}

export default Application;

