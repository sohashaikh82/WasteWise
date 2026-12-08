import {describe,it,expect} from 'vitest';
import {validEmail,allowedDomain,strongPassword,validateRegistration,validateItem,validateImage} from './validate';
const ok={name:'Sneha',dept:'CS',email:'s@jspmrscoe.edu.in',password:'Passw0rd1'};
describe('validation',()=>{
  it('accepts .edu.in and .ac.in college emails',()=>{expect(allowedDomain('a@x.edu.in')).toBe(true);expect(allowedDomain('a@x.ac.in')).toBe(true);expect(allowedDomain('a@gmail.com')).toBe(false)});
  it('checks email format',()=>{expect(validEmail('bad')).toBe(false);expect(validEmail('a@b.co')).toBe(true)});
  it('requires a reasonably strong password',()=>{expect(strongPassword('short1')).toBe(false);expect(strongPassword('onlyletters')).toBe(false);expect(strongPassword('Passw0rd1')).toBe(true)});
  it('accepts a valid registration',()=>{expect(validateRegistration(ok,[])).toBeNull()});
  it('rejects duplicate and non-college emails',()=>{expect(validateRegistration(ok,[{email:ok.email}])).toBe('This email is already registered.');expect(validateRegistration({...ok,email:'a@gmail.com'},[])).toContain('college email')});
  it('validates listing fields',()=>{expect(Object.keys(validateItem({title:'a',desc:'short',location:''}))).toHaveLength(3);expect(validateItem({title:'Book',desc:'A useful textbook',location:'Library'})).toEqual({})});
  it('allows only small image files',()=>{expect(validateImage({type:'image/png',size:1000})).toBeNull();expect(validateImage({type:'application/pdf',size:1000})).toContain('Only');expect(validateImage({type:'image/png',size:9e6})).toContain('5 MB')});
});
