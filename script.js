// Alias dal modulo Matter.js
const Engine = Matter.Engine,
      Render = Matter.Render,
      Runner = Matter.Runner,
      Bodies = Matter.Bodies,
      Composite = Matter.Composite,
      Mouse = Matter.Mouse,
      MouseConstraint = Matter.MouseConstraint;

// Crea il motore fisico
const engine = Engine.create();

// Calcola le dimensioni ottimali in base allo schermo
const container = document.getElementById('game-container');
let width = container.clientWidth;
let height = container.clientHeight;

// Limita la dimensione della "stanza"
const maxWidth = 900;
const maxHeight = 600;
if (width > maxWidth) width = maxWidth;
if (height > maxHeight) height = maxHeight;

// Crea il renderer
const render = Render.create({
    element: container,
    engine: engine,
    options: {
        width: width,
        height: height,
        wireframes: false, // Per mostrare i colori solidi
        background: 'transparent',
        pixelRatio: window.devicePixelRatio // Risoluzione più nitida
    }
});

// Aggiungi i muri (la "stanza")
const wallColor = '#334155';
const wallOptions = { 
    isStatic: true, 
    render: { fillStyle: wallColor },
    friction: 0.5,
    restitution: 0.2
};
const thickness = 60;

const ground = Bodies.rectangle(width/2, height + thickness/2 - 5, width + thickness * 2, thickness, wallOptions);
const ceiling = Bodies.rectangle(width/2, -thickness/2 + 5, width + thickness * 2, thickness, wallOptions);
const leftWall = Bodies.rectangle(-thickness/2 + 5, height/2, thickness, height + thickness * 2, wallOptions);
const rightWall = Bodies.rectangle(width + thickness/2 - 5, height/2, thickness, height + thickness * 2, wallOptions);

// Aggiungili al mondo
Composite.add(engine.world, [ground, ceiling, leftWall, rightWall]);

// Palette colori premium
const colors = ['#f43f5e', '#f97316', '#eab308', '#10b981', '#06b6d4', '#6366f1', '#d946ef'];

// Aggiungi oggetti interattivi nella stanza
const items = [];
const numItems = Math.min(width * height / 15000, 40); // Auto-bilancia numero oggetti in base a spazio disponibile

for (let i = 0; i < numItems; i++) {
    const size = 15 + Math.random() * 25;
    const x = width / 2 + (Math.random() * 200 - 100);
    const y = height / 2 + (Math.random() * 200 - 100);
    const color = colors[Math.floor(Math.random() * colors.length)];
    
    // Configurazione base stile e fisica oggetti 
    const itemOptions = {
        render: { 
            fillStyle: color, 
            strokeStyle: 'rgba(255,255,255,0.7)', 
            lineWidth: 2 
        },
        restitution: 0.8, // Rimbalzo
        friction: 0.005,
        density: 0.04
    };

    let item;
    const shapeType = Math.random();
    
    if (shapeType < 0.33) {
        // Cerchio
        item = Bodies.circle(x, y, size, itemOptions);
    } else if (shapeType < 0.66) {
        // Quadrato con angoli smussati (chamfer)
        itemOptions.chamfer = { radius: 8 };
        item = Bodies.rectangle(x, y, size * 1.8, size * 1.8, itemOptions);
    } else {
        // Poligono (es. esagono)
        item = Bodies.polygon(x, y, Math.floor(Math.random() * 3) + 5, size * 1.2, itemOptions);
    }
    
    items.push(item);
}

Composite.add(engine.world, items);

// Interazione con il mouse disabilitata come richiesto

// Avvia il render...
Render.run(render);

// ...e avvia il motore
const runner = Runner.create();
Runner.run(runner, engine);

// Gestione della Gravità
const gravities = [
    { x: 0, y: 1 },   // Giù
    { x: 1, y: 0 },   // Destra
    { x: 0, y: -1 },  // Su
    { x: -1, y: 0 }   // Sinistra
];

const directions = ['Giù ⬇️', 'Destra ➡️', 'Su ⬆️', 'Sinistra ⬅️'];
let currentGravityIndex = 0;

const gravityBtn = document.getElementById('gravity-btn');

gravityBtn.addEventListener('click', () => {
    // Passa alla prossima direzione
    currentGravityIndex = (currentGravityIndex + 1) % gravities.length;
    
    // Aggiorna vettore gravità nel mondo fisico
    const newGravity = gravities[currentGravityIndex];
    engine.gravity.x = newGravity.x;
    engine.gravity.y = newGravity.y;
    
    // Aggiorna testo del bottone
    gravityBtn.innerText = `Gravità: ${directions[currentGravityIndex]}`;
});
