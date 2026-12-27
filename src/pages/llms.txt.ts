import type { APIRoute } from 'astro';
import { clinic } from '../data.js';
import { treatments } from '../content/treatments.js';
import posts from '../content/blogs.json';
export const GET: APIRoute = ({ site }) => new Response(`# ${clinic.name}

> Dental clinic in Mogal Bazar, Munger, Bihar, India. Dentist: ${clinic.doctor}, BDS. Open Monday to Sunday, 10:30 AM to 7:00 PM. Phone and WhatsApp: ${clinic.phone}.

- Address: ${clinic.address}
- Landmark: beside Utkarsh Small Finance Bank and Jan Aushadhi Kendra
- Appointments: requested by phone or WhatsApp and confirmed by the clinic
- Name in Hindi: ${clinic.nameHindi}

## Clinic
- [Homepage](${new URL('/', site)})
- [${clinic.doctor}](${new URL('/dr-rohan-bharti/', site)})
- [हिन्दी](${new URL('/hi/', site)})

## Treatments
${treatments.map(t => `- [${t.pageTitle}](${new URL(`/treatments/${t.slug}/`, site)}): ${t.short}`).join('\n')}

## Patient guides
${posts.filter(p => p.published).map(p => `- [${p.title}](${new URL(`/blog/${p.slug}/`, site)}): ${p.description}`).join('\n')}
`, { headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
