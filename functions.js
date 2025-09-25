const API_URL = "https://api-users-paginado.onrender.com/users";
let paginaActual = 1;

const manejadorFetch = async (url, options) => {
  const res = await fetch(url, options);
  if (!res.ok) throw new Error(res.statusText);
  return res;
};

document.addEventListener("DOMContentLoaded", () => {
  listarUsuarios(paginaActual);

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
      listarUsuarios(paginaActual);
    } catch (err) {
      alert("Error al agregar usuario: " + err.message);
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
      <td><img src="${usuario.avatar}" alt="Avatar de ${usuario.first_name}" width="75" height="75" style="border-radius:50%;"></td>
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
      console.log(data);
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
}

