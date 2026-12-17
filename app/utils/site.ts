/** Your details live here. Change them once and the whole site follows. */
export const site = {
  firstName: 'Giulietta',
  lastName: 'Motolese',
  role: 'UI/UX designer',
  // TODO: replace with the address you want visitors to write to
  email: 'hello@example.com',
  // Leave a url empty and that link stays hidden
  socials: [
    { label: 'LinkedIn', url: '' },
    { label: 'Instagram', url: '' },
    { label: 'Behance', url: '' },
    { label: 'Dribbble', url: '' },
  ],
}

export const fullName = `${site.firstName} ${site.lastName}`
export const mailto = `mailto:${site.email}?subject=${encodeURIComponent(`Hi ${site.firstName}!`)}`
