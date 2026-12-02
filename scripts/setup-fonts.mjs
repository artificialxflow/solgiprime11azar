import fs from 'node:fs';
import path from 'node:path';
import https from 'node:https';

const FONTS_DIR = path.join(process.cwd(), 'public', 'fonts');

const FONT_FILES = [
  {
    filename: 'Shabnam-Regular.woff2',
    url: 'https://raw.githubusercontent.com/rastikerdar/shabnam-font/master/dist/Shabnam.woff2',
  },
  {
    filename: 'Shabnam-Medium.woff2',
    url: 'https://raw.githubusercontent.com/rastikerdar/shabnam-font/master/dist/Shabnam-Medium.woff2',
  },
  {
    filename: 'Shabnam-Bold.woff2',
    url: 'https://raw.githubusercontent.com/rastikerdar/shabnam-font/master/dist/Shabnam-Bold.woff2',
  },
];

function downloadFile(url, dest, maxRedirects = 5) {
  return new Promise((resolve, reject) => {
    if (maxRedirects <= 0) {
      reject(new Error(`Too many redirects for ${url}`));
      return;
    }

    const request = https.get(
      url,
      {
        headers: { 'User-Agent': 'SolgiPrime-FontSetup/1.0' },
        timeout: 15000,
      },
      (response) => {
        if (
          response.statusCode &&
          response.statusCode >= 300 &&
          response.statusCode < 400 &&
          response.headers.location
        ) {
          response.resume();
          const nextUrl = new URL(response.headers.location, url).toString();
          downloadFile(nextUrl, dest, maxRedirects - 1).then(resolve).catch(reject);
          return;
        }

        if (response.statusCode !== 200) {
          response.resume();
          reject(new Error(`HTTP ${response.statusCode} while fetching ${url}`));
          return;
        }

        const tmpPath = `${dest}.tmp`;
        const fileStream = fs.createWriteStream(tmpPath);
        response.pipe(fileStream);

        fileStream.on('finish', () => {
          fileStream.close(() => {
            try {
              const stats = fs.statSync(tmpPath);
              if (stats.size > 1024) {
                fs.renameSync(tmpPath, dest);
                resolve();
              } else {
                fs.unlinkSync(tmpPath);
                reject(new Error(`Downloaded file too small for ${dest}`));
              }
            } catch (err) {
              reject(err);
            }
          });
        });

        fileStream.on('error', (err) => {
          try {
            if (fs.existsSync(tmpPath)) fs.unlinkSync(tmpPath);
          } catch {
            // ignore cleanup errors
          }
          reject(err);
        });
      }
    );

    request.on('timeout', () => {
      request.destroy();
      reject(new Error(`Timeout while fetching ${url}`));
    });

    request.on('error', (err) => {
      reject(err);
    });
  });
}

async function main() {
  try {
    fs.mkdirSync(FONTS_DIR, { recursive: true });
  } catch (err) {
    console.warn('[setup-fonts] Unable to create fonts directory:', err.message);
    return;
  }

  for (const font of FONT_FILES) {
    const destPath = path.join(FONTS_DIR, font.filename);
    if (fs.existsSync(destPath)) {
      const size = fs.statSync(destPath).size;
      if (size > 1024) {
        continue;
      }
    }

    try {
      await downloadFile(font.url, destPath);
      console.log(`[setup-fonts] Provisioned ${font.filename}`);
    } catch (err) {
      console.warn(
        `[setup-fonts] Skipped ${font.filename} (offline or unreachable): ${err.message}`
      );
    }
  }
}

main().catch((err) => {
  console.warn('[setup-fonts] Non-fatal font setup warning:', err.message);
});
