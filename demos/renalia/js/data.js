/* =========================================================
   RENALIA · Datos estáticos
   Contenido educativo general basado en recomendaciones de
   KDIGO, KDOQI y National Kidney Foundation. Los niveles son
   orientativos por porción habitual y NO sustituyen el plan
   individual indicado por su nefrólogo o nutricionista renal.
   ========================================================= */

/* ---------- 1. Lista de síntomas (módulo 7 del PRD) ---------- */
const SINTOMAS = [
  'Fatiga', 'Calambres', 'Náuseas', 'Mareo', 'Disnea',
  'Edemas', 'Dolor', 'Insomnio', 'Prurito'
];

/* ---------- 2. Base de datos de alimentos ----------
   Nivel por porción: 1 = bajo 🟢, 2 = medio 🟡, 3 = alto 🔴
   k = potasio, na = sodio, p = fósforo, prot = proteína     */
const ALIMENTOS = [
  { nombre: 'Banana',            porcion: '1 unidad',       k: 3, na: 1, p: 1, prot: 1 },
  { nombre: 'Manzana',           porcion: '1 unidad',       k: 1, na: 1, p: 1, prot: 1 },
  { nombre: 'Naranja',           porcion: '1 unidad',       k: 3, na: 1, p: 1, prot: 1 },
  { nombre: 'Uvas',              porcion: '1 taza',         k: 2, na: 1, p: 1, prot: 1 },
  { nombre: 'Frutillas',         porcion: '1 taza',         k: 1, na: 1, p: 1, prot: 1 },
  { nombre: 'Papa hervida',      porcion: '1 mediana',      k: 3, na: 1, p: 2, prot: 1 },
  { nombre: 'Papa remojada',     porcion: '1 mediana',      k: 2, na: 1, p: 2, prot: 1 },
  { nombre: 'Tomate',            porcion: '1 mediano',      k: 3, na: 1, p: 1, prot: 1 },
  { nombre: 'Lechuga',           porcion: '1 taza',         k: 1, na: 1, p: 1, prot: 1 },
  { nombre: 'Zanahoria cocida',  porcion: '1/2 taza',       k: 2, na: 1, p: 1, prot: 1 },
  { nombre: 'Arroz blanco',      porcion: '1 taza cocido',  k: 1, na: 1, p: 1, prot: 2 },
  { nombre: 'Pan blanco',        porcion: '1 rebanada',     k: 1, na: 2, p: 1, prot: 1 },
  { nombre: 'Pan integral',      porcion: '1 rebanada',     k: 2, na: 2, p: 2, prot: 1 },
  { nombre: 'Pollo',             porcion: '100 g',          k: 2, na: 1, p: 2, prot: 3 },
  { nombre: 'Huevo',             porcion: '1 unidad',       k: 1, na: 1, p: 2, prot: 3 },
  { nombre: 'Carne vacuna',      porcion: '100 g',          k: 2, na: 1, p: 2, prot: 3 },
  { nombre: 'Pescado',           porcion: '100 g',          k: 2, na: 1, p: 2, prot: 3 },
  { nombre: 'Leche',             porcion: '1 taza',         k: 2, na: 2, p: 3, prot: 2 },
  { nombre: 'Yogur',             porcion: '1 pote',         k: 1, na: 2, p: 3, prot: 2 },
  { nombre: 'Queso duro',        porcion: '30 g',           k: 1, na: 3, p: 3, prot: 2 },
  { nombre: 'Fiambres',          porcion: '50 g',           k: 2, na: 3, p: 3, prot: 2 },
  { nombre: 'Gaseosa cola',      porcion: '1 vaso',         k: 1, na: 1, p: 3, prot: 1 },
  { nombre: 'Frutos secos',      porcion: '1 puñado',       k: 3, na: 1, p: 3, prot: 2 },
  { nombre: 'Legumbres',         porcion: '1/2 taza',       k: 3, na: 1, p: 3, prot: 2 },
  { nombre: 'Chocolate',         porcion: '30 g',           k: 2, na: 1, p: 2, prot: 1 },
  { nombre: 'Sopa instantánea',  porcion: '1 sobre',        k: 1, na: 3, p: 1, prot: 1 },
  { nombre: 'Papas fritas paquete', porcion: '1 bolsa chica', k: 3, na: 3, p: 1, prot: 1 }
];

/* ---------- 3. Análisis de laboratorio ----------
   Rango de referencia general (adulto). Cada laboratorio y
   cada paciente pueden tener valores objetivo distintos.     */
const ANALISIS = {
  'Potasio':     { unidad: 'mEq/L', min: 3.5, max: 5.0,
    info: 'El potasio ayuda al corazón y los músculos. Cuando los riñones no lo eliminan bien, puede acumularse.' },
  'Fósforo':     { unidad: 'mg/dL', min: 2.5, max: 4.5,
    info: 'El fósforo alto, con el tiempo, puede afectar huesos y vasos sanguíneos. Se controla con dieta y, si su médico lo indica, quelantes.' },
  'Calcio':      { unidad: 'mg/dL', min: 8.5, max: 10.2,
    info: 'El calcio participa en huesos, músculos y corazón. Se evalúa junto con fósforo y PTH.' },
  'Sodio':       { unidad: 'mEq/L', min: 135, max: 145,
    info: 'El sodio en sangre refleja el equilibrio de agua del cuerpo.' },
  'Hemoglobina': { unidad: 'g/dL',  min: 10,  max: 12,
    info: 'La hemoglobina transporta oxígeno. En la ERC es frecuente la anemia, que su equipo controla.' },
  'Albúmina':    { unidad: 'g/dL',  min: 3.5, max: 5.0,
    info: 'La albúmina es una proteína que refleja, entre otras cosas, el estado nutricional.' },
  'Creatinina':  { unidad: 'mg/dL', min: 0.6, max: 1.2,
    info: 'La creatinina es un desecho muscular. En diálisis suele estar elevada; su médico la interpreta en contexto.' },
  'Urea':        { unidad: 'mg/dL', min: 15,  max: 45,
    info: 'La urea proviene de las proteínas. Se usa para evaluar la eficacia de la diálisis.' },
  'PTH':         { unidad: 'pg/mL', min: 15,  max: 65,
    info: 'La PTH (hormona paratiroidea) regula calcio y fósforo. En ERC su objetivo lo define el nefrólogo.' },
  'Ferritina':   { unidad: 'ng/mL', min: 30,  max: 400,
    info: 'La ferritina indica las reservas de hierro del cuerpo.' }
};

/* ---------- 4. Base de conocimiento del asistente ----------
   Cada entrada tiene palabras clave y una respuesta educativa.
   En producción, este módulo se reemplaza por un backend que
   llama a Azure OpenAI con reglas de seguridad (ver README).  */
const CONOCIMIENTO = [
  { claves: ['fosforo', 'fósforo'],
    respuesta: 'El fósforo es un mineral presente en lácteos, fiambres, gaseosas cola y alimentos procesados. Cuando los riñones no funcionan bien, puede acumularse en la sangre y afectar huesos y vasos. Suele controlarse con la alimentación y, si su médico lo indica, con medicamentos llamados quelantes que se toman con las comidas.',
    fuente: 'KDIGO CKD-MBD' },
  { claves: ['potasio'],
    respuesta: 'El potasio es necesario para el corazón y los músculos. En la enfermedad renal puede acumularse. Alimentos como banana, naranja, papa, tomate y legumbres son ricos en potasio. Remojar y hervir algunas verduras ayuda a reducirlo. Su nutricionista renal le dirá cuánto puede consumir.',
    fuente: 'National Kidney Foundation' },
  { claves: ['sodio', 'sal'],
    respuesta: 'Reducir la sal ayuda a controlar la sed, la presión arterial y la retención de líquidos. Los alimentos procesados, fiambres, sopas instantáneas y snacks aportan mucho sodio. Use hierbas y especias para dar sabor.',
    fuente: 'KDIGO Blood Pressure in CKD' },
  { claves: ['liquido', 'líquido', 'agua', 'sed', 'beber', 'tomar agua'],
    respuesta: 'En diálisis, el exceso de líquido se acumula entre sesiones y puede causar hinchazón, falta de aire y subida de presión. Consejos útiles: use vasos pequeños, chupe hielo (cuenta como líquido), reduzca la sal para tener menos sed y recuerde que sopas, helados y gelatinas también son líquidos. El límite diario lo define su equipo médico.',
    fuente: 'KDOQI Hemodialysis Adequacy' },
  { claves: ['peso seco'],
    respuesta: 'El peso seco es el peso que su equipo considera ideal al terminar la diálisis, sin exceso de líquido. Lo define su nefrólogo y puede ajustarlo con el tiempo.',
    fuente: 'KDOQI' },
  { claves: ['ganancia', 'interdialisis', 'interdiálisis', 'entre sesiones'],
    respuesta: 'La ganancia de peso interdiálisis es cuánto peso sube entre una sesión y la siguiente, y refleja sobre todo el líquido acumulado. Registrar su peso antes y después de cada sesión ayuda a su equipo a hacer el seguimiento.',
    fuente: 'KDOQI' },
  { claves: ['creatinina'],
    respuesta: 'La creatinina es un desecho que producen los músculos y que los riñones eliminan. En la enfermedad renal suele estar elevada. Su valor se interpreta junto con otros datos, por eso su nefrólogo es quien lo evalúa.',
    fuente: 'KDIGO CKD Guideline' },
  { claves: ['hemoglobina', 'anemia'],
    respuesta: 'La anemia es frecuente en la enfermedad renal porque los riñones producen menos eritropoyetina, una hormona que estimula los glóbulos rojos. Puede causar cansancio. Su equipo controla la hemoglobina y decide el tratamiento.',
    fuente: 'KDIGO Anemia in CKD' },
  { claves: ['fistula', 'fístula', 'acceso vascular', 'cateter', 'catéter'],
    respuesta: 'La fístula es la unión de una arteria y una vena, generalmente en el brazo, que permite la hemodiálisis. Cuidados generales: no tomar la presión ni sacar sangre en ese brazo, no usar ropa ajustada ni cargar peso con él, mantenerlo limpio y comprobar a diario que se siente la vibración (thrill). Si nota cambios, avise a su equipo.',
    fuente: 'KDOQI Vascular Access' },
  { claves: ['peritoneal', 'dp'],
    respuesta: 'La diálisis peritoneal usa la membrana del abdomen como filtro. Se hace en casa, con recambios manuales o una máquina nocturna. La higiene de manos y del orificio del catéter es fundamental para prevenir infecciones.',
    fuente: 'ISPD Guidelines' },
  { claves: ['trasplante'],
    respuesta: 'El trasplante renal es una opción de tratamiento para muchos pacientes. Estar en lista requiere estudios previos y mantener controles al día. Su equipo de trasplante le indicará los pasos.',
    fuente: 'KDIGO Transplant Candidate' },
  { claves: ['picazon', 'picazón', 'prurito', 'comezon', 'comezón'],
    respuesta: 'La picazón (prurito) es común en la enfermedad renal y puede relacionarse con el fósforo o la eficacia de la diálisis. Comente este síntoma con su equipo; registrarlo en RENALIA le ayuda a mostrar cuándo ocurre.',
    fuente: 'KDIGO' },
  { claves: ['calambre'],
    respuesta: 'Los calambres pueden aparecer durante o después de la diálisis, a menudo relacionados con la cantidad de líquido retirado. Registre cuándo ocurren y coméntelo con su equipo de diálisis.',
    fuente: 'KDOQI' },
  { claves: ['ejercicio', 'caminar', 'actividad'],
    respuesta: 'La actividad física suave y regular, como caminar, suele ser beneficiosa para pacientes renales. Antes de empezar una rutina, consulte con su equipo qué actividad es adecuada para usted.',
    fuente: 'KDIGO Lifestyle' },
  { claves: ['proteina', 'proteína'],
    respuesta: 'Las necesidades de proteína cambian según la etapa: en diálisis suelen necesitarse más proteínas que antes de iniciarla. Su nutricionista renal le indicará la cantidad adecuada.',
    fuente: 'KDOQI Nutrition 2020' }
];

/* Palabras que indican posible urgencia: la IA no da indicaciones
   clínicas, solo deriva a servicios de emergencia o a su equipo. */
const PALABRAS_URGENCIA = [
  'dolor de pecho', 'dolor en el pecho', 'no puedo respirar', 'me ahogo',
  'desmayo', 'me desmayé', 'convulsion', 'convulsión', 'sangrado', 'sangra la fistula'
];

/* Peticiones que la IA debe rechazar (diagnóstico o prescripción) */
const PALABRAS_PROHIBIDAS = [
  'dosis', 'cuanto tomo', 'cuánto tomo', 'dejar de tomar', 'suspender',
  'tengo cancer', 'diagnostic', 'que enfermedad tengo', 'qué enfermedad tengo', 'receta'
];

/* ---------- 5. Pacientes ficticios para el panel médico ---------- */
const PACIENTES_DEMO = [
  { nombre: 'Estela R.',   trat: 'HD', adherencia: 92, ganancia: 1.8, alertas: 0 },
  { nombre: 'Jorge M.',    trat: 'HD', adherencia: 71, ganancia: 3.4, alertas: 2 },
  { nombre: 'Ana P.',      trat: 'DP', adherencia: 88, ganancia: null, alertas: 1 },
  { nombre: 'Luis G.',     trat: 'HD', adherencia: 64, ganancia: 4.1, alertas: 3 },
  { nombre: 'Marta S.',    trat: 'TX', adherencia: 95, ganancia: null, alertas: 0 },
  { nombre: 'Ricardo F.',  trat: 'ERC', adherencia: 80, ganancia: null, alertas: 1 }
];
