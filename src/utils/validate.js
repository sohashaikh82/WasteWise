export const ALLOWED_DOMAINS=(import.meta.env?.VITE_ALLOWED_EMAIL_DOMAINS||'.edu,.ac.in,.edu.in,.ac.uk').split(',').map(s=>s.trim());
export const LIMITS={title:80,desc:500,location:60,name:60,message:500};
export const validEmail=e=>/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(e);
export const allowedDomain=(email,domains=ALLOWED_DOMAINS)=>domains.some(d=>email.trim().toLowerCase().endsWith(d));
export const strongPassword=p=>typeof p==='string'&&p.length>=8&&/[A-Za-z]/.test(p)&&/\d/.test(p);
export function validateRegistration(f,users=[],domains=ALLOWED_DOMAINS){
  if(!f.name?.trim()||!f.dept?.trim())return 'Please fill in all fields.';
  if(!validEmail(f.email||''))return 'Enter a valid email address.';
  if(!allowedDomain(f.email,domains))return `Use your college email (ending ${domains.join(' or ')}).`;
  if(users.some(u=>u.email===f.email.trim().toLowerCase()))return 'This email is already registered.';
  if(!strongPassword(f.password))return 'Password must be 8+ characters with letters and a number.';
  return null;
}
export function validateItem(f){
  const e={};
  if(f.title.trim().length<3)e.title='Enter a title (3+ characters)';
  if(f.desc.trim().length<10)e.desc='Describe the item (10+ characters)';
  if(!f.location.trim())e.location='Add a pickup location';
  return e;
}
export function validateImage(file,maxBytes=5*1024*1024){
  if(!/^image\/(png|jpe?g|webp|gif)$/.test(file.type))return 'Only PNG, JPG, WEBP or GIF images are allowed.';
  if(file.size>maxBytes)return 'Each image must be under 5 MB.';
  return null;
}
