window.addEventListener('resize', () => initialize());

//PARAMETRI
const step = document.querySelector('#step'),
    angle = document.querySelector('#angle'),
    speed = document.querySelector('#speed'),
    particle = document.querySelector('#particle');

step.addEventListener('input', () => initialize());
angle.addEventListener('input', () => initialize());
speed.addEventListener('input', () => initialize());
particle.addEventListener('input', () => initialize());

//OPZIONI
const def = document.querySelector('#default'),
    atom = document.querySelector('#atom'),
    dice = document.querySelector('#random'),
    renderType = document.querySelector('#render');

def.addEventListener('click', () => {
    step.value = 8;
    angle.value = 4;
    speed.value = 40;
    initialize();
});
    
atom.addEventListener('click', () => {
    step.value = 2;
    angle.value = 360;
    speed.value = 293;
    initialize();
});

dice.addEventListener('click', () => {
    step.value = Math.ceil(Math.random() * 20); //tra 1 e 20
    angle.value = Math.floor(Math.random() * 358) + 2; //tra 2 e 360
    speed.value = Math.ceil(Math.random() * 6) * 20; //tra 20 e 120 (con 20 di distanza)
    initialize();
});

renderType.addEventListener('input', () => {
    trail = renderType.value == 'line';
    initialize();
});

const reload = document.querySelector('#reload');

reload.addEventListener('click', () => initialize());

const info = document.querySelector('.info'),
    openInfo = document.querySelector('#open-info'), 
    closeInfo = document.querySelector('#close-info'),
    quests = document.querySelector('.questions'),
    openQuests = document.querySelector('#open-quests');
    closeQuests = document.querySelector('#close-quests');

openInfo.addEventListener('click', () => {
    info.style.pointerEvents = (info.style.display == 'all') ? 'none' : 'all';
    info.style.opacity = (info.style.opacity == '1') ? 0 : 1;

    quests.style.pointerEvents = 'none';
    quests.style.opacity = 0;
});
closeInfo.addEventListener('click', () => {
    info.style.pointerEvents = 'none';
    info.style.opacity = 0;
});

openQuests.addEventListener('click', () => {
    quests.style.pointerEvents = (quests.style.display == 'all') ? 'none' : 'all';
    quests.style.opacity = (quests.style.opacity == '1') ? 0 : 1;

    info.style.pointerEvents = 'none';
    info.style.opacity = 0;
});
closeQuests.addEventListener('click', () => {
    quests.style.pointerEvents = 'none';
    quests.style.opacity = 0;
});

const questions = document.querySelectorAll('.questions>ol>li>span'),
    answers = document.querySelectorAll('.questions>ol>li>textarea'),
    questionsBtn = document.querySelectorAll('.questions>ol>li>button');

const correctAnswers = [
    'La traiettoria da 3 consente alla particella tre tipi di passi a 120° uno dall’altro, lo spazio del moto è un reticolo triangolare e l’aspetto della traiettoria dopo un po’ è data dalla sovrapposizione di segmenti che danno l’idea di triangoli equilateri sovrapposti uno sopra l’altro, anche se non sono tutti completi. Con la traiettoria da 6 si formano delle figure esagonali, che sovrapponendosi tra loro danno l’impressione di formare dei triangoli. Il reticolo di moto però, cioè lo spazio di moto della particella, resta pur sempre esagonale. Con la traiettoria da 4, la particella si muove su un reticolo quadrato e con 8 su un reticolo ottagonale formando figure che ricordano i quadrati e gli ottagoni.',
    'È più complicato comprendere il reticolo su cui si muove una particella quando il caso può scegliere tra un numero di direzioni elevato e la particella, avendo più direzioni possibili da seguire, dà l\'idea di seguire un movimento più casuale e disordinato.',
    'Il passo è un fattore di scala perciò si dimezza lo spostamento totale della particella dal punto di partenza.',
    'Quando la temperatura raggiunge gli 0K, la particella rimane ferma e non compie nessun movimento. Questo succederebbe anche nel mondo reale!',
    'All’aumentare della temperatura aumenta la velocità della particella.',
    'Diventa una passeggiata casuale unidimensionale perché gli unici angoli in cui la particella può muoversi sono 0° e 180°, e quindi si muoverà su una linea retta.',
    'La particella, se si limita il moto ad un area di piano specifica, probabilmente, passerebbe più frequentemente per le posizioni in cui è già passata. L’urto elastico con una parete fa invertire la componente della velocità normale alla parete e lascia inalterata la componente parallela.'
];

questionsBtn.forEach(button => {
    button.addEventListener('click', () => {
        const questionNumber = button.id.charAt(button.id.length - 1);

        if (answers[questionNumber].value != '') {
            openPopup(questionNumber);
        } else {
            alert('La risposta non può essere vuota.');
        }
    });
});

let popup;
function openPopup(questionNumber) {
    popup = document.createElement('div');
    popup.className = 'popup';
    popup.innerHTML =
    `
        <div class="popup-question" style="margin-top: 10px;">
            <h3>${questions[questionNumber].innerHTML}</h3>
        </div>
        <div class="popup-answer">
            <div class="given">
                <span>La tua risposta:</span>
                ${answers[questionNumber].value}
            </div>
            <hr>
            <div class="correct">
                <span>Risposta corretta:</span>
                ${correctAnswers[questionNumber]}
            </div>
        </div>
        <i class="fa-solid fa-xmark fa-lg" id="close-popup" onclick="closePopup()"></i>
    `;
    document.querySelector('body').appendChild(popup);
}

function closePopup() {
    popup.remove();
}

const pauseBtn = document.querySelector('#pause');
let paused = false;

pauseBtn.addEventListener('click', () => {
    paused = !paused;
    document.querySelector('#pause-icon').classList.toggle('fa-play');
});

let xdata_raw = [], ydata_raw = [], xdata = [], ydata = [];
let horLabels = [], pixels = 100;

let chart;

let particles = [], particlesAmount = 1, trail = true;
function setup() {
    initialize();
    for (let i = 0; i < particles.length; i++) {
        particles[i].render(trail, particles.length);
    }
}

function draw() {
    if (!trail && !paused) { clear(); }

    if (!paused) {
        for (let i = 0; i < particles.length; i++) {
            particles[i].update(trail, particles.length);
        }

        frameRate((speed.value == 20) ? 30 : 60); //if the temp is 20K lower the framerate

        if (speed.value == 0) {
            strokeWeight(6);
            point(window.innerWidth / 2, window.innerHeight / 2);
        }
    
        //refresh xdata
        xdata_raw = [], ydata_raw = [];
        xdata = [], ydata = [];
    
        //init
        for (let i = 0; i < window.innerWidth / pixels; i++) {
            xdata.push(0);
            horLabels[i] = 0;
        }

        for (let i = 0; i < window.innerHeight / pixels; i++) { ydata.push(0); }
    
        for (let i = 0; i < particles.length; i++) {
            xdata_raw.push(particles[i].x);
            xdata[Math.round(xdata_raw[i] / pixels)] += 1;
    
            ydata_raw.push(particles[i].y);
            ydata[Math.round(ydata_raw[i] / pixels)] += 1;
        }
        console.log(xdata_raw);
        console.log(xdata);

        //!!! YDATA HAS LESS DATA THAN XDATA ON CHART

        /*
        eg:
        xdata_raw = [531, 419, 691] //iw: 1046
        xdata = [0, 0, 0, 0, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 0, 0, ..., 1, 0, 0, 0]

        */
    }
}

// function translate_to_middle_x(pos) { return pos - window.innerWidth / 2; }
// function translate_to_middle_y(pos) { return pos - window.innerHeight / 2; }

let spawn;
function initialize() {
    createCanvas(window.innerWidth, window.innerHeight);
    spawn = [window.innerWidth / 2, window.innerHeight / 2];
    particles = [];
    particlesAmount = particle.value;

    for (let i = 0; i < particlesAmount; i++) {
        particles[i] = new Particle(spawn[0], spawn[1], parseInt(step.value), parseInt(angle.value), parseInt(speed.value)); // pos(x, y), step, directions
    }

    paused = false;
    document.querySelector('#pause-icon').classList.remove('fa-play');

    xdata_raw = [];
    ydata_raw = [];
}