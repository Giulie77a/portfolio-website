/** Your details live here. Change them once and the whole site follows. */
export const site = {
  firstName: 'Giulietta',
  lastName: 'Motolese',
  role: 'UI/UX designer',
  email: 'giuliettamotolese@gmail.com',
  // Save your CV as public/cv.pdf and the download buttons appear by themselves
  cv: { url: '/cv.pdf', filename: 'Giulietta-Motolese-CV.pdf' },
  // Leave a url empty and that link stays hidden
  socials: [
    { label: 'LinkedIn', url: 'https://www.linkedin.com/in/giuliettamotolese' },
    { label: 'Instagram', url: '' },
    { label: 'Behance', url: '' },
    { label: 'Dribbble', url: '' },
  ],
}

export const fullName = `${site.firstName} ${site.lastName}`
export const mailto = `mailto:${site.email}?subject=${encodeURIComponent(`Hi ${site.firstName}!`)}`
