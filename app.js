// =====================================================
//  MI PRIMER DINERO 💰
//  App de educación financiera para niños y adolescentes
// =====================================================

// ---------- Ayudantes ----------
const $ = (id) => document.getElementById(id);

function formatoPesos(cantidad) {
  return "$" + Number(cantidad).toLocaleString("es-MX", {
    minimumFractionDigits: 0,
    maximumFractionDigits: 2,
  });
}

function leerNumero(input) {
  const valor = parseFloat(input.value);
  return isNaN(valor) || valor < 0 ? 0 : valor;
}

function leerGuardado(clave, porDefecto) {
  try {
    const dato = localStorage.getItem(clave);
    return dato ? JSON.parse(dato) : porDefecto;
  } catch (e) {
    return porDefecto;
  }
}

function guardar(clave, valor) {
  try {
    localStorage.setItem(clave, JSON.stringify(valor));
  } catch (e) {
    // Si el navegador no deja guardar, la app sigue funcionando.
  }
}

// =====================================================
//  MENÚ DE ABAJO
// =====================================================
document.querySelectorAll(".menu-boton").forEach((boton) => {
  boton.addEventListener("click", () => {
    document.querySelectorAll(".menu-boton").forEach((b) => b.classList.remove("activo"));
    document.querySelectorAll(".pantalla").forEach((p) => p.classList.remove("activa"));
    boton.classList.add("activo");
    $(boton.dataset.pantalla).classList.add("activa");
    window.scrollTo({ top: 0, behavior: "smooth" });
  });
});

// =====================================================
//  PANTALLA 1: MI ALCANCÍA 🐷
// =====================================================
const inputRecibido = $("dinero-recibido");
const inputGastado = $("dinero-gastado");

function calcularAlcancia() {
  const recibido = leerNumero(inputRecibido);
  const gastado = leerNumero(inputGastado);
  const ahorro = recibido - gastado;
  const barra = $("ahorro-barra");
  const mensaje = $("ahorro-mensaje");

  barra.className = "barra-relleno";

  if (recibido === 0) {
    $("ahorro-cantidad").textContent = "$0";
    barra.style.width = "0%";
    mensaje.textContent = "Escribe tus números para empezar 👆";
    return;
  }

  if (ahorro < 0) {
    $("ahorro-cantidad").textContent = formatoPesos(0);
    barra.classList.add("rojo");
    mensaje.textContent = "😮 ¡Gastaste más de lo que te dieron! Revisa tus números.";
    return;
  }

  const porcentaje = (ahorro / recibido) * 100;
  $("ahorro-cantidad").textContent = formatoPesos(ahorro);
  barra.style.width = porcentaje + "%";

  if (ahorro === 0) {
    barra.classList.add("rojo");
    mensaje.textContent = "😟 Gastaste todo. ¡La próxima semana intenta guardar un poquito!";
  } else if (porcentaje > 30) {
    barra.classList.add("verde");
    mensaje.textContent = `🌟 ¡Muy bien! Ahorraste el ${Math.round(porcentaje)}% de tu dinero.`;
  } else {
    barra.classList.add("amarillo");
    mensaje.textContent = `👍 Ahorraste el ${Math.round(porcentaje)}%. ¡Intenta llegar a más del 30%!`;
  }
}

inputRecibido.addEventListener("input", calcularAlcancia);
inputGastado.addEventListener("input", calcularAlcancia);

// --- Historial de semanas ---
let semanas = leerGuardado("mpd_semanas", []);

function mostrarSemanas() {
  const lista = $("lista-semanas");
  lista.innerHTML = "";

  if (semanas.length === 0) {
    const li = document.createElement("li");
    li.className = "lista-vacia";
    li.textContent = "Todavía no guardas ninguna semana.";
    lista.appendChild(li);
  }

  // Las más nuevas primero
  semanas.slice().reverse().forEach((s, i) => {
    const li = document.createElement("li");
    const texto = document.createElement("span");
    texto.textContent = `Semana ${semanas.length - i} · ${s.fecha}`;
    const ahorro = document.createElement("strong");
    ahorro.textContent = "🐷 " + formatoPesos(s.ahorro);
    li.append(texto, ahorro);
    lista.appendChild(li);
  });

  const total = semanas.reduce((suma, s) => suma + s.ahorro, 0);
  $("total-ahorrado").textContent = formatoPesos(total);
  $("boton-borrar-historial").classList.toggle("oculto", semanas.length === 0);
}

function mostrarAviso(texto, esError) {
  const aviso = $("aviso-guardado");
  aviso.textContent = texto;
  aviso.classList.toggle("error", !!esError);
  clearTimeout(mostrarAviso.timer);
  mostrarAviso.timer = setTimeout(() => (aviso.textContent = ""), 3000);
}

$("boton-guardar-semana").addEventListener("click", () => {
  const recibido = leerNumero(inputRecibido);
  const gastado = leerNumero(inputGastado);

  if (recibido === 0) {
    mostrarAviso("✋ Primero escribe cuánto dinero te dieron.", true);
    return;
  }
  if (gastado > recibido) {
    mostrarAviso("✋ Lo que gastaste no puede ser más de lo que te dieron.", true);
    return;
  }

  semanas.push({
    fecha: new Date().toLocaleDateString("es-MX", { day: "numeric", month: "short" }),
    recibido,
    gastado,
    ahorro: recibido - gastado,
  });
  guardar("mpd_semanas", semanas);
  mostrarSemanas();
  mostrarAviso("✅ ¡Semana guardada!");

  inputRecibido.value = "";
  inputGastado.value = "";
  calcularAlcancia();
});

$("boton-borrar-historial").addEventListener("click", () => {
  if (confirm("¿Seguro que quieres borrar todas tus semanas?")) {
    semanas = [];
    guardar("mpd_semanas", semanas);
    mostrarSemanas();
  }
});

mostrarSemanas();

// =====================================================
//  PANTALLA 2: ¿NECESITO O QUIERO? 🤔
// =====================================================
const OBJETOS = [
  { nombre: "Tenis nuevos", emoji: "👟", respuesta: "quiero",
    porque: "Si tus tenis todavía sirven, unos nuevos son un gusto, no una necesidad." },
  { nombre: "Comida", emoji: "🍎", respuesta: "necesito",
    porque: "Tu cuerpo necesita comida para crecer y tener energía." },
  { nombre: "Videojuego", emoji: "🎮", respuesta: "quiero",
    porque: "Es divertido, pero puedes vivir bien sin él." },
  { nombre: "Útiles escolares", emoji: "✏️", respuesta: "necesito",
    porque: "Los necesitas para estudiar y aprender en la escuela." },
  { nombre: "Dulces", emoji: "🍬", respuesta: "quiero",
    porque: "Son ricos, pero tu cuerpo no los necesita." },
  { nombre: "Ropa para el frío", emoji: "🧥", respuesta: "necesito",
    porque: "Te protege del frío y te ayuda a no enfermarte." },
  { nombre: "Audífonos", emoji: "🎧", respuesta: "quiero",
    porque: "Son padres para oír música, pero no los necesitas para vivir." },
  { nombre: "Agua", emoji: "💧", respuesta: "necesito",
    porque: "Sin agua no podemos vivir. ¡Es lo más importante!" },
  { nombre: "Juguete", emoji: "🧸", respuesta: "quiero",
    porque: "Es divertido, pero es un gusto, no algo que te haga falta." },
  { nombre: "Mochila", emoji: "🎒", respuesta: "necesito",
    porque: "La necesitas para llevar tus útiles a la escuela." },
];

let rondas = [];
let rondaActual = 0;
let puntos = 0;

function revolver(lista) {
  const copia = lista.slice();
  for (let i = copia.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copia[i], copia[j]] = [copia[j], copia[i]];
  }
  return copia;
}

function empezarJuego() {
  rondas = revolver(OBJETOS);
  rondaActual = 0;
  puntos = 0;
  $("juego-inicio").classList.add("oculto");
  $("juego-final").classList.add("oculto");
  $("juego-ronda").classList.remove("oculto");
  mostrarRonda();
}

function mostrarRonda() {
  const objeto = rondas[rondaActual];
  $("juego-numero").textContent = `Ronda ${rondaActual + 1} de ${rondas.length}`;
  $("juego-puntos").textContent = `⭐ ${puntos} puntos`;
  $("objeto-emoji").textContent = objeto.emoji;
  $("objeto-nombre").textContent = objeto.nombre;
  $("juego-respuesta").classList.add("oculto");
  $("boton-necesito").disabled = false;
  $("boton-quiero").disabled = false;
}

function responder(eleccion) {
  const objeto = rondas[rondaActual];
  const acerto = eleccion === objeto.respuesta;
  const caja = $("juego-respuesta");

  $("boton-necesito").disabled = true;
  $("boton-quiero").disabled = true;

  if (acerto) {
    puntos += 10;
    $("respuesta-titulo").textContent = "🎉 ¡Correcto! +10";
    $("respuesta-texto").textContent = objeto.porque;
    caja.className = "tarjeta respuesta bien";
  } else {
    const correcta = objeto.respuesta === "necesito" ? "NECESITO" : "QUIERO";
    $("respuesta-titulo").textContent = `🤔 Era: ${correcta}`;
    $("respuesta-texto").textContent = objeto.porque;
    caja.className = "tarjeta respuesta mal";
  }

  $("juego-puntos").textContent = `⭐ ${puntos} puntos`;
  $("boton-siguiente").textContent =
    rondaActual === rondas.length - 1 ? "🏁 Ver mi puntaje" : "➡️ Siguiente";
  caja.classList.remove("oculto");
  caja.scrollIntoView({ behavior: "smooth", block: "nearest" });
}

function siguienteRonda() {
  rondaActual++;
  if (rondaActual < rondas.length) {
    mostrarRonda();
  } else {
    terminarJuego();
  }
}

function terminarJuego() {
  $("juego-ronda").classList.add("oculto");
  $("juego-final").classList.remove("oculto");
  $("final-puntos").textContent = `${puntos} de 100`;

  if (puntos > 70) {
    $("final-emoji").textContent = "🏆";
    $("final-mensaje").textContent = "¡Eres un experto en dinero!";
  } else {
    $("final-emoji").textContent = "🌱";
    $("final-mensaje").textContent = "¡Vas aprendiendo, sigue así!";
  }
  window.scrollTo({ top: 0, behavior: "smooth" });
}

$("boton-empezar-juego").addEventListener("click", empezarJuego);
$("boton-reiniciar-juego").addEventListener("click", empezarJuego);
$("boton-necesito").addEventListener("click", () => responder("necesito"));
$("boton-quiero").addEventListener("click", () => responder("quiero"));
$("boton-siguiente").addEventListener("click", siguienteRonda);

// =====================================================
//  PANTALLA 3: MI RETO DE AHORRO 🎯
// =====================================================
const inputMetaNombre = $("meta-nombre");
const inputMetaCosto = $("meta-costo");
const inputMetaSemanal = $("meta-semanal");

let reto = leerGuardado("mpd_reto", { nombre: "", costo: "", semanal: "", ahorrado: 0 });

// Llenar los campos con lo que ya estaba guardado
inputMetaNombre.value = reto.nombre;
inputMetaCosto.value = reto.costo;
inputMetaSemanal.value = reto.semanal;

function guardarReto() {
  reto.nombre = inputMetaNombre.value.trim();
  reto.costo = inputMetaCosto.value;
  reto.semanal = inputMetaSemanal.value;
  guardar("mpd_reto", reto);
}

function calcularReto() {
  const nombre = inputMetaNombre.value.trim() || "tu meta";
  const costo = leerNumero(inputMetaCosto);
  const semanal = leerNumero(inputMetaSemanal);
  const ahorrado = reto.ahorrado;

  $("reto-titulo").textContent = `🎁 Para comprar: ${nombre}`;

  // Semanas totales que necesita
  if (costo > 0 && semanal > 0) {
    const semanasTotales = Math.ceil(costo / semanal);
    const falta = Math.max(costo - ahorrado, 0);
    const semanasFaltan = Math.ceil(falta / semanal);

    $("reto-semanas").textContent =
      semanasTotales === 1 ? "1 semana" : `${semanasTotales} semanas`;

    if (falta === 0) {
      $("reto-detalle").textContent = "¡Ya juntaste todo el dinero! 🥳";
    } else {
      const meses = (semanasFaltan / 4.3).toFixed(1);
      $("reto-detalle").textContent =
        `Ahorrando ${formatoPesos(semanal)} cada semana. ` +
        `Te faltan ${semanasFaltan} ${semanasFaltan === 1 ? "semana" : "semanas"}` +
        (semanasFaltan >= 5 ? ` (como ${meses} meses).` : ".");
    }
  } else {
    $("reto-semanas").textContent = "¿? semanas";
    $("reto-detalle").textContent = "Llena los datos de arriba 👆";
  }

  // Barra de progreso
  const porcentaje = costo > 0 ? Math.min((ahorrado / costo) * 100, 100) : 0;
  $("reto-barra").style.width = porcentaje + "%";
  $("reto-progreso").textContent =
    `Llevas ${formatoPesos(ahorrado)} de ${formatoPesos(costo)} (${Math.round(porcentaje)}%)`;

  // Mensaje motivador
  let mensaje;
  if (costo === 0 || semanal === 0) {
    mensaje = "💭 Todo gran sueño empieza con una meta.";
  } else if (porcentaje >= 100) {
    mensaje = `🏆 ¡LO LOGRASTE! Ya puedes comprar ${nombre}. ¡Qué orgullo!`;
  } else if (porcentaje >= 75) {
    mensaje = "🔥 ¡Ya casi! Estás muy cerca de tu meta.";
  } else if (porcentaje >= 50) {
    mensaje = "💪 ¡Ya vas a la mitad! No te rindas.";
  } else if (porcentaje >= 25) {
    mensaje = "🚀 ¡Vas muy bien! Cada peso cuenta.";
  } else if (porcentaje > 0) {
    mensaje = "🌱 ¡Ya empezaste! Lo más difícil es dar el primer paso.";
  } else {
    mensaje = "⭐ ¡Tú puedes! Cada semana que ahorres te acerca a tu meta.";
  }
  $("reto-mensaje").textContent = mensaje;

  const listo = costo > 0 && semanal > 0;
  $("boton-ahorre").disabled = !listo || porcentaje >= 100;
  $("boton-quitar").classList.toggle("oculto", ahorrado === 0);
  $("boton-nueva-meta").classList.toggle("oculto", !listo && ahorrado === 0);
}

[inputMetaNombre, inputMetaCosto, inputMetaSemanal].forEach((input) => {
  input.addEventListener("input", () => {
    guardarReto();
    calcularReto();
  });
});

$("boton-ahorre").addEventListener("click", () => {
  const semanal = leerNumero(inputMetaSemanal);
  const costo = leerNumero(inputMetaCosto);
  reto.ahorrado = Math.min(reto.ahorrado + semanal, costo);
  guardarReto();
  calcularReto();
});

$("boton-quitar").addEventListener("click", () => {
  const semanal = leerNumero(inputMetaSemanal);
  reto.ahorrado = Math.max(reto.ahorrado - semanal, 0);
  guardarReto();
  calcularReto();
});

$("boton-nueva-meta").addEventListener("click", () => {
  if (confirm("¿Quieres empezar una meta nueva? Se borrará la que tienes.")) {
    reto = { nombre: "", costo: "", semanal: "", ahorrado: 0 };
    inputMetaNombre.value = "";
    inputMetaCosto.value = "";
    inputMetaSemanal.value = "";
    guardar("mpd_reto", reto);
    calcularReto();
  }
});

calcularReto();
