import { clinic, reviewedOn } from './data.js';
import { treatments } from './content/treatments.js';

const address = {
  '@type': 'PostalAddress', streetAddress: 'Ground Floor, D.N. Road, Mogal Bazar, Madhopur, Purabsarai',
  addressLocality: 'Munger', addressRegion: 'Bihar', postalCode: clinic.postalCode, addressCountry: 'IN'
};
export const doctorSchema = site => ({
  '@type': 'Person', '@id': new URL('/#doctor', site).href, name: clinic.doctor, alternateName: clinic.doctorHindi,
  url: new URL('/dr-rohan-bharti/', site).href, jobTitle: 'Dental Surgeon',
  image: new URL('/images/dr-rohan-bharti-portrait.webp', site).href,
  knowsAbout: ['Root canal treatment', 'Microendodontics', 'Cosmetic dentistry'],
  worksFor: { '@id': new URL('/#clinic', site).href },
  hasCredential: { '@type': 'EducationalOccupationalCredential', name: 'Bachelor of Dental Surgery (BDS)', credentialCategory: 'Degree' }
});
export const reviewSchema = site => ({
  lastReviewed: reviewedOn,
  reviewedBy: { '@type': 'Person', '@id': new URL('/#doctor', site).href, name: clinic.doctor, jobTitle: 'Dental Surgeon', url: new URL('/dr-rohan-bharti/', site).href }
});
export const clinicSchema = site => ({
  '@context': 'https://schema.org', '@type': 'Dentist', '@id': new URL('/#clinic', site).href,
  name: clinic.name, alternateName: clinic.nameHindi, url: site.href, telephone: '+916201049711',
  description: 'Dental clinic in Mogal Bazar, Munger, Bihar, offering dental consultations and treatment with Dr. Rohan Bharti, BDS.',
  hasMap: clinic.maps, sameAs: [clinic.maps], foundingDate: '2026-08',
  logo: new URL('/images/glass-tooth.webp', site).href,
  image: ['doctor-at-clinic', 'doctor-at-work-enhanced'].map(name => new URL(`/images/${name}.webp`, site).href),
  employee: doctorSchema(site),
  areaServed: { '@type': 'City', name: 'Munger' }, address,
  openingHoursSpecification: [{ '@type': 'OpeningHoursSpecification', dayOfWeek: ['Monday','Tuesday','Wednesday','Thursday','Friday','Saturday','Sunday'], opens: '10:30', closes: '19:00' }],
  hasOfferCatalog: { '@type': 'OfferCatalog', name: 'Dental treatments', itemListElement: treatments.map(t => ({ '@type': 'Offer', itemOffered: { '@type': 'Service', name: t.title, alternateName: t.hindiTitle ?? t.hindi, url: new URL(`/treatments/${t.slug}/`, site).href } })) }
});
export const faqSchema = faqs => ({
  '@context': 'https://schema.org', '@type': 'FAQPage',
  mainEntity: faqs.map(([name, text]) => ({ '@type': 'Question', name, acceptedAnswer: { '@type': 'Answer', text } }))
});
