/*
 * The people on the "People Behind" page. This is the only file to edit.
 *
 * To add a person: copy one { ... } line, paste it in the right group, and change the text.
 *   { name: "Juan Dela Cruz", role: "Developer", photo: "juan.jpg" },
 *
 * To add a photo: put the picture in the public/people/ folder, then write its file name in `photo`.
 *   - Use .jpg, .png or .webp. iPhone .heic files don't work, so save them as .jpg first.
 *   - It is shown as a circle: a square picture with the face in the middle works best, 432 x 432 is enough.
 *   - With the background removed, the circle behind the person is yellow or mint.
 *   - No photo yet? Leave `photo` out. The person gets a painted ornament with their first letter.
 *   - Still seeing the painted ornament? The file name here must match exactly, capital letters too.
 *
 * People show in the same order as here.
 */
export type Person = { name: string; role: string; photo?: string };

type Group = {
  name: string;
  logo: { src: string; width: number; height: number };
  members: Person[];
};

export const GROUPS: Group[] = [
  {
    name: "Google Developer Groups on Campus UIC",
    logo: { src: "/logos/gdg.webp", width: 388, height: 160 },
    members: [
      {
        name: "Lemuel Abellana",
        role: "Developer",
        photo: "lemuel-abellana.webp",
      },
      {
        name: "Geoffrey Diapana",
        role: "Developer",
        photo: "geoffrey-diapana.webp",
      },
      {
        name: "Caleb Adriel Tingson",
        role: "Core Member",
        photo: "caleb-adriel-tingson.webp",
      },
      {
        name: "Bruce John Arevalo",
        role: "Core Member",
        photo: "bruce-john-arevalo.webp",
      },
      {
        name: "Szianzey Asesor",
        role: "Core Member",
        photo: "szianzey-asesor.webp",
      },
      {
        name: "Jefferson Laspiñas",
        role: "Core Member",
        photo: "jefferson-laspinas.webp",
      },
      { name: "Mark Cona", role: "Core Member", photo: "mark-cona.webp" },
      {
        name: "Jayce Bruce Nanual",
        role: "Core Member",
        photo: "jayce-bruce-nanual.webp",
      },
      {
        name: "Christian Jay Galorio",
        role: "Core Member",
        photo: "christian-jay-galorio.webp",
      },
      { name: "Karl De Mira", role: "Core Member", photo: "karl-de-mira.webp" },
      {
        name: "Lebron Fuentes",
        role: "Core Member",
        photo: "lebron-fuentes.webp",
      },
      { name: "Floyd Santos", role: "Core Member", photo: "floyd-santos.webp" },
      {
        name: "Nickey Juzmine Kasugai",
        role: "Core Member",
        photo: "nickey-juzmine-kasugai.webp",
      },
      {
        name: "Rafael Miguel Maniquiz",
        role: "Core Member",
        photo: "rafael-miguel-maniquiz.webp",
      },
      { name: "Angelo Gatan", role: "Core Member", photo: "angelo-gatan.webp" },
      {
        name: "Art Xenos Guadalquiver",
        role: "Core Member",
        photo: "art-xenos-guadalquiver.webp",
      },
      {
        name: "Gian Jedric Galagar",
        role: "Core Member",
        photo: "gian-jedric-galagar.webp",
      },
    ],
  },
  {
    name: "University Student Government",
    logo: { src: "/logos/usg.webp", width: 256, height: 256 },
    members: [
      { name: "Elle Butaslac", role: "President", photo: "elle-butaslac.webp" },
      {
        name: "Anne Sacopayo",
        role: "Internal Vice President",
        photo: "anne-sacopayo.webp",
      },
      {
        name: "Gabriel Lagura",
        role: "External Vice President",
        photo: "gabriel-lagura.webp",
      },
      {
        name: "Archell Aragon",
        role: "Secretary-General",
        photo: "archell-aragon.webp",
      },
      {
        name: "Rafael Gumia",
        role: "Assistant Secretary",
        photo: "rafael-gumia.webp",
      },
      { name: "Rhea Lumayag", role: "Treasurer", photo: "rhea-lumayag.webp" },
      { name: "Niña Bautista", role: "Auditor", photo: "nina-bautista.webp" },
      {
        name: "Bea Tablizo",
        role: "Business Manager (Main)",
        photo: "bea-tablizo.webp",
      },
      {
        name: "Jillian Edullantes",
        role: "Business Manager (Bonifacio)",
        photo: "jillian-edullantes.webp",
      },
      {
        name: "Jee Ann Marie Chatto",
        role: "Public Information Officer (Main)",
        photo: "jee-ann-marie-chatto.webp",
      },
      {
        name: "Chloe Capuyan",
        role: "Public Information Officer (Bonifacio)",
        photo: "chloe-capuyan.webp",
      },
    ],
  },
];
