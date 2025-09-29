const API_URL = "https://api-users-paginado.onrender.com/users";
let paginaActual = 1;

const manejadorFetch = async (url, options) => {
  const res = await fetch(url, options);
  if (!res.ok) throw new Error(res.statusText);
  return res;
};

document.addEventListener("DOMContentLoaded", () => {
  listarUsuarios(paginaActual);
  ocultarBotonesEdicion();

  document.querySelector(".anterior").addEventListener("click", () => {
    if (paginaActual > 1) {
      paginaActual--;
      listarUsuarios(paginaActual);
    }
  });

  document.querySelector(".siguiente").addEventListener("click", () => {
    paginaActual++;
    listarUsuarios(paginaActual);
  });

  document.querySelector("#userForm").addEventListener("submit", async (e) => {
    e.preventDefault();
    const frm = new FormData(e.target);

    try {
      const res = await manejadorFetch(API_URL, {
        method: "POST",
        body: frm
      });

      const data = await res.json();
      alert("Usuario agregado");
      e.target.reset();
      listarUsuarios(paginaActual);
    } catch (err) {
      alert("Error al agregar usuario: " + err.message);
    }
  });

  document.querySelector("#btnEditar").addEventListener("click", async () => {
    const id = document.querySelector("#inputId").value;
    const nombre = document.querySelector("#inputNombre").value;
    const apellido = document.querySelector("#inputApellido").value;
    const correo = document.querySelector("#inputCorreo").value;

    if (!id) {
      alert("Seleccioná un usuario antes de editar.");
      return;
    }

    try {
      const res = await manejadorFetch(`${API_URL}/${id}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          first_name: nombre,
          last_name: apellido,
          email: correo
        })
      });

      const data = await res.json();
      alert("Usuario editado correctamente");
      limpiarFormularioUsuario();
      ocultarBotonesEdicion();
      listarUsuarios(paginaActual);
    } catch (err) {
      alert("Error al editar usuario: " + err.message);
    }
  });

  document.querySelector("#btnEliminar").addEventListener("click", async () => {
    const id = document.querySelector("#inputId").value;

    if (!id) {
      alert("Seleccioná un usuario antes de eliminar.");
      return;
    }

    if (!confirm("¿Estás seguro de que querés eliminar este usuario?")) return;

    try {
      const res = await manejadorFetch(`${API_URL}/${id}`, {
        method: "DELETE"
      });

      if (res.ok) {
        alert("Usuario eliminado correctamente");
        limpiarFormularioUsuario();
        ocultarBotonesEdicion();
        listarUsuarios(paginaActual);
      }
    } catch (err) {
      alert("Error al eliminar usuario: " + err.message);
    }
  });
});

async function listarUsuarios(pagina) {
  try {
    const res = await manejadorFetch(`${API_URL}?page=${pagina}`);
    const data = await res.json();
    document.querySelector("#listado tbody").innerHTML = armarListadoHTML(data.data);
  } catch (err) {
    alert("Error al cargar usuarios: " + err.message);
  }
}

function armarListadoHTML(usuarios) {
  return usuarios.map(usuario => `
    <tr>
      <td><a href="#" class="link-id" data-id="${usuario.id}">${usuario.id}</a></td>
      <td>${usuario.email}</td>
      <td>${usuario.first_name}</td>
      <td>${usuario.last_name}</td>
      <td><img src="${usuario.avatar}" alt="Avatar de ${usuario.first_name}" width="75" height="75"></td>
    </tr>
  `).join("");
}

document.addEventListener("click", async (e) => {
  if (e.target.classList.contains("link-id")) {
    e.preventDefault();
    const id = e.target.dataset.id;

    try {
      const res = await manejadorFetch(`${API_URL}/${id}`);
      const data = await res.json();
      mostrarUsuario(data.data);
    } catch (err) {
      alert("Error al cargar usuario: " + err.message);
    }
  }
});

function mostrarUsuario(usuario) {
  document.querySelector("#inputId").value = usuario.id;
  document.querySelector("#inputNombre").value = usuario.first_name;
  document.querySelector("#inputApellido").value = usuario.last_name;
  document.querySelector("#inputCorreo").value = usuario.email;
  document.querySelector("#avatar").src = usuario.avatar || "img/utnLogo.png";
  mostrarBotonesEdicion();
}

function limpiarFormularioUsuario() {
  document.querySelector("#inputId").value = "";
  document.querySelector("#inputNombre").value = "";
  document.querySelector("#inputApellido").value = "";
  document.querySelector("#inputCorreo").value = "";
  document.querySelector("#avatar").src = "img/utnLogo.png";
}

function ocultarBotonesEdicion() {
  document.querySelector("#btnEditar").style.display = "none";
  document.querySelector("#btnEliminar").style.display = "none";
}

function mostrarBotonesEdicion() {
  document.querySelector("#btnEditar").style.display = "inline-block";
  document.querySelector("#btnEliminar").style.display = "inline-block";
}