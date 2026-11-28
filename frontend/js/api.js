
const API_BASE = "https://campus-lost-and-found-6tm5.onrender.com/api";

function getToken(){ return localStorage.getItem("clf_token"); }

function getUser(){
  try {
    return JSON.parse(localStorage.getItem("clf_user") || "null");
  } catch {
    return null;
  }
}

function saveAuth(data){
  localStorage.setItem("clf_token", data.token);
  localStorage.setItem("clf_user", JSON.stringify(data.user));
}

function clearAuth(){
  localStorage.removeItem("clf_token");
  localStorage.removeItem("clf_user");
}

function isLoggedIn(){ return !!getToken(); }

function isAdmin(){ return getUser()?.role === "admin"; }

async function apiFetch(path, options = {}){
  const opts = {...options, headers: {...(options.headers || {})}};

  if (opts.body && typeof opts.body !== "string") {
    opts.headers["Content-Type"] = "application/json";
    opts.body = JSON.stringify(opts.body);
  }

  const token = getToken();

  if (token) opts.headers.Authorization = `Bearer ${token}`;

  let response;

  try {
    response = await fetch(`${API_BASE}${path}`, opts);
  }
  catch (err) {
    throw new Error("Cannot connect to the backend. Please check your Render server.");
  }

  let data = null;

  try {
    data = await response.json();
  } catch {}

  if (!response.ok) {
    if (response.status === 401 && token) {
      clearAuth();
    }

    throw new Error(data?.message || "Something went wrong with the request.");
  }

  return data;
}

window.API = {
  API_BASE,
  getToken,
  getUser,
  saveAuth,
  clearAuth,
  isLoggedIn,
  isAdmin,
  apiFetch
};
