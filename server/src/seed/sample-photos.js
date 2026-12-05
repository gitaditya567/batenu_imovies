// Demo photos (Unsplash licence, free to use). Saved locally with readable names by download-photos.js.
// Replace with the client's real listing photos before launch.
const unsplash = (id) => `https://images.unsplash.com/photo-${id}?auto=format&fit=crop&w=1600&q=80`;

export const SAMPLE_PHOTOS = {
  'sala-01.jpg': unsplash('1502672260266-1c1ef2d93688'),
  'sala-02.jpg': unsplash('1560448204-e02f11c3d0e2'),
  'sala-03.jpg': unsplash('1493809842364-78817add7ffb'),
  'sala-04.jpg': unsplash('1600607687939-ce8a6c25118c'),
  'sala-05.jpg': unsplash('1522708323590-d24dbb6b0267'),
  'cozinha-01.jpg': unsplash('1556911220-bff31c812dba'),
  'cozinha-02.jpg': unsplash('1484154218962-a197022b5858'),
  'cozinha-03.jpg': unsplash('1600566753190-17f0baa2a6c3'),
  'quarto-01.jpg': unsplash('1505691938895-1758d7feb511'),
  'quarto-02.jpg': unsplash('1615874959474-d609969a20ed'),
  'banheiro-01.jpg': unsplash('1552321554-5fefe8c9ef14'),
  'casa-01.jpg': unsplash('1600596542815-ffad4c1539a9'),
  'casa-02.jpg': unsplash('1600585154340-be6161a56a0c'),
  'casa-03.jpg': unsplash('1512917774080-9991f1c4c750'),
  'casa-04.jpg': unsplash('1564013799919-ab600027ffc6'),
  'casa-05.jpg': unsplash('1613490493576-7fde63acd811'),
  'casa-06.jpg': unsplash('1568605114967-8130f3a36994'),
  'casa-07.jpg': unsplash('1580587771525-78b9dba3b914'),
  'casa-08.jpg': unsplash('1570129477492-45c003edd2be'),
  'predio-01.jpg': unsplash('1545324418-cc1a3fa10c00'),
  'predio-02.jpg': unsplash('1460317442991-0ec209397118'),
  'escritorio-01.jpg': unsplash('1486406146926-c627a92ad1ab'),
  'escritorio-02.jpg': unsplash('1497366216548-37526070297c'),
  'terreno-01.jpg': unsplash('1500382017468-9049fed747ef'),
};

// Images used by the website itself (hero, login), saved into client/public/images
export const SITE_PHOTOS = {
  // Home hero background: Ponte Estaiada and the São Paulo skyline. Wikimedia Commons, CC BY 2.0,
  // photo by Palácio do Planalto. The credit is shown in the hero (licence requirement).
  'home-hero-sao-paulo.jpg': 'https://upload.wikimedia.org/wikipedia/commons/a/a7/Ponte_Estaiada_e_CENU.jpg',
  'home-casa-com-piscina.jpg': SAMPLE_PHOTOS['casa-01.jpg'],
  'login-fachada.jpg': SAMPLE_PHOTOS['casa-02.jpg'],
};
