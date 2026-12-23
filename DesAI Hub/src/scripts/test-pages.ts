import { spawn } from 'child_process';
import http from 'http';
import net from 'net';

const PAGES = [
  '/',
  '/about',
  '/analytics',
  '/arena',
  '/billing',
  '/brainstorm',
  '/builder',
  '/chat',
  '/community',
  '/custom-loop',
  '/developer',
  '/faq',
  '/fast-mode',
  '/help',
  '/history',
  '/how-it-works',
  '/incubator',
  '/machine-hub',
  '/marketplace',
  '/memory',
  '/pricing',
  '/profile',
  '/settings',
  '/wishlist'
];

function checkPort(port: number, host = '127.0.0.1'): Promise<boolean> {
  return new Promise((resolve) => {
    const socket = new net.Socket();
    const onError = () => {
      socket.destroy();
      resolve(false);
    };
    socket.setTimeout(1000);
    socket.once('error', onError);
    socket.once('timeout', onError);
    socket.connect(port, host, () => {
      socket.end();
      resolve(true);
    });
  });
}

function checkUrl(url: string): Promise<{ status: number; ok: boolean }> {
  return new Promise((resolve) => {
    http.get(url, (res) => {
      const code = res.statusCode || 500;
      // Accept 200 OK or Redirects (30x)
      const ok = code >= 200 && code < 400;
      resolve({ status: code, ok });
      res.resume();
    }).on('error', () => {
      resolve({ status: 500, ok: false });
    });
  });
}

async function runPagesTest() {
  console.log("=== DESAI HUB PAGES ROUTING TEST ===");

  const port = 9002;
  console.log(`Starting Next.js Dev Server on port ${port}...`);

  // Start Next.js dev server programmatically
  const nextDev = spawn('npm', ['run', 'dev'], {
    shell: true,
    stdio: 'pipe'
  });

  nextDev.stdout?.on('data', (data) => {
    console.log(`[Next.js stdout] ${data.toString().trim()}`);
  });

  nextDev.stderr?.on('data', (data) => {
    console.error(`[Next.js stderr] ${data.toString().trim()}`);
  });

  const cleanup = () => {
    console.log("Shutting down dev server...");
    nextDev.kill('SIGINT');
  };
  process.on('exit', cleanup);
  process.on('SIGINT', cleanup);
  process.on('SIGTERM', cleanup);

  console.log("Waiting for server to spin up...");
  const isUp = await new Promise<boolean>((resolve) => {
    const check = async () => {
      const open = await checkPort(port);
      if (open) {
        resolve(true);
      } else {
        setTimeout(check, 1000);
      }
    };
    setTimeout(() => resolve(false), 60000);
    check();
  });

  if (!isUp) {
    console.error("✗ Dev server failed to start within 60 seconds.");
    cleanup();
    process.exit(1);
  }

  console.log("✓ Dev server is online! Testing routes...");

  let failed = 0;
  for (const page of PAGES) {
    const url = `http://127.0.0.1:${port}${page}`;
    const res = await checkUrl(url);
    if (res.ok) {
      console.log(`✓ ${page} (Status: ${res.status})`);
    } else {
      console.error(`✗ ${page} FAILED (Status: ${res.status})`);
      failed++;
    }
  }

  console.log(`\n=== ROUTING TEST SUMMARY ===`);
  console.log(`Tested: ${PAGES.length}`);
  console.log(`Passed: ${PAGES.length - failed}`);
  console.log(`Failed: ${failed}`);

  cleanup();
  
  if (failed > 0) {
    process.exit(1);
  } else {
    console.log("All pages loaded successfully with no 500/404 errors!");
    process.exit(0);
  }
}

runPagesTest().catch((err) => {
  console.error(err);
  process.exit(1);
});
