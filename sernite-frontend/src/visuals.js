const image = (id, width = 1200) => `https://images.unsplash.com/${id}?auto=format&fit=crop&w=${width}&q=85`;

export const heroImages = [
  { src: image('photo-1568602471122-7832951cc4c5', 1000), alt: 'Smiling professional in a light studio portrait' },
  { src: image('photo-1580489944761-15a19d654956', 1000), alt: 'Smiling professional in a light studio portrait' },
];

export const serviceImages = {
  'web-development': image('photo-1498050108023-c5249f4df085', 900),
  'software-development': image('photo-1551288049-bebda4e38f71', 900),
  'mobile-app-development': image('photo-1512499617640-c74ae3a79d37', 900),
  'android-app-development': image('photo-1511707171634-5f897ff02aa9', 900),
  'ios-app-development': image('photo-1512499617640-c74ae3a79d37', 900),
  'cloud-computing': image('photo-1451187580459-43490279c0fa', 900),
  'ai-machine-learning': image('photo-1677442136019-21780ecad995', 900),
  'ui-ux-design': image('photo-1586717791821-3f44a563fa4c', 900),
  'ecommerce-development': image('photo-1556742049-0cfed4f6a45d', 900),
  'crm-erp-development': image('photo-1556761175-b413da4baf72', 900),
};

export const industryImages = [
  { title: 'Healthcare', image: image('photo-1576091160399-112ba8d25d1d', 900), line: 'Care, connected.' },
  { title: 'Education', image: image('photo-1509062522246-3755977927d7', 900), line: 'Learning without limits.' },
  { title: 'Retail & commerce', image: image('photo-1556742049-0cfed4f6a45d', 900), line: 'Better customer journeys.' },
  { title: 'Financial services', image: image('photo-1460925895917-afdab827c52f', 900), line: 'Clarity at every step.' },
  { title: 'Logistics', image: image('photo-1586528116311-ad8dd3c8310d', 900), line: 'Operations in motion.' },
  { title: 'Manufacturing', image: image('photo-1581091226825-a6a2a5aee158', 900), line: 'Smarter production.' },
];

export const editorialImages = [
  image('photo-1516321318423-f06f85e504b3', 1000),
  image('photo-1553877522-43269d4ea984', 1000),
  image('photo-1460925895917-afdab827c52f', 1000),
  image('photo-1497366754035-f200968a6e72', 1000),
];

export const pageImages = {
  'Industries we serve': image('photo-1486406146926-c627a92ad1ab'),
  'Case studies': image('photo-1552664730-d307ca884978'),
  'Our team': image('photo-1522071820081-009f0129c71c'),
  Careers: image('photo-1521737711867-e3b97375f902'),
};
