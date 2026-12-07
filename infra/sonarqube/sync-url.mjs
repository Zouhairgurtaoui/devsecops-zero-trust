import { readFile } from 'node:fs/promises';
import { setTimeout as delay } from 'node:timers/promises';
import { pathToFileURL } from 'node:url';

const settingKey = 'sonar.core.serverBaseURL';

export async function synchronize({
  metricsUrl = 'http://cloudflared:20241',
  sonarUrl = 'http://sonarqube:9000',
  tokenFile = '/run/secrets/sonar_admin_token',
  fetchFn = fetch,
  readToken = () => readFile(tokenFile, 'utf8'),
} = {}) {
  async function request(url, options = {}) {
    const response = await fetchFn(url, {
      ...options,
      redirect: 'error',
      signal: AbortSignal.timeout(10000),
    });
    if (!response.ok) {
      throw new Error(`HTTP ${response.status} from ${new URL(url).hostname}`);
    }
    return response;
  }

  // Read the hostname only after the tunnel has connected.
  await request(`${metricsUrl}/ready`);
  const info = await (await request(`${metricsUrl}/quicktunnel`)).json();
  if (typeof info.hostname !== 'string') {
    throw new Error('Cloudflare has not supplied a hostname yet');
  }
  const hostname = info.hostname.replace(/^https:\/\//, '').replace(/\/$/, '');
  if (!/^[a-z0-9](?:[a-z0-9-]*[a-z0-9])?\.trycloudflare\.com$/.test(hostname)) {
    throw new Error('Cloudflare supplied an unexpected hostname');
  }
  const publicUrl = `https://${hostname}`;

  // Send the token to SonarQube only, over the Compose network.
  const token = (await readToken()).trim();
  if (!token) throw new Error('The SonarQube token file is empty');
  const headers = { Authorization: `Bearer ${token}` };
  const status = await (await request(`${sonarUrl}/api/system/status`, { headers })).json();
  if (status.status !== 'UP') throw new Error('SonarQube is not ready yet');

  const settingsUrl = `${sonarUrl}/api/settings/values?${new URLSearchParams({ keys: settingKey })}`;
  async function savedUrl() {
    const result = await (await request(settingsUrl, { headers })).json();
    if (!Array.isArray(result.settings)) throw new Error('Unexpected SonarQube settings response');
    return result.settings.find((setting) => setting.key === settingKey)?.value;
  }

  // Do not write the setting again when it already matches.
  if (await savedUrl() === publicUrl) return { publicUrl, changed: false };
  await request(`${sonarUrl}/api/settings/set`, {
    method: 'POST',
    headers: { ...headers, 'Content-Type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({ key: settingKey, value: publicUrl }),
  });
  if (await savedUrl() !== publicUrl) {
    throw new Error('SonarQube did not retain the new base URL');
  }
  return { publicUrl, changed: true };
}

async function main() {
  let previousMessage;
  while (true) {
    let message;
    try {
      const result = await synchronize();
      message = `${result.changed ? 'Updated' : 'Synced'} SonarQube base URL: ${result.publicUrl}`;
    } catch (error) {
      message = `URL sync waiting: ${error.message}`;
    }
    if (message !== previousMessage) {
      console.log(message);
      previousMessage = message;
    }
    await delay(15000);
  }
}

if (typeof process !== 'undefined' && process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  await main();
}
