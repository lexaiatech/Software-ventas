import 'dotenv/config';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import AdmZip from 'adm-zip';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const API_BASE = 'https://api.netlify.com/api/v1';
const { NETLIFY_TOKEN, NETLIFY_SITE_NAME } = process.env;

if (!NETLIFY_TOKEN || !NETLIFY_SITE_NAME) {
  console.error('Error: Faltan variables NETLIFY_TOKEN o NETLIFY_SITE_NAME en .env');
  process.exit(1);
}

async function netlifyRequest(endpoint, options = {}) {
  const res = await fetch(`${API_BASE}${endpoint}`, {
    ...options,
    headers: {
      Authorization: `Bearer ${NETLIFY_TOKEN}`,
      ...options.headers,
    },
  });

  if (!res.ok) {
    const body = await res.text();
    throw new Error(`Netlify API ${res.status}: ${body}`);
  }

  return res.json();
}

async function findOrCreateSite() {
  console.log(`Buscando sitio "${NETLIFY_SITE_NAME}"...`);
  const sites = await netlifyRequest('/sites?filter=all&per_page=100');
  const existing = sites.find((s) => s.name === NETLIFY_SITE_NAME);

  if (existing) {
    console.log(`Sitio encontrado (id: ${existing.id})`);
    return existing;
  }

  console.log(`Sitio no encontrado. Creando "${NETLIFY_SITE_NAME}"...`);
  const created = await netlifyRequest('/sites', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ name: NETLIFY_SITE_NAME }),
  });
  console.log(`Sitio creado (id: ${created.id})`);
  return created;
}

async function waitForDeploy(deployId) {
  const INTERVAL_MS = 2500;
  const MAX_ATTEMPTS = 60;

  process.stdout.write('Esperando deploy');
  for (let i = 0; i < MAX_ATTEMPTS; i++) {
    await new Promise((r) => setTimeout(r, INTERVAL_MS));
    process.stdout.write('.');
    const status = await netlifyRequest(`/deploys/${deployId}`);
    if (status.state === 'ready') {
      process.stdout.write('\n');
      return status;
    }
    if (status.state === 'error') {
      process.stdout.write('\n');
      throw new Error(`Deploy fallido: ${status.error_message}`);
    }
  }

  throw new Error('Tiempo de espera agotado esperando el deploy.');
}

async function deploy() {
  const htmlPath = path.join(__dirname, 'index.html');

  if (!fs.existsSync(htmlPath)) {
    throw new Error('No se encontró index.html en esta carpeta.');
  }

  console.log('Empacando index.html en ZIP...');
  const zip = new AdmZip();
  zip.addLocalFile(htmlPath);
  const zipBuffer = zip.toBuffer();

  const site = await findOrCreateSite();

  console.log('Subiendo a Netlify...');
  const res = await fetch(`${API_BASE}/sites/${site.id}/deploys`, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${NETLIFY_TOKEN}`,
      'Content-Type': 'application/zip',
    },
    body: zipBuffer,
  });

  if (!res.ok) {
    const body = await res.text();
    throw new Error(`Error al subir: ${res.status}: ${body}`);
  }

  const deployData = await res.json();
  console.log(`Deploy iniciado (id: ${deployData.id}, estado: ${deployData.state})`);

  const finished = await waitForDeploy(deployData.id);

  console.log('\nDeploy completado exitosamente.');
  console.log(`URL del deploy : ${finished.deploy_ssl_url || finished.deploy_url}`);
  console.log(`URL del sitio  : ${finished.links?.permalink || site.ssl_url || site.url}`);
}

deploy().catch((err) => {
  console.error('\nError:', err.message);
  process.exit(1);
});
