"use strict";

// ========================================
// CONFIGURACIÓN
// ========================================

const plataforma = navigator.userAgent;

const API_BASE = (window.API_BASE || "").replace(/\/$/, "");

const apiUrl = (path) => API_BASE + path;

let state = {
  products: [],
  movements: [],
  stock: [],
};

let imagenExpandida = false;
let filaExpandida = false;
let vistaActual;
let destino;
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
// Funcion que carga al cargar la pagina
document.addEventListener("DOMContentLoaded", iniciarAplicacion);
// Funcion para iniciar aplicacion
function iniciarAplicacion() {
  vistaActual = "stock-main-id";
  if (plataforma.includes("Android")) {
    document.querySelector("body > header > div > div.brand-icon > img").src =
      "./Imagenes/logo2.avif";
  }
  cerrarImagenesAlScroll();
  //   if (plataforma.includes("Android")) {
  //     document.querySelector("#btnJSON").classList.add("hide");
  //     document.querySelector("#btnSERVER").classList.add("hide");
  //     document.querySelector(
  //       "body > div.shell > aside > div.brand > div.brand-icon > img",
  //     ).src = "./Imagenes/logo2.avif";
  //     document
  //       .querySelector("body > div.shell > aside > nav > button:nth-child(5)")
  //       .classList.add("hide");
  //   }
  creaTop(vistaActual);
  creaBottom(vistaActual);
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
  console.log(contenedor);
  //document.querySelectorAll(".top").forEach((nodo) => nodo.remove());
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

// ========================================
// FUNCIONES AUXILIARES
// ========================================

const $ = (id) => document.getElementById(id);

const fmt = (n) =>
  Number(n || 0).toLocaleString("es-AR", {
    maximumFractionDigits: 3,
  });

const esc = (s) =>
  String(s ?? "").replace(
    /[&<>"']/g,
    (c) =>
      ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;",
      })[c],
  );

function empty(n) {
  return `
        <tr>
            <td colspan="${n}" class="empty">
                No hay registros para mostrar.
            </td>
        </tr>
    `;
}

// ========================================
// API
// ========================================

async function api(url) {
  const response = await fetch(apiUrl(url), {
    headers: {
      "Content-Type": "application/json",
    },
    cache: "no-store",
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.error || "Error de servidor");
  }

  return data;
}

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
        <h1>STOCK POSITIVO</h1>
        <p>Planillas Marce | ${fecha}</p>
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
              ${esc(p.variedad)}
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

            <div class="dato">
              Peso: ${fmt(peso)} Kg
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

function exportarStockPDF2() {
  // Obtener únicamente productos con stock positivo
  const productos = state.stock.filter((p) => Number(p.stock) > 0);

  if (!productos.length) {
    alert("No hay productos con stock positivo para exportar.");
    return;
  }

  // Agrupar productos por marca
  const grupos = {};

  productos.forEach((p) => {
    const marca = p.marca || "Sin marca";

    if (!grupos[marca]) {
      grupos[marca] = [];
    }

    grupos[marca].push(p);
  });

  // Formatear números
  const numero = (valor) =>
    Number(valor || 0).toLocaleString("es-AR", {
      maximumFractionDigits: 2,
    });

  // Fecha de generación
  const fecha = new Date().toLocaleString("es-AR");

  // Crear ventana de impresión
  const ventana = window.open("", "_blank");

  if (!ventana) {
    alert("Permití las ventanas emergentes para exportar el PDF.");
    return;
  }

  let contenido = `
        <!DOCTYPE html>
        <html lang="es">
        <head>
            <meta charset="UTF-8">

            <title>Stock positivo</title>

            <style>

                @page {
                    size: A4 landscape;
                    margin: 12mm;
                }

                body {
                    font-family: Arial, sans-serif;
                    color: #222;
                    font-size: 11px;
                }

                h1 {
                    text-align: center;
                    margin-bottom: 5px;
                }

                .fecha {
                    text-align: center;
                    color: #666;
                    margin-bottom: 25px;
                }

                h2 {
                    background: #e9ecef;
                    padding: 8px;
                    margin-top: 20px;
                    margin-bottom: 5px;
                    font-size: 14px;
                }

                table {
                    width: 100%;
                    border-collapse: collapse;
                    margin-bottom: 15px;
                }

                th, td {
                    border: 1px solid #ccc;
                    padding: 6px;
                    text-align: center;
                }

                th {
                    background: #343a40;
                    color: white;
                }

                tr:nth-child(even) {
                    background: #f5f5f5;
                }

                .total {
                    margin-top: 20px;
                    font-weight: bold;
                    font-size: 12px;
                }

                thead {
                    display: table-header-group;
                }

                tr {
                    page-break-inside: avoid;
                }

            </style>
        </head>

        <body>

            <h1>INFORME DE STOCK POSITIVO</h1>

            <div class="fecha">
                Generado: ${fecha}
            </div>
    `;

  let totalProductos = 0;
  let totalUnidades = 0;
  let totalKg = 0;

  // Generar tablas por marca
  Object.entries(grupos).forEach(([marca, items]) => {
    contenido += `
            <h2>${escaparHTML(marca)}</h2>

            <table>

                <thead>
                    <tr>
                        <th>Código</th>
                        <th>Variedad</th>
                        <th>Presentación</th>
                        <th>Peso</th>
                        <th>Ingresos</th>
                        <th>Salidas</th>
                        <th>Stock</th>
                        <th>Stock KG</th>
                    </tr>
                </thead>

                <tbody>
        `;

    items.forEach((p) => {
      const stock = Number(p.stock || 0);
      const stockKg = Number(p.stock_kg ?? stock * Number(p.peso || 0));

      contenido += `
                <tr>
                    <td>${escaparHTML(p.codigo)}</td>
                    <td>${escaparHTML(p.variedad)}</td>
                    <td>${escaparHTML(p.presentacion)}</td>
                    <td>${numero(p.peso)}</td>
                    <td>${numero(p.ingresos)}</td>
                    <td>${numero(p.salidas)}</td>
                    <td><strong>${numero(stock)}</strong></td>
                    <td>${numero(stockKg)}</td>
                </tr>
            `;

      totalProductos++;
      totalUnidades += stock;
      totalKg += stockKg;
    });

    contenido += `
                </tbody>
            </table>
        `;
  });

  contenido += `
        <div class="total">
            Productos disponibles: ${totalProductos}<br>
            Unidades disponibles: ${numero(totalUnidades)}<br>
            Stock total KG: ${numero(totalKg)}
        </div>

        </body>
        </html>
    `;

  ventana.document.write(contenido);
  ventana.document.close();

  ventana.onload = () => {
    ventana.focus();
    ventana.print();
  };
}

// Escapar caracteres HTML
function escaparHTML(valor) {
  return String(valor ?? "").replace(
    /[&<>"']/g,
    (caracter) =>
      ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#039;",
      })[caracter],
  );
}

// document
//   .querySelector("#btnExportarPDF")
//   .addEventListener("click", exportarStockPDF);

$("btnExportarPDF").addEventListener("click", exportarStockPDF);

// ========================================
// CÁLCULO DE STOCK
// ========================================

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
      stock,
      stock_kg: stock * Number(p.peso || 0),
    };
  });
}

// ========================================
// CARGAR STOCK
// ========================================

async function loadStock() {
  const btn = $("refreshStock");

  try {
    btn.disabled = true;
    btn.innerHTML = `<img class="agregar" src="./Imagenes/Iconos/actualizar.avif" alt="Logo"/>Cargando...`; //"Cargando...";

    $("stockBody").innerHTML = `
            <tr>
                <td>Cargando stock...</td>
            </tr>
        `;

    const data = await api("/api/data");

    state.products = data.products || [];
    state.movements = data.movements || [];

    // Utilizar el stock que devuelve el servidor.
    // Si no existe, calcularlo a partir de movimientos.

    state.stock = Array.isArray(data.stock) ? data.stock : stockRows(data);

    renderStock();
  } catch (error) {
    console.error("Error cargando stock:", error);

    $("stockBody").innerHTML = `
            <tr>
                <td class="empty">
                    No se pudo cargar el stock.
                    <br>
                    ${esc(error.message)}
                </td>
            </tr>
        `;
  } finally {
    btn.disabled = false;
    btn.innerHTML = `<img class="agregar" src="./Imagenes/Iconos/actualizar.avif" alt="Logo"/>Actualizar`; //"↻ Actualizar";
  }
}

// ========================================
// RENDERIZAR STOCK
// ========================================

function photoSrc(path) {
  if (!path) return "";
  if (/^https?:\/\//i.test(path)) return path;
  if (path.startsWith("/uploads/")) return apiUrl(path);
  return new URL(path, document.baseURI).href;
}

// Acá colocás tu función renderStock()
// exactamente como la tenés actualmente.
//
// No necesitás modificar su lógica.
// Funcion que renderiza el stock
let claseStock;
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

  const esAndroid = plataforma.includes("Android");

  // Genera una tabla individual con sus propios encabezados
  function renderTabla(productos) {
    return `
      <table class="tabla-marca">
        <thead>
          <tr>
            <th class="codigoProductos">Código</th>
            <th>Marca</th>
            <th id="product-th">Variedad</th>
            ${!esAndroid ? "<th>Presentación</th>" : ""}
            <th>Peso unit.</th>
            <th>Stock</th>
            <th>Foto</th>
          </tr>
        </thead>

        <tbody>
          ${productos
            .map((p) => {
              claseStock =
                p.stock < 0 ? "negativeTR" : p.stock > 0 ? "positiveTR" : "";

              return `
              <!-- <tr ${esAndroid ? `class="${claseStock}"` : ""}> -->
              <tr class="${esAndroid ? `fila-expandible ${claseStock}` : ""}">
                <td ${!esAndroid ? `class="${claseStock}"` : ""} data-label="Código">
                  <b>${esc(p.codigo)}</b>
                </td>

                <td ${!esAndroid ? `class="${claseStock}"` : ""} data-label="Marca">
                  ${esc(p.marca)}
                </td>

                <td ${!esAndroid ? `class="${claseStock}"` : ""} data-label="Variedad">
                  ${esc(p.variedad)}
                </td>

                ${
                  !esAndroid
                    ? `
                      <td class="${claseStock}" data-label="Presentación">
                        ${esc(p.presentacion)}
                      </td>
                    `
                    : ""
                }

                <td ${!esAndroid ? `class="${claseStock}"` : ""} data-label="Peso">
                  ${fmt(p.peso)} Kg
                </td>

                <td ${!esAndroid ? `class="${claseStock}"` : ""} data-label="Stock">
                  ${fmt(p.stock)} Un
                </td>

                <td ${!esAndroid ? `class="${claseStock}"` : "foto-td"}>
                  ${
                    p.foto
                      ? `<img class="product-thumb"
                          src="${esc(photoSrc(p.foto))}"
                          alt="${esc(p.variedad)}"
                          loading="lazy"
                          onerror="this.outerHTML='<span class=&quot;no-photo&quot;>No encontrada</span>'">`
                      : '<span class="no-photo">Sin foto</span>'
                  }
                </td>
              </tr>
            `;
            })
            .join("")}
        </tbody>
      </table>
    `;
  }

  $("stockBody").innerHTML =
    Object.entries(grupos)
      .map(([marca, productos]) => {
        // Dividir los productos en dos columnas equilibradas
        const mitad = Math.ceil(productos.length / 2);

        const columnas = [
          productos.slice(0, mitad),
          productos.slice(mitad),
        ].filter((columna) => columna.length > 0);

        return `
          <tr>
            <td colspan="9" class="marca-container">

              <div class="marca-separador">

                <div class="marca-titulo">
                  ${esc(marca)}
                  <span class="cantidad-productos">
                    ${productos.length} productos
                  </span>
                </div>

                <div class="columnas-productos">

                  ${columnas.map((columna) => renderTabla(columna)).join("")}

                </div>

              </div>

            </td>
          </tr>
        `;
      })
      .join("") || empty(7);
  if (esAndroid) {
    document.querySelectorAll(".fila-expandible").forEach((tr) => {
      tr.addEventListener("click", () => {
        //tr.classList.toggle("expandido");

        if (filaExpandida) {
          cerrarFila();
        } else {
          expandirFilaUnica(tr);
        }
      });
    });
  }

  // Eventos para ampliar fotografías
  document.querySelectorAll(".product-thumb").forEach((td) => {
    // td.classList.add(`${claseStock}`);
    const elementoPadre = td.parentElement;
    elementoPadre.classList.add("foto-td");
    // console.log(elementoPadre);
    elementoPadre.addEventListener("click", (event) => {
      event.stopPropagation();
      const img = elementoPadre.querySelector("img");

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

function renderStock2() {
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
                    <!-- <th>Ingresos</th> -->
                    <!-- <th>Salidas</th> -->
                    <th>Stock</th>
                    <th>Foto</th>
                  </tr>
                </thead>
                <tbody>
                  ${productos
                    .map(
                      (p) => `
                          <tr >
                            <td class="${p.stock < 0 ? "negativeTR" : p.stock > 0 ? "positiveTR" : ""}" style="width:10%;" data-label="Código"><b>${esc(p.codigo)}</b></td>
                            <td class="${p.stock < 0 ? "negativeTR" : p.stock > 0 ? "positiveTR" : ""}" style="width:10%;" data-label="Marca">${esc(p.marca)}</td>
                            <td class="${p.stock < 0 ? "negativeTR" : p.stock > 0 ? "positiveTR" : ""}" style="width:40%;" data-label="Variedad">${esc(p.variedad)}</td>
                            <td class="${p.stock < 0 ? "negativeTR" : p.stock > 0 ? "positiveTR" : ""}" style="width:10%;" data-label="Presentación" id="presentacion-td">${esc(p.presentacion)}</td>
                            <td class="${p.stock < 0 ? "negativeTR" : p.stock > 0 ? "positiveTR" : ""}" style="width:10%;" data-label="Peso">${fmt(p.peso)} Kg</td>
                            <!-- <td class="${p.stock < 0 ? "negativeTR" : p.stock > 0 ? "positiveTR" : ""}" data-label="Ingresos">${fmt(p.ingresos)} Un</td> -->
                            <!-- <td class="${p.stock < 0 ? "negativeTR" : p.stock > 0 ? "positiveTR" : ""}" data-label="Salidas">${fmt(p.salidas)} Un</td> -->
                            <td class="${p.stock < 0 ? "negative" : p.stock > 0 ? "positive" : ""}" style="width:10%;" data-label="Stock">${fmt(p.stock)} Un</td>
                            <!-- <td class="${p.stock < 0 ? "negativeTR" : p.stock > 0 ? "positiveTR" : ""}" data-label="Stock (kg)">${fmt(p.stock_kg)} Kg</td> -->
                            <!-- <td id="foto-td" class="foto-td">${p.foto ? `<img class="product-thumb" src="${esc(photoSrc(p.foto))}" alt="${esc(p.variedad)}" loading="lazy" onerror="this.outerHTML='<span class=&quot;no-photo&quot;>No encontrada</span>'">` : '<span class="no-photo">Sin foto</span>'}</td> -->
                            <td style="width:10%;" id="foto-td" class="foto-td">${p.foto ? `<img class="product-thumb" src="${esc(photoSrc(p.foto))}" alt="${esc(p.variedad)}" loading="lazy" onerror="this.outerHTML='<span class=&quot;no-photo&quot;>No encontrada</span>'">` : '<span class="no-photo">Sin foto</span>'}</td>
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
      .join("") || empty(7);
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
                            <!-- <td data-label="Ingresos">${fmt(p.ingresos)} Un</td> -->
                            <!-- <td data-label="Salidas">${fmt(p.salidas)} Un</td> -->
                            <td data-label="Stock">${fmt(p.stock)} Un</td>
                            <!-- <td data-label="Stock (kg)">${fmt(p.stock_kg)} Kg</td> -->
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
  }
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

// ========================================
// IMÁGENES (COMPATIBILIDAD ANDROID)
// ========================================

function expandirImagenUnica(img) {
  const actual = document.querySelector(".img-expandida");

  if (actual && actual !== img) {
    actual.classList.remove("img-expandida");
  }

  img.classList.add("img-expandida");
  imagenExpandida = true;
}

function expandirFilaUnica(img) {
  const actual = document.querySelector(".expandido");

  if (actual && actual !== img) {
    actual.classList.remove("expandido");
  }

  img.classList.add("expandido");
  filaExpandida = true;
}

function cerrarImagen() {
  const img = document.querySelector(".img-expandida");

  if (img) img.classList.remove("img-expandida");

  imagenExpandida = false;
}
function cerrarFila() {
  const img = document.querySelector(".expandido");

  if (img) img.classList.remove("expandido");

  filaExpandida = false;
}
// Funcion que cierra las imagenes que estan expandidas al hacer scroll
function cerrarImagenesAlScroll() {
  window.addEventListener("scroll", () => {
    if (imagenExpandida) {
      cerrarImagen();
    }
    if (filaExpandida) {
      cerrarFila();
    }
  });
}
// ========================================
// EVENTOS
// ========================================

$("stockSearch").addEventListener("input", renderStock);

$("refreshStock").addEventListener("click", loadStock);

document.addEventListener("DOMContentLoaded", loadStock);
