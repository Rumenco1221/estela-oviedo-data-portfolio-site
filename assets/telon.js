// Dibuja un fondo de pantalla completa a menor resolución y lo estira: los colores son suaves y no se nota.
import * as THREE from "three";
export class Telon {
  constructor(material) {
    this.material = material; this.rt = new THREE.WebGLRenderTarget(4, 4, { type: THREE.HalfFloatType, depthBuffer: false });
    this.escena = new THREE.Scene(); this.camara = new THREE.Camera();
    const cuadro = new THREE.PlaneGeometry(2, 2), directo = new THREE.Mesh(cuadro, material); directo.frustumCulled = false; this.escena.add(directo);
    this.malla = new THREE.Mesh(cuadro, new THREE.ShaderMaterial({ uniforms: { t: { value: this.rt.texture } }, depthTest: false, depthWrite: false,
      vertexShader: "varying vec2 u;void main(){u=uv;gl_Position=vec4(position.xy,1.,1.);}", fragmentShader: "varying vec2 u;uniform sampler2D t;void main(){gl_FragColor=vec4(texture2D(t,u).rgb,1.);}" }));
    this.malla.frustumCulled = false; this.malla.renderOrder = -9;
  }
  medir(w, h, escala) { this.rt.setSize(Math.max(2, Math.round(w * escala)), Math.max(2, Math.round(h * escala))); }
  dibujar(render) { render.setRenderTarget(this.rt); render.render(this.escena, this.camara); render.setRenderTarget(null); }
}
