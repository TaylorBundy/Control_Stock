const plataforma = navigator.userAgent;
const presentacion = document.getElementById("presentation-th");
const btnGuardarMovimiento = document.querySelector("#saveMovement");
const cantidadMovimientos = document.querySelector("#cantMovimientos");
const btnBackup = document.querySelector("#quickBackup");
const LOGO_EMPRESA = "./Imagenes/logo.avif";

//btnBackup.addEventListener("click", realizarBackup);
btnBackup.addEventListener("click", abrirModalBackup);
let guardandoMovimiento = false;
let imagenExpandida = false;
let vistaActual;
let destino;
let elPeso;
let a = "";
let b = "";
let scrolll = "";
const inicios = 85;
const target = 20;
let final = "";
let modoLocal = false;
let archivoLocal = null;
//const TargetHeight = document.documentElement.offsetHeight - screen.height;
const TargetHeight = document.documentElement.offsetHeight - window.innerHeight;
let state = { products: [], movements: [], stock: [] };
const $ = (id) => document.getElementById(id);
const fmt = (n) =>
  Number(n || 0).toLocaleString("es-AR", { maximumFractionDigits: 3 });
const esc = (s) =>
  String(s ?? "").replace(
    /[&<>"']/g,
    (c) =>
      ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[
        c
      ],
  );
const API_BASE = (window.API_BASE || "").replace(/\/$/, "");
const apiUrl = (path) => API_BASE + path;

const modalBackupAuth = document.querySelector("#modalBackupAuth");
const formBackupAuth = document.querySelector("#formBackupAuth");

const backupUser = document.querySelector("#backupUser");
const backupPassword = document.querySelector("#backupPassword");

const backupAuthError = document.querySelector("#backupAuthError");
const btnConfirmarBackup = document.querySelector("#confirmarBackupAuth");

// Abrir modal
function abrirModalBackup() {
  formBackupAuth.reset();
  backupAuthError.textContent = "";

  modalBackupAuth.classList.add("active");

  backupUser.focus();
}

// Cerrar modal
function cerrarModalBackup() {
  modalBackupAuth.classList.remove("active");
  formBackupAuth.reset();
  backupAuthError.textContent = "";
}

// Eventos de cierre
document
  .querySelector("#cerrarBackupAuth")
  .addEventListener("click", cerrarModalBackup);

document
  .querySelector("#cancelarBackupAuth")
  .addEventListener("click", cerrarModalBackup);

// Abrir desde el botón principal
// document
//   .querySelector("#btnBackup")
//   .addEventListener("click", abrirModalBackup);

// Enviar credenciales y ejecutar backup
formBackupAuth.addEventListener("submit", async (e) => {
  e.preventDefault();

  backupAuthError.textContent = "";

  const usuario = backupUser.value.trim();
  const password = backupPassword.value;

  btnConfirmarBackup.disabled = true;
  btnConfirmarBackup.textContent = "Verificando...";

  try {
    const resultado = await api("/api/backup", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        usuario,
        password,
      }),
    });

    if (!resultado.ok) {
      throw new Error(resultado.error || "No se pudo realizar el backup.");
    }

    cerrarModalBackup();

    // alert(
    //   "Backup realizado correctamente.\n\n" +
    //     "Carpeta: " +
    //     resultado.backup.carpeta,
    // );
    toast(
      "Backup realizado correctamente en Google Drive.\n\n" +
        "Carpeta: " +
        resultado.backup.carpeta,
    );
  } catch (error) {
    console.error("Error en backup:", error);

    backupAuthError.textContent = error.message;
  } finally {
    btnConfirmarBackup.disabled = false;
    btnConfirmarBackup.innerHTML =
      '<i class="fa-solid fa-cloud-arrow-up"></i> Confirmar Backup';
  }
});

// Funcion que carga al cargar la pagina
document.addEventListener("DOMContentLoaded", iniciarAplicacion);

// evento del boton para exportar stock existente a PDF
$("btnExportarPDF").addEventListener("click", exportarStockPDF);

// evento del boton para exportar stock existente a PNG
$("btnExportarPNG").addEventListener("click", exportarStockPNG);

$("btnExportarAfiche").addEventListener("click", exportarAfichePNG);

// Funcion para hacer backup manualmente en googleDrive ejecutado desde el boton
async function realizarBackup() {
  //const btnBackup = document.querySelector("#quickBackup");

  try {
    // Evitar múltiples ejecuciones simultáneas
    if (btnBackup) {
      btnBackup.disabled = true;
      btnBackup.title = "Realizando backup en GoogleDrive. Espere.!";
      btnBackup.classList.add("btnBackupWait");
      btnBackup.innerHTML = `<img class="agregar" src="./Imagenes/Iconos/backup_wait.avif" alt="Logo"/> Generando backup...`; //"Generando backup...";
    }

    // Solicitar backup al backend
    const resultado = await api("/api/backup", {
      method: "POST",
    });

    if (!resultado.ok) {
      throw new Error(resultado.error || "No se pudo realizar el backup.");
    }

    console.log("Backup realizado:", resultado.backup);

    // alert(
    //   "Backup realizado correctamente en Google Drive.\n\n" +
    //     "Carpeta: " +
    //     resultado.backup.carpeta,
    // );
    toast(
      "Backup realizado correctamente en Google Drive.\n\n" +
        "Carpeta: " +
        resultado.backup.carpeta,
    );
  } catch (error) {
    console.error("Error en backup:", error);

    alert("No se pudo realizar el backup.\n\n" + error.message);
  } finally {
    // Reactivar botón
    if (btnBackup) {
      btnBackup.disabled = false;
      btnBackup.title = "Realizar backup en GoogleDrive";
      btnBackup.classList.remove("btnBackupWait");
      btnBackup.innerHTML = `<img class="agregar" src="./Imagenes/Iconos/backup.avif" alt="Logo"/> Realizar Backup`; //"Realizar Backup";
    }
  }
}

// Funcion para mostrar mensajes personalizados
function mostrarModal({
  titulo = "Confirmar acción",
  contenido = "",
  confirmar = "Confirmar",
  cancelar = "Cancelar",
  tipo = "danger",
} = {}) {
  return new Promise((resolve) => {
    const modal = $("customModal");

    $("modalTitle").textContent = titulo;
    $("modalBody").innerHTML = contenido;
    //$("modalConfirm").textContent = confirmar;
    if (titulo.includes("movimiento")) {
      $("modalConfirm").title = "Eliminar movimiento";
    } else if (titulo.includes("producto")) {
      $("modalConfirm").title = "Eliminar producto";
    }
    $("modalConfirm").innerHTML =
      `<img class="agregar" src="./Imagenes/Iconos/confirmar.avif" alt="Logo"/> ${confirmar}`;
    $("modalCancel").innerHTML =
      `<img class="agregar" src="./Imagenes/Iconos/cancelar.avif" alt="Logo"/> ${cancelar}`; //cancelar;

    $("modalConfirm").className =
      tipo === "danger" ? "btn-danger" : "btn-primary";

    modal.classList.add("active");

    function cerrar(resultado) {
      modal.classList.remove("active");

      $("modalConfirm").removeEventListener("click", aceptar);
      $("modalCancel").removeEventListener("click", rechazar);
      $("modalClose").removeEventListener("click", rechazar);

      resolve(resultado);
    }

    function aceptar() {
      cerrar(true);
    }

    function rechazar() {
      cerrar(false);
    }

    $("modalConfirm").addEventListener("click", aceptar);
    $("modalCancel").addEventListener("click", rechazar);
    $("modalClose").addEventListener("click", rechazar);
  });
}

document
  .getElementById("archivo-json")
  .addEventListener("change", async (e) => {
    const archivo = e.target.files[0];

    if (!archivo) return;

    try {
      const texto = await archivo.text();

      const data = JSON.parse(texto);
      console.log(data);

      data.products ??= [];
      data.movements ??= [];
      data.photo_map ??= {};

      archivoLocal = data;
      modoLocal = true;

      await refresh();

      console.log("Archivo local cargado:", archivo.name);
    } catch (error) {
      alert("Error leyendo el archivo JSON: " + error.message);
    }
  });

async function volverOnline() {
  modoLocal = false;
  archivoLocal = null;

  await refresh();
}

// Funcion para iniciar aplicacion
function iniciarAplicacion() {
  vistaActual = "dashboard";
  cerrarImagenesAlScroll();
  if (plataforma.includes("Android")) {
    document.querySelector("#btnJSON").classList.add("hide");
    document.querySelector("#btnSERVER").classList.add("hide");
    document.querySelector("#btnExportarPDF").classList.add("hide");
    document.querySelector("#btnExportarPNG").classList.add("hide");
    document.querySelector("#btnExportarAfiche").classList.add("hide");
    document.querySelector(
      "body > div.shell > aside > div.brand > div.brand-icon > img",
    ).src = "./Imagenes/logo2.avif";
    document
      .querySelector("body > div.shell > aside > nav > button:nth-child(5)")
      .classList.add("hide");
  }
  creaTop(destino);
  creaBottom(destino);
  window.onscroll = function () {
    scrollFunction();
  };
}

// Funcion que se ejecuta al hacer scroll
window.onscroll = function () {
  scrollFunction();
};

//definimos la funcion que crea el boton de top para dispositivos moviles
function creaTop(contenedor) {
  document.querySelectorAll(".top").forEach((nodo) => nodo.remove());
  const laSeccion = document.getElementById(vistaActual);
  contenedor = laSeccion;
  if (contenedor === undefined) alert("No existe el bloque destino");
  else {
    var nodoTop = document.createElement("div");
    nodoTop.className = "top";
    contenedor.appendChild(nodoTop);
    var nodo1 = document.querySelector(".top");
    var nodoButton = document.createElement("button");
    nodoButton.id = "myBtn";
    nodoButton.title = "Click para subir";
    nodoButton.addEventListener("click", topFunction);
    nodo1.appendChild(nodoButton);
  }
}

//definimos la funcion que crea el boton de top para dispositivos moviles
function creaBottom(contenedor) {
  document.querySelectorAll(".bottom").forEach((nodo) => nodo.remove());
  const laSeccion = document.getElementById(vistaActual);
  contenedor = laSeccion;
  if (contenedor === undefined) alert("No existe el bloque destino");
  else {
    var nodoTop = document.createElement("div");
    nodoTop.className = "bottom";
    contenedor.appendChild(nodoTop);
    var nodo1 = document.querySelector(".bottom");
    var nodoButton = document.createElement("button");
    nodoButton.id = "myBtn2";
    nodoButton.title = "Click para bajar";
    nodoButton.addEventListener("click", bottomFunction);
    nodo1.appendChild(nodoButton);
  }
}

// When the user scrolls down 20px from the top of the document, show the button
function scrollFunction() {
  const mybutton = document.getElementById("myBtn");
  const topp = document.querySelector(".top");
  const mybutton2 = document.getElementById("myBtn2");
  const topp2 = document.querySelector(".bottom");
  if (document.body.scrollTop > 20 || document.documentElement.scrollTop > 20) {
    scrolll = window.scrollY;
    mybutton.style.display = "block";
    mybutton2.style.display = "block";
    if (isBottomOfPage()) {
      topp.style.bottom = 60 + "px";
      topp2.style.bottom = 20 + "px";
      mybutton2.style.display = "none";
    } else if (
      scrolll <=
      Math.max(document.documentElement.scrollHeight) - window.innerHeight
    ) {
      final = inicios - (TargetHeight - scrolll);
      if (final > target && final <= inicios) {
        topp.style.bottom = Math.max(target, final) + "px";
      } else {
        topp.style.bottom = 60 + "px";
      }
    }
  } else {
    mybutton.style.display = "none";
    mybutton2.style.display = "none";
  }

  //   if (isBottomOfPage()) {
  //     topp2.style.bottom = 20 + "px";
  //   } else if (
  //     scrolll <=
  //     Math.max(document.documentElement.scrollHeight) - window.innerHeight
  //   ) {
  //     final = inicios - (TargetHeight - scrolll);
  //     if (final > target && final <= inicios) {
  //       topp2.style.bottom = Math.max(target, final) + "px";
  //     } else {
  //       topp2.style.bottom = 20 + "px";
  //     }

  // } else {
  //   mybutton2.style.display = "none";
  // }
}

//funcion para determinar si llegamos al final de la pagina
function isBottomOfPage() {
  //return window.scrollY + window.innerHeight >= Math.round(document.documentElement.scrollHeight);
  return (
    window.scrollY + window.innerHeight >= document.documentElement.scrollHeight
  );
}

// When the user clicks on the button, scroll to the top of the document
function topFunction() {
  //const mybutton = document.getElementById("myBtn");
  //document.body.scrollTop = 0; // For Safari
  //document.documentElement.scrollTop = 0; // For Chrome, Firefox, IE and Opera
  if ("scrollTo" in window) {
    // Verifica si el navegador soporta scrollTo
    window.scrollTo({
      top: 0,
      behavior: "smooth",
    });
  } else {
    // Fallback para navegadores más antiguos
    let currentScroll =
      document.documentElement.scrollTop || document.body.scrollTop;
    if (currentScroll > 0) {
      window.requestAnimationFrame(topFunction);
      window.scrollTo(0, currentScroll - currentScroll / 8); // Efecto suave manual
    }
  }
}

// When the user clicks on the button, scroll to the bottom of the document
function bottomFunction() {
  const bottom = document.documentElement.scrollHeight;

  if ("scrollTo" in window) {
    window.scrollTo({
      top: bottom,
      behavior: "smooth",
    });
  } else {
    window.scrollTo(0, bottom);
  }
}

// Funcion para mostrar mensajes informativos en la parte inferior derecha
function toast(msg) {
  const t = $("toast");
  t.textContent = msg;
  t.classList.add("show");
  setTimeout(() => t.classList.remove("show"), 2600);
}

function photoSrc(path) {
  if (!path) return "";
  if (/^https?:\/\//i.test(path)) return path;
  if (path.startsWith("/uploads/")) return apiUrl(path);
  return new URL(path, document.baseURI).href;
}

function showProductPhoto(path) {
  const box = $("productPhotoPreview");
  if (path) {
    box.innerHTML = `<img src="${esc(photoSrc(path))}" alt="Fotografía del producto" onerror="this.parentElement.innerHTML='<span>Imagen no encontrada</span>'">`;
  } else {
    box.innerHTML = "<span>Sin fotografía</span>";
  }
}

function stockRows(data) {
  return data.products.map((p) => {
    const movimientos = data.movements.filter((m) => m.codigo === p.codigo);

    const ins = movimientos
      .filter((m) => m.tipo === "INGRESO")
      .reduce((a, m) => a + Number(m.cantidad), 0);

    const outs = movimientos
      .filter((m) => m.tipo === "SALIDA")
      .reduce((a, m) => a + Number(m.cantidad), 0);

    const stock = ins - outs;

    return {
      ...p,
      ingresos: ins,
      salidas: outs,
      stock: stock,
      stock_kg: stock * Number(p.peso || 0),
    };
  });
}

// Funcion principal que llama a la api
async function api(url, opts = {}) {
  // MODO LOCAL
  // if (modoLocal) {
  //   if (url === "/api/data") {
  //     return structuredClone(archivoLocal);
  //   }

  //   throw Error("Esta operación todavía no está disponible en modo local");
  // }
  // if (modoLocal) {
  //   if (url === "/api/data") {
  //     const data = structuredClone(archivoLocal);

  //     data.products ??= [];
  //     data.movements ??= [];
  //     data.photo_map ??= {};
  //     data.stock ??= [];
  //     console.log(data);

  //     return data;
  //   }

  //   throw Error("Esta operación todavía no está disponible en modo local");
  // }
  if (modoLocal) {
    if (url === "/api/data") {
      const data = structuredClone(archivoLocal);

      data.products ??= [];
      data.movements ??= [];
      data.photo_map ??= {};

      data.stock = stockRows(data);

      return data;
    }

    throw Error("Esta operación todavía no está disponible en modo local");
  }

  // MODO ONLINE (funcionamiento actual)
  const r = await fetch(apiUrl(url), {
    headers: {
      "Content-Type": "application/json",
      ...(opts.headers || {}),
    },
    ...opts,
  });

  let d = {};

  try {
    d = await r.json();
    console.log(d);
  } catch {}

  if (!r.ok) throw Error(d.error || "Error de servidor");

  return d;
}

async function refresh() {
  state = await api("/api/data");
  render();
}

// Funcion para exportar stock existente a pdf
async function exportarStockPDF() {
  // Solo productos con stock positivo
  const productos = state.stock.filter((p) => Number(p.stock) > 0);

  if (!productos.length) {
    alert("No hay productos con stock positivo para exportar.");
    return;
  }

  // Agrupar por marca
  const grupos = {};

  productos.forEach((p) => {
    const marca = p.marca || "Sin marca";

    if (!grupos[marca]) grupos[marca] = [];

    grupos[marca].push(p);
  });

  // Abrir ventana
  const ventana = window.open("", "_blank");

  if (!ventana) {
    alert("Permití las ventanas emergentes para exportar.");
    return;
  }

  const fecha = new Date().toLocaleString("es-AR");

  let contenido = `
    <!DOCTYPE html>
    <html lang="es">
    <head>
      <meta charset="UTF-8">
      <base href="${esc(document.baseURI)}">

      <title>Stock positivo - Planillas Marce</title>

      <style>

        @page {
          size: A4 portrait;
          margin: 10mm;
        }

        * {
          box-sizing: border-box;
        }

        body {
          font-family: Arial, sans-serif;
          color: #222;
          margin: 0;
          font-size: 11px;
        }

        .encabezado {
          text-align: center;
          margin-bottom: 20px;
          border-bottom: 2px solid #333;
          padding-bottom: 12px;
          position: relative;
        }

        .encabezado h1 {
          font-size: 22px;
          margin: 0 0 5px;
        }

        .encabezado p {
          color: #666;
          margin: 0;
        }

        .marca-titulo {
          background: #343a40;
          color: white;
          padding: 8px 12px;
          font-size: 14px;
          font-weight: bold;
          margin: 16px 0 10px;
          border-radius: 4px;
        }

        .contenedor-tarjetas {
          display: grid;
          grid-template-columns: repeat(2, 1fr);
          gap: 9px;
        }

        .tarjeta {
          display: flex;
          align-items: center;
          gap: 10px;
          border: 1px solid #ccc;
          border-radius: 7px;
          padding: 9px;
          min-height: 112px;
          break-inside: avoid;
          page-break-inside: avoid;
        }

        .imagen {
          width: 85px;
          min-width: 85px;
          height: 90px;
          display: flex;
          align-items: center;
          justify-content: center;
          border: 1px solid #ddd;
          border-radius: 5px;
          background: #fafafa;
        }

        .imagen img {
          max-width: 100%;
          max-height: 100%;
          object-fit: contain;
        }

        .sin-foto {
          display: none;
          color: #888;
          font-size: 10px;
          text-align: center;
        }

        .datos {
          flex: 1;
          min-width: 0;
        }

        .variedad {
          font-size: 13px;
          font-weight: bold;
          margin-bottom: 5px;
          overflow-wrap: anywhere;
        }

        .codigo {
          color: #666;
          font-size: 10px;
          margin-bottom: 7px;
        }

        .dato {
          margin: 3px 0;
          font-size: 10px;
        }

        .stock {
          background: #e7f4eb;
          color: #176b35;
          padding: 5px;
          border-radius: 4px;
          margin-top: 7px;
          font-weight: bold;
          font-size: 12px;
        }

        .resumen {
          border-top: 2px solid #333;
          margin-top: 20px;
          padding-top: 12px;
          font-size: 12px;
          font-weight: bold;
          line-height: 1.8;
        }

        @media print {
          body {
            -webkit-print-color-adjust: exact;
            print-color-adjust: exact;
          }
        }

      </style>
    </head>

    <body>

      <div class="encabezado">
        <!-- Logo empresa -->
        <div style="
          position:absolute;
          left:15px;
          top:50%;
          transform:translateY(-50%);
          width:110px;
          height:85px;
          display:flex;
          align-items:center;
          justify-content:center;
        ">
          <img
            src="${esc(LOGO_EMPRESA)}"
            style="
              max-width:100%;
              max-height:100%;
              object-fit:contain;
            "
          >
        </div>

        <div style="text-align:center">

          <h1 style="
            margin:0 0 8px;
            font-size:28px;
          ">
            STOCK EXISTENTE
          </h1>

          <div style="color:#666;font-size:14px">
            Yerbas - "Patria Grande" | ${fecha}
          </div>

        </div>
      </div>
  `;

  let totalProductos = 0;
  let totalStock = 0;

  // Recorrer marcas
  Object.entries(grupos).forEach(([marca, items]) => {
    contenido += `
      <div class="marca-titulo">
        ${esc(marca)} — ${items.length} productos
      </div>

      <div class="contenedor-tarjetas">
    `;

    items.forEach((p) => {
      const imagen = p.foto ? esc(photoSrc(p.foto)) : "";

      const peso = Number(p.peso || 0);
      console.log(peso);
      if (peso === 0.5) {
        elPeso = "500 Gramos";
      } else if (peso === 1) {
        elPeso = "1 Kilogramo";
      }
      console.log(elPeso);
      const stock = Number(p.stock || 0);

      contenido += `
        <div class="tarjeta">

          <div class="imagen">

            ${
              imagen
                ? `
                  <img
                    src="${imagen}"
                    alt="${esc(p.variedad)}"
                    onerror="
                      this.style.display='none';
                      this.nextElementSibling.style.display='flex';
                    "
                  >
                  <span class="sin-foto">Sin foto</span>
                `
                : `<span class="sin-foto" style="display:flex">
                     Sin foto
                   </span>`
            }

          </div>

          <div class="datos">

            <div class="variedad">
              ${esc(p.marca)} - ${esc(p.variedad)}
            </div>

            <div class="codigo">
              Código: ${esc(p.codigo)}
            </div>

            <div class="dato">
              Marca: ${esc(p.marca)}
            </div>

            <div class="dato">
              Presentación: ${esc(p.presentacion)}
            </div>

            <div class="dato" style="color: red; font-weight: bold; font-size: 13px;">
              Peso: ${elPeso}
            </div>

            <div class="stock">
              ${fmt(stock)} Unidades
            </div>

          </div>

        </div>
      `;

      totalProductos++;
      totalStock += stock;
    });

    contenido += `</div>`;
  });

  contenido += `
      <div class="resumen">
        Total de productos: ${totalProductos}<br>
        Stock total: ${fmt(totalStock)} unidades
      </div>

    </body>
    </html>
  `;

  ventana.document.write(contenido);
  ventana.document.close();

  // Esperar a que las imágenes estén listas
  const imagenes = Array.from(
    ventana.document.querySelectorAll(".tarjeta img"),
  );

  await Promise.all(imagenes.map((img) => img.decode().catch(() => {})));

  ventana.focus();
  ventana.print();
}

// Funcion para exportar stock existente a png
async function exportarStockPNG() {
  const productos = state.stock.filter((p) => Number(p.stock) > 0);

  if (!productos.length) {
    alert("No hay productos con stock positivo para exportar.");
    return;
  }

  // Cargar html2canvas si todavía no está disponible
  async function cargarHtml2Canvas() {
    if (window.html2canvas) return;

    await new Promise((resolve, reject) => {
      const script = document.createElement("script");

      script.src =
        "https://cdnjs.cloudflare.com/ajax/libs/html2canvas/1.4.1/html2canvas.min.js";

      script.onload = resolve;
      script.onerror = reject;

      document.head.appendChild(script);
    });
  }

  const btn = $("btnExportarPNG");

  try {
    if (btn) btn.disabled = true;

    await cargarHtml2Canvas();

    // Agrupar por marca
    const grupos = {};

    productos.forEach((p) => {
      const marca = p.marca || "Sin marca";

      if (!grupos[marca]) grupos[marca] = [];

      grupos[marca].push(p);
    });

    const fecha = new Date().toLocaleString("es-AR");

    // Crear contenedor temporal
    const contenedor = document.createElement("div");

    contenedor.style.cssText = `
      position: fixed;
      left: -15000px;
      top: 0;
      width: 1100px;
      background: #ffffff;
      color: #222;
      padding: 35px;
      font-family: Arial, sans-serif;
      z-index: -1;
    `;

    let html = `
      <div class="encabezado" style="text-align: center;
          margin-bottom: 20px;
          border-bottom: 2px solid #333;
          padding-bottom: 12px;
          position: relative;">
        <!-- Logo empresa -->
        <div style="
          position:absolute;
          left:15px;
          top:50%;
          transform:translateY(-50%);
          width:110px;
          height:85px;
          display:flex;
          align-items:center;
          justify-content:center;
        ">
          <img
            src="${esc(LOGO_EMPRESA)}"
            style="
              max-width:100%;
              max-height:100%;
              object-fit:contain;
            "
          >
        </div>

        <div style="text-align:center">

          <h1 style="
            margin:0 0 8px;
            font-size:28px;
          ">
            STOCK EXISTENTE
          </h1>

          <div style="color:#666;font-size:14px">
            Yerbas - "Patria Grande" | ${fecha}
          </div>

        </div>
      </div>
    `;

    let totalStock = 0;

    // Generar tarjetas
    Object.entries(grupos).forEach(([marca, items]) => {
      html += `
        <div style="
          background:#343a40;
          color:white;
          padding:12px 15px;
          margin:25px 0 12px;
          font-size:18px;
          font-weight:bold;
          border-radius:5px;
        ">
          ${esc(marca)}
          <span style="font-size:13px;font-weight:normal">
            — ${items.length} productos
          </span>
        </div>

        <div style="
          display:grid;
          grid-template-columns:repeat(2, 1fr);
          gap:12px;
        ">
      `;

      items.forEach((p) => {
        const imagen = p.foto ? esc(photoSrc(p.foto)) : "";

        const stock = Number(p.stock || 0);
        if (p.peso === 0.5) {
          elPeso = "500 Gramos";
        } else if (p.peso === 1) {
          elPeso = "1 Kilogramo";
        }

        totalStock += stock;

        html += `
          <div style="
            display:flex;
            align-items:center;
            gap:12px;
            min-height:145px;
            padding:12px;
            border:1px solid #ccc;
            border-radius:8px;
            background:#fff;
            box-sizing:border-box;
            break-inside:avoid;
          ">

            <div style="
              width:110px;
              min-width:110px;
              height:120px;
              display:flex;
              align-items:center;
              justify-content:center;
              border:1px solid #ddd;
              border-radius:6px;
              background:#fafafa;
            ">

              ${
                imagen
                  ? `
                    <img
                      src="${imagen}"
                      style="
                        max-width:100%;
                        max-height:100%;
                        object-fit:contain;
                      "
                      onerror="this.style.display='none'"
                    >
                  `
                  : `<span style="font-size:11px;color:#888">
                       Sin foto
                     </span>`
              }

            </div>

            <div style="flex:1;min-width:0">

              <div style="
                font-size:16px;
                font-weight:bold;
                margin-bottom:7px;
                overflow-wrap:anywhere;
              ">
                ${esc(p.marca)} - ${esc(p.variedad)}
              </div>

              <div style="font-size:12px;color:#666;margin-bottom:8px">
                Código: ${esc(p.codigo)}
              </div>

              <div style="font-size:12px;margin:4px 0">
                Marca: ${esc(p.marca)}
              </div>

              <div style="font-size:12px;margin:4px 0">
                Presentación: ${esc(p.presentacion)}
              </div>

              <div style="margin:4px 0;color: red; font-weight: bold; font-size: 13px;">
                Peso: ${elPeso}
              </div>

              <div style="
                background:#e7f4eb;
                color:#176b35;
                padding:7px;
                margin-top:9px;
                border-radius:5px;
                font-size:15px;
                font-weight:bold;
              ">
                ${fmt(stock)} Unidades
              </div>

            </div>

          </div>
        `;
      });

      html += `</div>`;
    });

    html += `
      <div style="
        border-top:2px solid #333;
        margin-top:30px;
        padding-top:15px;
        font-size:15px;
        font-weight:bold;
        line-height:1.8;
      ">
        Total de productos: ${productos.length}<br>
        Stock total: ${fmt(totalStock)} unidades
      </div>
    `;

    contenedor.innerHTML = html;

    document.body.appendChild(contenedor);

    // Esperar carga de imágenes
    const imagenes = Array.from(contenedor.querySelectorAll("img"));

    await Promise.all(
      imagenes.map((img) => {
        if (img.complete) {
          return img.decode?.().catch(() => {});
        }

        return new Promise((resolve) => {
          img.onload = resolve;
          img.onerror = resolve;
        });
      }),
    );

    // Generar imagen
    const canvas = await html2canvas(contenedor, {
      scale: 2,
      backgroundColor: "#ffffff",
      useCORS: true,
      allowTaint: false,
      logging: false,
    });

    // Descargar PNG
    const enlace = document.createElement("a");

    enlace.download = `stock_positivo_${new Date()
      .toISOString()
      .slice(0, 10)}.png`;

    enlace.href = canvas.toDataURL("image/png");

    enlace.click();

    // Limpiar
    contenedor.remove();
  } catch (error) {
    console.error("Error exportando PNG:", error);

    alert("No se pudo generar la imagen del stock.");
  } finally {
    if (btn) btn.disabled = false;
  }
}

async function exportarAfichePNG() {
  const productos = state.stock.filter((p) => Number(p.stock) > 0 && p.foto);

  if (!productos.length) {
    alert("No hay productos con stock positivo y fotografías.");
    return;
  }

  // Rutas de las imágenes
  const FONDO_AFICHE = "./Imagenes/fondo-afiche.avif";
  const ENCABEZADO_AFICHE = "./Imagenes/encabezado-afiche.avif";
  const LOGO_EMPRESA = "./Imagenes/logo3.avif";

  const btn = $("btnExportarAfiche");

  try {
    if (btn) btn.disabled = true;

    // Cargar html2canvas
    if (!window.html2canvas) {
      await new Promise((resolve, reject) => {
        const script = document.createElement("script");

        script.src =
          "https://cdnjs.cloudflare.com/ajax/libs/html2canvas/1.4.1/html2canvas.min.js";

        script.onload = resolve;
        script.onerror = reject;

        document.head.appendChild(script);
      });
    }

    const fecha = new Date().toLocaleDateString("es-AR");

    // Contenedor del afiche
    const afiche = document.createElement("div");

    // afiche.style.cssText = `
    //   position:fixed;
    //   left:-20000px;
    //   top:0;
    //   width:1080px;
    //   background:#f4f1e7;
    //   font-family:Arial,sans-serif;
    //   overflow:hidden;
    // `;
    afiche.style.cssText = `
      position:fixed;
      left:-20000px;
      top:0;
      width:1080px;
      background-color:#23452b;
      background-image:url("${FONDO_AFICHE}");
      background-size:cover;
      background-position:center center;
      background-repeat:no-repeat;
      font-family:Arial,sans-serif;
      overflow:hidden;
    `;

    // Encabezado
    let html = `

      <div style="
        position:relative;
        height:420px;
        overflow:hidden;
        display:flex;
        align-items:center;
        justify-content:center;
      ">

        <img
          src="${esc(ENCABEZADO_AFICHE)}"
          style="
            position:absolute;
            width:100%;
            height:100%;
            object-fit:cover;
            object-position:center;
          "
        >

        <div style="
          position:absolute;
          inset:0;
          background:rgba(0,35,10,.48);
        "></div>

        <div style="
          position:relative;
          z-index:2;
          text-align:center;
          color:white;
          padding:30px;
          width:100%;
          text-shadow:0 2px 6px #000;
        ">

          <img
            src="${esc(LOGO_EMPRESA)}"
            style="
              max-width:410px;
              max-height:220px;
              object-fit:contain;
              margin-bottom:20px;
            "
            onerror="this.style.display='none'"
          >

          <h1 style="
            font-size:42px;
            margin:5px 0;
            font-weight:900;
            letter-spacing:1px;
          ">
            VARIEDADES DE YERBA MATE
          </h1>

          <div style="
            font-size:34px;
            font-weight:bold;
            margin-top:12px;
            letter-spacing:3px;
          ">
            STOCK DISPONIBLE
          </div>

          <div style="
            font-size:34px;
            margin-top:15px;
          ">
            Temuco - Chile
          </div>

        </div>

      </div>

      <!-- Productos -->

      <div style="
        padding:20px;
        background:rgba(244,241,231,.35);
      ">

        <div style="
          text-align:center;
          font-size:23px;
          font-weight:bold;
          color:#24532e;
          margin-bottom:25px;
        ">
          NUESTROS PRODUCTOS
        </div>

        <div style="
          display:grid;
          grid-template-columns:repeat(4, 1fr);
          gap:8px;
        ">
    `;

    // Fotografías individuales
    //productos.forEach((p) => {
    productos.forEach((p, i) => {
      const rotacion = i % 2 === 0 ? -5 : 5;
      const imagen = photoSrc(p.foto);

      html += `

        <div style="
          height:245px;
          display:flex;
          align-items:center;
          justify-content:center;
          padding:5px;
          
          background: rgba(255,255,255,.2);
          backdrop-filter:blur(3px);
          border:1px solid #d9dfd1;
          border-radius:12px;
          box-sizing:border-box;
        ">

          <img class="afiche-producto"
            src="${esc(imagen)}"
            style="
              width:100%;
              height:100%;
              object-fit:contain;
              transform:rotate(${rotacion}deg);
            "
          >

        </div>

      `;
    });

    html += `

        </div>

        <div style="
          text-align:center;
          margin-top:30px;
          padding:15px;
          color:#486147;
          font-size:15px;
          font-weight:bold;
        ">
          PATRIA GRANDE · EXPORTACIONES E IMPORTACIONES
          <div style="font-size:12px;margin-top:8px">
            Actualizado: ${fecha}
          </div>
        </div>

      </div>
    `;

    afiche.innerHTML = html;

    document.body.appendChild(afiche);

    // Esperar todas las imágenes
    const imagenes = Array.from(afiche.querySelectorAll("img"));

    await Promise.all(
      imagenes.map((img) => {
        if (img.complete && img.naturalWidth > 0) {
          return img.decode?.().catch(() => {});
        }

        return new Promise((resolve) => {
          img.onload = resolve;
          img.onerror = resolve;
        });
      }),
    );

    // Renderizar PNG
    const canvas = await html2canvas(afiche, {
      scale: 2,
      backgroundColor: "#f4f1e7",
      useCORS: true,
      allowTaint: false,
      logging: false,
      width: 1080,
      windowWidth: 1080,
    });

    // Descargar
    const enlace = document.createElement("a");

    enlace.download = `Afiche_Stock_Yerbas_${new Date().toISOString().slice(0, 10)}.png`;

    enlace.href = canvas.toDataURL("image/png");

    enlace.click();

    afiche.remove();
  } catch (error) {
    console.error("Error generando afiche:", error);

    alert("No se pudo generar el afiche. Revisá las imágenes.");
  } finally {
    if (btn) btn.disabled = false;
  }
}

// Funcion que renderiza la vista principal
function render() {
  const s = state.stock || [];
  $("statProducts").textContent = state.products.length;
  $("statUnits").textContent = fmt(s.reduce((a, p) => a + p.stock, 0));
  $("statKg").textContent = fmt(s.reduce((a, p) => a + p.stock_kg, 0)) + " kg";
  $("statNegative").textContent = s.filter((p) => p.stock < 0).length;
  $("dashStock").innerHTML =
    s
      .slice(0, 8)
      .map(
        (p) =>
          `<tr><td>${esc(p.codigo)}</td><td>${esc(p.marca)}</td><td>${esc(p.variedad)}</td><td id="presentacion-td">${esc(p.presentacion)}</td><td class="${p.stock < 0 ? "negative" : ""}">${fmt(p.stock)}</td><td>${fmt(p.stock_kg)}</td></tr>`,
      )
      .join("") || empty(6);
  if (plataforma.includes("Android")) {
    $("dashStock").innerHTML =
      s
        .slice(0, 8)
        .map(
          (p) =>
            `<tr><td data-label="Código">${esc(p.codigo)}</td><td data-label="Marca">${esc(p.marca)}</td><td data-label="Variedad">${esc(p.variedad)}</td><td data-label="Presentación" id="presentacion-td">${esc(p.presentacion)}</td><td class="${p.stock < 0 ? "negative" : ""}" data-label="Stock">${fmt(p.stock)}</td><td data-label="Stock (kg)">${fmt(p.stock_kg)}</td></tr>`,
        )
        .join("") || empty(6);
    //presentacion.classList.add("hide");
    document
      .querySelectorAll("#presentation-th")
      .forEach((th) => th.classList.add("hide"));
    document
      .querySelectorAll("#presentacion-td")
      .forEach((td) => td.classList.add("hide"));
  }
  const recent = [...state.movements]
    .map((m, i) => ({ ...m, index: i }))
    .reverse()
    .slice(0, 6);
  $("dashMovements").innerHTML =
    recent
      .map(
        (m) =>
          `<tr><td data-label="Fecha">${esc(m.fecha)}</td><td data-label="Tipo">${typeBadge(m.tipo)}</td><td data-label="Código">${esc(m.codigo)}</td><td title="Nombre del producto: ${productName(m.codigo)}">${esc(productName(m.codigo))}</td><td data-label="Cantidad">${fmt(m.cantidad)} Un</td><td data-label="Referencia">${esc(m.documento)}</td></tr>`,
      )
      .join("") || empty(6);
  renderProducts();
  renderMovements();
  renderStock();
  fillProductSelect();
}

function empty(n) {
  return `<tr><td colspan="${n}" class="empty">No hay registros para mostrar.</td></tr>`;
}

function typeBadge(t) {
  return `<span class="badge ${t === "INGRESO" ? "in" : "out"}">${esc(t)}</span>`;
}

// Funcion que renderiza productos
function renderProducts() {
  const q = $("productSearch").value.toLowerCase();

  const rows = state.products.filter((p) =>
    [p.codigo, p.marca, p.variedad].join(" ").toLowerCase().includes(q),
  );

  // Agrupar por marca
  const grupos = {};

  rows.forEach((p) => {
    const marca = p.marca || "Sin marca";

    if (!grupos[marca]) grupos[marca] = [];

    grupos[marca].push(p);
  });

  $("productsBody").innerHTML =
    Object.entries(grupos)
      .map(
        ([marca, productos]) => `
        <tr>
          <td colspan="8" class="marca-container">

            <div class="marca-separador">

              <div class="marca-titulo">
                ${esc(marca)} - 
                <span class="cantidad-productos">
                  ${productos.length} productos
                </span>
              </div>

              <table class="tabla-marca">
                <thead >
                  <tr >
                    <th class="codigoProductos">Código</th>
                    <th class="marcaProductos">Marca</th>
                    <th id="product-th" class="variedadProductos">variedad</th>
                    <th id="presentation-th" class="presentacionProductos">Presentación</th>
                    <th class="pesoProductos">Peso (kg)</th>
                    <th class="foto-td">Foto</th>
                    <th id="observaciones-th" class="observacionesProductos">Observaciones</th>
                    <th></th>
                  </tr>
                </thead>
                <tbody>
                  ${productos
                    .map(
                      (p) => `
                        <tr>
                          <td class="codigoProductos"><b>${esc(p.codigo)}</b></td>
                          <td class="marcaProductos">${esc(p.marca)}</td>
                          <td class="variedadProductos">${esc(p.variedad)}</td>
                          <td class="presentacionProductos">${esc(p.presentacion)}</td>
                          <td class="pesoProductos">${fmt(p.peso)} Kg</td>
                          <td class="foto-td" title="Click para agrandar imagen!">
                            ${
                              p.foto
                                ? `<img class="product-thumb" src="${esc(photoSrc(p.foto))}">`
                                : '<span class="no-photo">Sin foto</span>'
                            }
                          </td>
                          <td class="observacionesProductos">${esc(p.observaciones)}</td>
                          <td class="btnActions">
                            <div class="actions">
                              <button id="btnEditar" class="small-btn" title="Editar Producto:\nCódigo: ${p.codigo}\nMarca: ${p.marca}\nVariedad: ${p.variedad}\nPeso: ${p.peso} Kg" data-edit="${esc(p.codigo)}"></button>
                              <button id="btnEliminar" class="small-btn" title="Eliminar Producto: ${p.codigo}" data-delete="${esc(p.codigo)}"></button>
                            </div>
                          </td>
                        </tr>
                      `,
                    )
                    .join("")}
                </tbody>
              </table>

            </div>

          </td>
        </tr>
      `,
      )
      .join("") || empty(8);
  if (plataforma.includes("Android")) {
    $("productsBody").innerHTML =
      Object.entries(grupos)
        .map(
          ([marca, productos]) => `
        <tr>
          <td colspan="8" class="marca-container">

            <div class="marca-separador">

              <div class="marca-titulo">
                ${esc(marca)}
                <span class="cantidad-productos">
                  ${productos.length} productos
                </span>
              </div>

              <table class="tabla-marca">
                <tbody>
                  ${productos
                    .map(
                      (p) => `
                        <tr>
                          <td data-label="Código"><b>${esc(p.codigo)}</b></td>
                          <td data-label="Marca">${esc(p.marca)}</td>
                          <td data-label="Variedad">${esc(p.variedad)}</td>
                          <td id="presentacion-td" data-label="Presentacion">${esc(p.presentacion)}</td>
                          <td data-label="Peso">${fmt(p.peso)} Kg</td>
                          <td class="foto-td">
                            ${
                              p.foto
                                ? `<img class="product-thumb" src="${esc(photoSrc(p.foto))}">`
                                : '<span class="no-photo">Sin foto</span>'
                            }
                          </td>
                          <td id="observaciones-td">${esc(p.observaciones)}</td>
                          <td style="justify-content:center">
                            <div class="actions">
                              <button class="small-btn" data-edit="${esc(p.codigo)}">✏️ Editar</button>
                              <button id="btnDelete" class="small-btn" data-delete="${esc(p.codigo)}">×</button>
                            </div>
                          </td>
                        </tr>
                      `,
                    )
                    .join("")}
                </tbody>
              </table>

            </div>

          </td>
        </tr>
      `,
        )
        .join("") || empty(8);
    presentacion.classList.add("hide");
    document.querySelector("#observaciones-th").classList.add("hide");
    //$("btnDelete").classList.add("hide");
    document
      .querySelectorAll("#btnDelete")
      .forEach((td) => td.classList.add("hide"));
    document
      .querySelectorAll("#presentacion-td")
      .forEach((td) => td.classList.add("hide"));
    document
      .querySelectorAll("#observaciones-td")
      .forEach((td) => td.classList.add("hide"));
  } else {
    document.querySelectorAll(".foto-td").forEach((td) => {
      td.addEventListener("click", () => {
        const img = td.querySelector("img");

        if (img) {
          if (!img.classList.contains("img-expandida")) {
            //img.classList.add("img-zoom");
            img.style.cursor = "zoom-out";
            img.title = "Click para minimizar imagen!";
          } else {
            img.style.cursor = "zoom-in";
            img.title = "Click para agrandar imagen!";
          }
          if (imagenExpandida) {
            cerrarImagen();
          } else {
            expandirImagenUnica(img);
          }
        }
      });
    });
  }

  // Acá mantenés tus configuraciones de Android y eventos.
}

// Funcion que expande la imagen y cierra la anterior si hay una abierta
function expandirImagenUnica(img) {
  const actual = document.querySelector(".img-expandida");

  if (actual && actual !== img) {
    actual.classList.remove("img-expandida");
  }

  img.classList.add("img-expandida");
  imagenExpandida = true;
}

// Funcion que cierra la imagen expandida
function cerrarImagen() {
  const img = document.querySelector(".img-expandida");
  if (img) img.classList.remove("img-expandida");
  imagenExpandida = false;
}

// Funcion que cierra las imagenes que estan expandidas al hacer scroll
function cerrarImagenesAlScroll() {
  window.addEventListener("scroll", () => {
    if (imagenExpandida) {
      cerrarImagen();
    }
  });
}

let elCodigoBusca;
// Funcion que renderiza los movimientos
function renderMovements() {
  const q = $("movementSearch").value.toLowerCase();
  const movimientos = state.movements;
  console.log(state.movements.length);
  cantidadMovimientos.textContent = `${movimientos.length} Movimientos`;
  const rows = state.movements
    .map((m, i) => ({ ...m, index: i }))
    .filter((m) =>
      [m.fecha, m.tipo, m.codigo, m.documento, m.contacto, m.peso]
        .join(" ")
        .toLowerCase()
        .includes(q),
    )
    .reverse();
  $("movementsBody").innerHTML =
    rows
      .map(
        (m) =>
          `<tr><td title="Fecha registrada: ${m.fecha}">${esc(m.fecha)}</td><td title="Tipo de registro: ${m.tipo}">${typeBadge(m.tipo)}</td><td title="Código del producto: ${m.codigo}">${esc(m.codigo)}</td><td title="Nombre del producto: ${productName(m.codigo)}">${esc(productName(m.codigo))}</td><td title="Cantidad de unidades: ${m.cantidad}">${fmt(m.cantidad)} Un</td><td>${esc(m.documento)}</td><td><div class="btnMovements"><button id="btnEliminar2" class="small-btn" title="Eliminar movimiento:\nIndice: ${m.index}\nCódigo: ${m.codigo}" data-mdelete="${m.index}"></button></div></td></tr>`,
      )
      .join("") || empty(7);
  if (plataforma.includes("Android")) {
    $("movementsBody").innerHTML =
      rows
        .map(
          (m) =>
            `<tr><td data-label="Fecha">${esc(m.fecha)}</td><td data-label="Tipo">${typeBadge(m.tipo)}</td><td data-label="Código">${esc(m.codigo)}</td><td data-label="Producto">${esc(productName(m.codigo))}</td><td data-label="Cantidad">${fmt(m.cantidad)} Un</td><td data-label="Referencia">${esc(m.documento)}</td><td class="btnActions"><button class="small-btn" title="Eliminar movimiento:\nIndice: ${m.index}\nCódigo: ${m.codigo}" data-mdelete="${m.index}">🗑️ Eliminar</button></td></tr>`,
        )
        .join("") || empty(7);
  }
  document.querySelectorAll(".small-btn").forEach((td) => {
    td.addEventListener("click", () => {
      const datosObtenidos = td.title;
      elCodigoBusca = datosObtenidos.split(":")[3];
      console.log(datosObtenidos.split(":"));
    });
  });
}

// Funcion que renderiza el stock
function renderStock() {
  const q = $("stockSearch").value.toLowerCase();
  const rows = state.stock.filter((p) =>
    [p.codigo, p.marca, p.variedad].join(" ").toLowerCase().includes(q),
  );
  const grupos = {};
  rows.forEach((p) => {
    const marca = p.marca || "Sin marca";

    if (!grupos[marca]) grupos[marca] = [];

    grupos[marca].push(p);
  });
  // $("stockBody").innerHTML =
  //   rows
  //     .map(
  //       (p) =>
  //         `<tr><td><b>${esc(p.codigo)}</b></td><td>${esc(p.marca)}</td><td>${esc(p.variedad)}</td><td id="presentacion-td">${esc(p.presentacion)}</td><td>${fmt(p.peso)} Kg</td><td>${fmt(p.ingresos)} Un</td><td>${fmt(p.salidas)} Un</td><td class="${p.stock < 0 ? "negative" : ""}">${fmt(p.stock)} Un</td><td>${fmt(p.stock_kg)} Kg</td></tr>`,
  //     )
  //     .join("") || empty(9);
  $("stockBody").innerHTML =
    Object.entries(grupos)
      .map(
        ([marca, productos]) => `
        <tr>
          <td colspan="9" class="marca-container">

            <div class="marca-separador">

              <div class="marca-titulo">
                ${esc(marca)}
                <span class="cantidad-productos">
                  ${productos.length} productos
                </span>
              </div>

              <table class="tabla-marca">
                <thead>
                  <tr>
                    <th class="codigoProductos">Código</th>
                    <th >Marca</th>
                    <th id="product-th">Variedad</th>
                    <th id="presentation-th">Presentación</th>
                    <th>Peso unit.</th>
                    <th>Ingresos</th>
                    <th>Salidas</th>
                    <th>Stock</th>
                    <th>Stock (kg)</th>
                  </tr>
                </thead>
                <tbody>
                  ${productos
                    .map(
                      (p) => `
                          <tr class="${p.stock < 0 ? "negativeTR" : p.stock > 0 ? "positiveTR" : ""}">
                            <td class="${p.stock < 0 ? "negativeTR" : p.stock > 0 ? "positiveTR" : ""}" data-label="Código"><b>${esc(p.codigo)}</b></td>
                            <td class="${p.stock < 0 ? "negativeTR" : p.stock > 0 ? "positiveTR" : ""}" data-label="Marca">${esc(p.marca)}</td>
                            <td class="${p.stock < 0 ? "negativeTR" : p.stock > 0 ? "positiveTR" : ""}" data-label="Variedad">${esc(p.variedad)}</td>
                            <td class="${p.stock < 0 ? "negativeTR" : p.stock > 0 ? "positiveTR" : ""}" data-label="Presentación" id="presentacion-td">${esc(p.presentacion)}</td>
                            <td class="${p.stock < 0 ? "negativeTR" : p.stock > 0 ? "positiveTR" : ""}" data-label="Peso">${fmt(p.peso)} Kg</td>
                            <td class="${p.stock < 0 ? "negativeTR" : p.stock > 0 ? "positiveTR" : ""}" data-label="Ingresos">${fmt(p.ingresos)} Un</td>
                            <td class="${p.stock < 0 ? "negativeTR" : p.stock > 0 ? "positiveTR" : ""}" data-label="Salidas">${fmt(p.salidas)} Un</td>
                            <td class="${p.stock < 0 ? "negative" : p.stock > 0 ? "positive" : ""}" data-label="Stock">${fmt(p.stock)} Un</td>
                            <td class="${p.stock < 0 ? "negativeTR" : p.stock > 0 ? "positiveTR" : ""}" data-label="Stock (kg)">${fmt(p.stock_kg)} Kg</td>
                            <!-- <td id="foto-td" class="foto-td">${p.foto ? `<img class="product-thumb" src="${esc(photoSrc(p.foto))}" alt="${esc(p.variedad)}" loading="lazy" onerror="this.outerHTML='<span class=&quot;no-photo&quot;>No encontrada</span>'">` : '<span class="no-photo">Sin foto</span>'}</td> -->
                          </tr>`,
                    )
                    .join("")}
                  </tbody>
                </table>

              </div>

            </td>
          </tr>
        `,
      )
      .join("") || empty(9);
  if (plataforma.includes("Android")) {
    // $("stockBody").innerHTML =
    //   rows
    //     .map(
    //       (p) =>
    //         `<tr><td data-label="Código"><b>${esc(p.codigo)}</b></td><td data-label="Marca">${esc(p.marca)}</td><td data-label="Variedad">${esc(p.variedad)}</td><td data-label="Presentación" id="presentacion-td">${esc(p.presentacion)}</td><td data-label="Peso">${fmt(p.peso)} Kg</td><td data-label="Ingresos">${fmt(p.ingresos)} Un</td><td data-label="Salidas">${fmt(p.salidas)} Un</td><td class="${p.stock < 0 ? "negative" : ""}" data-label="Stock">${fmt(p.stock)} Un</td><td data-label="Stock (kg)">${fmt(p.stock_kg)} Kg</td><td id="foto-td" class="foto-td">${p.foto ? `<img class="product-thumb" src="${esc(photoSrc(p.foto))}" alt="${esc(p.variedad)}" loading="lazy" onerror="this.outerHTML='<span class=&quot;no-photo&quot;>No encontrada</span>'">` : '<span class="no-photo">Sin foto</span>'}</td></tr>`,
    //     )
    //     .join("") || empty(9);
    $("stockBody").innerHTML =
      Object.entries(grupos)
        .map(
          ([marca, productos]) => `
        <tr>
          <td colspan="8" class="marca-container">

            <div class="marca-separador">

              <div class="marca-titulo">
                ${esc(marca)}
                <span class="cantidad-productos">
                  ${productos.length} productos
                </span>
              </div>

              <table class="tabla-marca">
                <tbody>
                  ${productos
                    .map(
                      (p) => `
                          <tr class="${p.stock < 0 ? "negative" : p.stock > 0 ? "positive" : ""}">
                            <td data-label="Código"><b>${esc(p.codigo)}</b></td>
                            <td data-label="Marca">${esc(p.marca)}</td>
                            <td data-label="Variedad">${esc(p.variedad)}</td>
                            <td data-label="Presentación" id="presentacion-td">${esc(p.presentacion)}</td>
                            <td data-label="Peso">${fmt(p.peso)} Kg</td>
                            <td data-label="Ingresos">${fmt(p.ingresos)} Un</td>
                            <td data-label="Salidas">${fmt(p.salidas)} Un</td>
                            <td data-label="Stock">${fmt(p.stock)} Un</td>
                            <td data-label="Stock (kg)">${fmt(p.stock_kg)} Kg</td>
                            <td id="foto-td" class="foto-td">${p.foto ? `<img class="product-thumb" src="${esc(photoSrc(p.foto))}" alt="${esc(p.variedad)}" loading="lazy" onerror="this.outerHTML='<span class=&quot;no-photo&quot;>No encontrada</span>'">` : '<span class="no-photo">Sin foto</span>'}</td>
                          </tr>`,
                    )
                    .join("")}
                  </tbody>
                </table>

              </div>

            </td>
          </tr>
        `,
        )
        .join("") || empty(9);
    //presentacion.classList.add("hide");
    document
      .querySelectorAll("#presentation-th")
      .forEach((th) => th.classList.add("hide"));
    document
      .querySelectorAll("#presentacion-td")
      .forEach((td) => td.classList.add("hide"));
    document.querySelectorAll(".foto-td").forEach((td) => {
      td.addEventListener("click", () => {
        const img = td.querySelector("img");

        if (img) {
          if (imagenExpandida) {
            cerrarImagen();
          } else {
            expandirImagenUnica(img);
          }
        }
      });
    });
  }
}

function productName(code) {
  let p = state.products.find((x) => x.codigo === code);
  return p ? `${p.marca} ${p.variedad} - ${p.peso} Kg` : "";
}

function fillProductSelect() {
  $("mCodigo").innerHTML = state.products
    .map(
      (p) =>
        `<option value="${esc(p.codigo)}">${esc(p.codigo)} — ${esc(p.marca)} ${esc(p.variedad)} (${fmt(p.peso)} kg)</option>`,
    )
    .join("");
}

function showView(view) {
  vistaActual = view;
  document
    .querySelectorAll(".view")
    .forEach((x) => x.classList.toggle("active", x.id === view));
  document
    .querySelectorAll(".nav")
    .forEach((x) => x.classList.toggle("active", x.dataset.view === view));
  const titles = {
    dashboard: "Resumen general",
    products: "Productos",
    movements: "Movimientos",
    stock: "Stock actual",
    files: "Importar y exportar",
  };
  $("pageTitle").textContent = titles[view] || "Control de Stock";

  creaTop(vistaActual);
  creaBottom(vistaActual);
}

document
  .querySelectorAll(".nav")
  .forEach((b) => (b.onclick = () => showView(b.dataset.view)));
document
  .querySelectorAll("[data-goto]")
  .forEach((b) => (b.onclick = () => showView(b.dataset.goto)));
$("productSearch").oninput = renderProducts;
$("movementSearch").oninput = renderMovements;
$("stockSearch").oninput = renderStock;

// Funcion que cierra los modales
function closeProduct() {
  // $("productDialog").close();
  if ($("productDialog").open) {
    $("productDialog").close();
  }
  if ($("movementDialog").open) {
    $("movementDialog").close();
  }
}

// Funcion para abrir los productos
function openProduct(p) {
  $("productForm").reset();
  $("originalCode").value = p?.codigo || "";
  $("productDialogTitle").textContent = p
    ? "Editar producto"
    : "Nuevo producto";
  $("pCodigo").value = p?.codigo || "";
  $("pMarca").value = p?.marca || "";
  $("pVariedad").value = p?.variedad || "";
  $("pPresentacion").value = p?.presentacion || "";
  $("pPeso").value = p?.peso || 0.5;
  $("pFoto").value = p?.foto || "";
  $("pObservaciones").value = p?.observaciones || "";
  showProductPhoto(p?.foto || "");
  $("productDialog").showModal();
}
$("newProduct").onclick = () => openProduct();
$("quickMovement").onclick = () => openMovement();
$("newMovement").onclick = () => openMovement();
$("productsBody").onclick = async (e) => {
  const edit = e.target.dataset.edit,
    del = e.target.dataset.delete;
  // if (edit) openProduct(state.products.find((p) => p.codigo === edit));
  // if (del && confirm(`¿Eliminar este producto?\nProducto: ${p.codigo}`))
  if (edit) {
    const p = state.products.find((p) => p.codigo === edit);
    openProduct(p);
  }

  if (del) {
    const p = state.products.find((p) => p.codigo === del);

    if (!p) return;

    const confirmar = await mostrarModal({
      titulo: "Eliminar producto",
      contenido: `
        <p>¿Estás seguro de eliminar este producto?</p>

        <div class="producto-info">
          <b>Marca: ${p.marca}</b>
          <p>Código: ${p.codigo}</p>
          <p>Variedad: ${p.variedad}</p>
          <p>Presentación: ${p.presentacion}</p>
        </div>

        <p>Esta acción no se puede deshacer.</p>
      `,
      confirmar: "Eliminar",
      tipo: "danger",
    });

    if (!confirmar) return;

    try {
      await api("/api/products/" + encodeURIComponent(del), {
        method: "DELETE",
      });

      await refresh();
      toast("Producto eliminado");
    } catch (err) {
      toast(err.message);
    }
  }

  // if (del) {
  //   const p = state.products.find((p) => p.codigo === del);

  //   const confirmar = await mostrarModal({
  //     titulo: "Eliminar producto",
  //     contenido: `
  //       <p>¿Estás seguro de eliminar este producto?</p>

  //       <div class="producto-info">
  //         <b>${p.marca}</b>
  //         <p>Código: ${p.codigo}</p>
  //         <p>Variedad: ${p.variedad}</p>
  //         <p>Presentación: ${p.presentacion}</p>
  //       </div>

  //       <p>Esta acción no se puede deshacer.</p>
  //     `,
  //     confirmar: "Eliminar",
  //     tipo: "danger",
  //   });

  //   if (
  //     p &&
  //     confirm(
  //       `¿Eliminar este producto?

  //       Código: ${p.codigo}
  //       Marca: ${p.marca}
  //       Variedad: ${p.variedad}
  //       Presentación: ${p.presentacion}
  //       Precio: $${p.precio}

  //       Esta acción no se puede deshacer.`,
  //     )
  //   ) {
  //     try {
  //       const resultado = await api(
  //         "/api/products/" + encodeURIComponent(del),
  //         {
  //           method: "DELETE",
  //         },
  //       );

  //       console.log("Estado del servidor:", resultado.estado);
  //       console.log("Operación:", resultado.operacion);
  //       console.log("Resultado:", resultado.mensaje);
  //       // await api("/api/products/" + encodeURIComponent(del), {
  //       //   method: "DELETE",
  //       // });
  //       // const response = await api("/api/products/" + encodeURIComponent(del), {
  //       //   method: "DELETE",
  //       // });
  //       // const response = await fetch(`${apiUrl}/api/products/${del}`, {
  //       //   method: "DELETE",
  //       // });
  //       // const resultado = await response.json();

  //       // if (response.ok && resultado.ok) {
  //       //   console.log("Estado:", resultado.estado);
  //       //   console.log("Servidor:", resultado.servidor);
  //       //   console.log("Mensaje:", resultado.mensaje);
  //       // } else {
  //       //   console.error("Error:", resultado.mensaje);
  //       // }
  //       await refresh();
  //       toast("Producto eliminado");
  //     } catch (err) {
  //       toast(err.message);
  //     }
  //   }
  // }
};

$("pPhotoFile").onchange = () => {
  const file = $("pPhotoFile").files[0];
  if (!file) {
    showProductPhoto($("pFoto").value);
    return;
  }
  if (file.size > 8 * 1024 * 1024) {
    $("pPhotoFile").value = "";
    toast("La imagen supera el límite de 8 MB.");
    return;
  }
  if (
    !["image/jpeg", "image/png", "image/webp", "image/avif"].includes(file.type)
  ) {
    $("pPhotoFile").value = "";
    toast("Formato no válido. Usá JPG, PNG o WEBP.");
    return;
  }
  const previewUrl = URL.createObjectURL(file);
  $("productPhotoPreview").innerHTML =
    `<img src="${previewUrl}" alt="Vista previa">`;
};
const laMarca = document.getElementById("pMarca");
const elCodigo = document.getElementById("pCodigo");
const buscamos = document.getElementById("productSearch");

laMarca.addEventListener("input", function () {
  this.value = this.value.toUpperCase();
});

elCodigo.addEventListener("input", function () {
  this.value = this.value.toUpperCase();
});

buscamos.addEventListener("input", function () {
  this.value = this.value.toUpperCase();
});

$("saveProduct").onclick = async (e) => {
  e.preventDefault();
  const p = {
    codigo: $("pCodigo").value,
    marca: $("pMarca").value,
    variedad: $("pVariedad").value,
    presentacion: $("pPresentacion").value,
    peso: $("pPeso").value,
    foto: $("pFoto").value,
    observaciones: $("pObservaciones").value,
  };
  guardandoMovimiento = true;
  $("saveProduct").classList.remove("primary");
  $("saveProduct").classList.add("disabled");
  $("saveProduct").disabled = true;
  $("newProduct").disabled = true;
  $("newProduct").classList.remove("primary");
  $("newProduct").classList.add("disabled");
  try {
    const old = $("originalCode").value;
    await api(
      old ? "/api/products/" + encodeURIComponent(old) : "/api/products",
      { method: old ? "PUT" : "POST", body: JSON.stringify(p) },
    );
    const photoFile = $("pPhotoFile").files[0];
    if (photoFile) {
      const fd = new FormData();
      fd.append("image", photoFile);
      const response = await fetch(
        apiUrl("/api/products/" + encodeURIComponent(p.codigo) + "/photo"),
        { method: "POST", body: fd },
      );
      const result = await response.json();
      if (!response.ok)
        throw Error(result.error || "No se pudo subir la fotografía.");
    }
    $("productDialog").close();
    await refresh();
    toast(photoFile ? "Producto y fotografía guardados" : "Producto guardado");
  } catch (err) {
    toast(err.message);
  } finally {
    guardandoMovimiento = false;
    $("saveProduct").classList.remove("disabled");
    $("saveProduct").classList.add("primary");
    $("saveProduct").disabled = false;
    $("newProduct").disabled = false;
    $("newProduct").classList.remove("disabled");
    $("newProduct").classList.add("primary");
  }
};

// Funcion para abrir los movimientos
function openMovement() {
  $("movementForm").reset();
  $("mFecha").value = new Date().toISOString().slice(0, 10);
  fillProductSelect();
  if (!state.products.length) {
    toast("Primero cargá al menos un producto.");
    return;
  }
  $("movementDialog").showModal();
}

// Funcion del boton guardar movimientos
btnGuardarMovimiento.addEventListener("click", async (e) => {
  e.preventDefault();
  const m = {
    fecha: $("mFecha").value,
    tipo: $("mTipo").value,
    codigo: $("mCodigo").value,
    cantidad: $("mCantidad").value,
    documento: $("mDocumento").value,
    contacto: $("mContacto").value,
    observaciones: $("mObservaciones").value,
  };
  if (guardandoMovimiento) return;

  guardandoMovimiento = true;
  btnGuardarMovimiento.classList.remove("primary");
  btnGuardarMovimiento.classList.add("disabled");
  btnGuardarMovimiento.disabled = true;

  $("newMovement").disabled = true;
  $("newMovement").classList.remove("primary");
  $("newMovement").classList.add("disabled");

  try {
    // Aquí va tu código actual para guardar el movimiento
    await api("/api/movements", { method: "POST", body: JSON.stringify(m) });
    $("movementDialog").close();
    await refresh();
    toast("Movimiento registrado");
  } catch (error) {
    toast(err.message);
    console.error("Error al guardar el movimiento:", error);
  } finally {
    guardandoMovimiento = false;
    btnGuardarMovimiento.classList.remove("disabled");
    btnGuardarMovimiento.classList.add("primary");
    btnGuardarMovimiento.disabled = false;
    $("newMovement").disabled = false;
    $("newMovement").classList.remove("disabled");
    $("newMovement").classList.add("primary");
  }
});

$("movementsBody").onclick = async (e) => {
  const i = e.target.dataset.mdelete;
  let confirmar;
  if (i) {
    console.log(i);
    console.log("productos:", state.products);
    console.log("movimientos:", state.movements);
    console.log(elCodigoBusca);
    const acaelCodigo = elCodigoBusca.trim();
    const m = state.movements[i];
    const p = state.products.find((p) => p.codigo === acaelCodigo);
    if (!p) {
      confirmar = await mostrarModal({
        titulo: "Producto no encontrado en lista de productos",
        contenido: `
        <p>¿Desea eliminar el movimiento?</p>

        <div class="producto-info">
          <p>Fecha: ${m.fecha}</p>
          <p>Cantidad: ${m.cantidad}</p>
          <p>Tipo: ${m.tipo}</p>
        </div>

        <p>Esta acción no se puede deshacer.</p>
      `,
        confirmar: "Eliminar",
        tipo: "danger",
      });
    } else {
      //console.log("producto encontrado:", p);
      //console.log("movimiento encontrado:", m);
      // const p = state.products.find((p) => p.codigo === i);
      confirmar = await mostrarModal({
        titulo: "Eliminar movimiento",
        contenido: `
        <p>¿Estás seguro de eliminar este movimiento?</p>

        <div class="producto-info">
          <b>Marca: ${p.marca}</b>
          <p>Código: ${p.codigo}</p>
          <p>Fecha: ${m.fecha}</p>
          <p>Cantidad: ${m.cantidad}</p>
          <p>Tipo: ${m.tipo}</p>
        </div>

        <p>Esta acción no se puede deshacer.</p>
      `,
        confirmar: "Eliminar",
        tipo: "danger",
      });
    }
  }
  //$("btnEliminar2").classList.add("btnEliminardisabled");
  document.querySelectorAll(".small-btn").forEach((td) => {
    td.classList.add("btnEliminardisabled");
  });
  if (!confirmar) return;
  //if (i !== undefined && confirm("¿Eliminar este movimiento?"))
  try {
    await api("/api/movements/" + i, { method: "DELETE" });
    await refresh();
    toast("Movimiento eliminado");
  } catch (err) {
    toast(err.message);
  } finally {
    //$("btnEliminar2").classList.remove("btnEliminardisabled");
    document.querySelectorAll(".small-btn").forEach((td) => {
      td.classList.remove("btnEliminardisabled");
    });
  }
};

$("importExcel").onclick = async () => {
  const f = $("excelFile").files[0];
  if (!f) {
    toast("Seleccioná un archivo Excel.");
    return;
  }
  if (
    !confirm(
      "La importación reemplazará los datos actuales del servidor. ¿Continuar?",
    )
  )
    return;
  const fd = new FormData();
  fd.append("file", f);
  try {
    const r = await fetch(apiUrl("/api/import"), { method: "POST", body: fd });
    const d = await r.json();
    if (!r.ok) throw Error(d.error);
    $("importResult").textContent =
      `Importación correcta: ${d.products} productos y ${d.movements} movimientos.`;
    await refresh();
    toast("Planilla importada");
  } catch (e) {
    $("importResult").textContent = e.message;
    toast(e.message);
  }
};

$("exportExcel").onclick = () => {
  window.location.href = apiUrl("/api/export");
};

$("importIni").onclick = async () => {
  const f = $("iniFile").files[0];
  if (!f) {
    toast("Seleccioná el archivo INI.");
    return;
  }
  const fd = new FormData();
  fd.append("file", f);
  try {
    const r = await fetch(apiUrl("/api/import-ini"), {
      method: "POST",
      body: fd,
    });
    const d = await r.json();
    if (!r.ok) throw Error(d.error);
    $("iniResult").textContent =
      d.message ||
      `Se asignaron fotografías a ${d.photos_assigned || 0} productos.`;
    toast("Referencias de fotografías importadas");
  } catch (e) {
    $("iniResult").textContent = e.message;
  }
};

$("importIni2").onclick = async () => {
  const f = $("iniFile2").files[0];
  if (!f) {
    toast("Seleccioná el archivo INI.");
    return;
  }
  const fd = new FormData();
  fd.append("file", f);
  try {
    const r = await fetch(apiUrl("/api/import-ini-products"), {
      method: "POST",
      body: fd,
    });
    const d = await r.json();
    if (!r.ok) throw Error(d.error);
    $("iniResult2").textContent =
      `Se encontraron ${d.count} variedades que no están en el catálogo. La importación todavía no genera códigos automáticamente.`;
    toast("Listado analizado");
  } catch (e) {
    $("iniResult2").textContent = e.message;
  }
};

refresh().catch((e) =>
  toast("No se pudo conectar con el servidor: " + e.message),
);
