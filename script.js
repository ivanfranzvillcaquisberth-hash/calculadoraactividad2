let expresion = "";
let historial = JSON.parse(localStorage.getItem("historialCalc")) || [];

function mostrar(){
  document.getElementById("operacion").textContent = expresion || "";
  document.getElementById("display").textContent = expresion || "0";
  mostrarHistorial();
}

function agregar(valor){
  document.getElementById("mensaje").textContent = "";
  if(expresion === "Error"){ expresion = ""; }
  expresion += valor;
  mostrar();
}

function limpiar(){
  expresion = "";
  document.getElementById("mensaje").textContent = "";
  mostrar();
}

function tieneDivisionPorCero(texto){
  let limpio = texto.replace(/\s/g, "");
  let esCero = false;
  if(limpio.includes("/0") || limpio.includes("/(0)") || limpio.includes("/0.0")){
    esCero = true;
  }
  return esCero;
}

function preparar(texto){
  let t = texto.replaceAll("x", "*").replaceAll("e", Math.E.toString());
  t = t.replaceAll("%", "/100");
  t = t.replaceAll("sin(", "Math.sin(");
  t = t.replaceAll("deg(", "Math.sin((Math.PI/180)*");
  return t;
}

function calcular(){
  if(expresion === ""){ return; }

  // VALIDACIÓN DE DIVISIÓN POR CERO
  if(tieneDivisionPorCero(expresion)){
    document.getElementById("mensaje").textContent = "Error: No se puede dividir por cero";
    document.getElementById("display").textContent = "Error";
    expresion = "Error";
    return;
  }

  try{
    let listo = preparar(expresion);
    let resultado = Function("return " + listo)();

    if(resultado === Infinity || resultado === -Infinity || Number.isNaN(resultado)){
      document.getElementById("mensaje").textContent = "Error: No se puede dividir por cero";
      document.getElementById("display").textContent = "Error";
      expresion = "Error";
      return;
    }

    let formateado = Number(resultado).toLocaleString("en-US");
    document.getElementById("operacion").textContent = expresion;
    document.getElementById("display").textContent = formateado;

    // HISTORIAL CON localStorage
    let registro = expresion + " = " + formateado;
    historial.unshift(registro);
    historial = historial.slice(0, 10);
    localStorage.setItem("historialCalc", JSON.stringify(historial));
    expresion = resultado.toString();
    mostrarHistorial();
  } catch(e){
    document.getElementById("mensaje").textContent = "Error: Operación no válida";
    document.getElementById("display").textContent = "Error";
    expresion = "Error";
  }
}

function mostrarHistorial(){
  let ul = document.getElementById("historial");
  ul.innerHTML = "";
  historial.forEach(function(item){
    let li = document.createElement("li");
    li.innerHTML = "<span>" + item + "</span>";
    let btn = document.createElement("button");
    btn.textContent = "Usar";
    btn.setAttribute("aria-label", "Reutilizar " + item);
    btn.onclick = function(){ 
      let soloOp = item.split(" = ")[0];
      expresion = soloOp;
      mostrar();
    };
    li.appendChild(btn);
    ul.appendChild(li);
  });
}

function borrarHistorial(){
  historial = [];
  localStorage.removeItem("historialCalc");
  mostrarHistorial();
}

// Teclado accesible - VERSIÓN ARREGLADA
document.addEventListener("keydown", function(ev){
  if(ev.key === "Enter" || ev.key === "=" || ev.key === "Backspace"){
    ev.preventDefault();
  }

  if(/^[0-9]$/.test(ev.key)){ agregar(ev.key); }
  else if(ev.key === "+" || ev.key === "-" || ev.key === "/" || ev.key === "(" || ev.key === ")" || ev.key === "." || ev.key === "%"){
    agregar(ev.key);
  }
  else if(ev.key === "*"){ agregar("x"); }
  else if(ev.key === "Enter" || ev.key === "="){ calcular(); }
  else if(ev.key === "Backspace"){ expresion = expresion.slice(0, -1); mostrar(); }
  else if(ev.key === "Escape"){ limpiar(); }
});

// Esto quita la selección del botón después de hacer click
document.querySelectorAll("button").forEach(function(boton){
  boton.addEventListener("click", function(){
    boton.blur();
  });
});

mostrar();