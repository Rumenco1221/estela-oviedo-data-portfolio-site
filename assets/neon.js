// Paleta compartida por la apertura y la escena: cinco neones que fluyen como tinta.
export const NEON = `
vec3 neon(float h){
  h=fract(h)*5.; vec3 a=vec3(.05,.85,1.),b=vec3(.22,.32,1.),c=vec3(.62,.2,1.),d=vec3(1.,.12,.62),e=vec3(1.,.52,.12);
  vec3 r=mix(a,b,smoothstep(0.,1.,h)); r=mix(r,c,smoothstep(1.,2.,h)); r=mix(r,d,smoothstep(2.,3.,h)); r=mix(r,e,smoothstep(3.,4.,h)); return mix(r,a,smoothstep(4.,5.,h));
}`;
