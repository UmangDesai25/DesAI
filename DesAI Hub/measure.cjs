const http = require('http');

const routes = [
  '/', '/about', '/faq', '/pricing', '/how-it-works', '/wishlist', '/help',
  '/chat', '/studio', '/builder', '/canvas', '/memory', '/flows', '/agents', '/incubator',
  '/arena', '/brainstorm', '/consensus', '/custom-loop', '/fast-mode', '/veo',
  '/community', '/thread', '/suggest', '/profile', '/settings', '/billing', '/history', '/users', '/developer'
];

async function run() {
  console.log('Measuring routes on localhost:9002...');
  
  const results = [];
  
  for (const route of routes) {
    const start = Date.now();
    try {
      const res = await new Promise((resolve, reject) => {
        const timeout = setTimeout(() => {
            console.log(`Timeout (180s) for ${route}`);
            req.destroy();
            reject(new Error('ETIMEDOUT'));
        }, 180000);

        const req = http.get('http://localhost:9002' + route, (res) => {
            clearTimeout(timeout);
            let data = '';
            res.on('data', chunk => data += chunk);
            res.on('end', () => resolve({ status: res.statusCode, size: data.length }));
        });
        req.on('error', (e) => {
            clearTimeout(timeout);
            reject(e);
        });
      });
      const time = Date.now() - start;
      results.push({ route, time, size: res.size, status: res.status });
      console.log(`Checked ${route} - ${time}ms - ${res.size}b`);
    } catch (e) {
      const errorMsg = e.message || 'Unknown Error';
      results.push({ route, time: Date.now() - start, size: 0, status: 500, error: errorMsg });
      console.log(`Failed ${route} - ${errorMsg}`);
    }
  }

  let totalSize = 0, totalTime = 0, successCount = 0;
  for (const r of results) {
    if(r.status === 200) {
        totalSize += r.size;
        totalTime += r.time;
        successCount++;
    }
  }
  const avgSize = successCount > 0 ? totalSize / successCount : 0;
  const avgTime = successCount > 0 ? totalTime / successCount : 0;

  console.log('\n================================');
  console.log(`Average Space (DOM Size): ${Math.round(avgSize)} bytes`);
  console.log(`Average Time (Render/Fetch): ${Math.round(avgTime)} ms`);
  console.log('================================');
  
  console.log('\nRoutes EXCEEDING average limits:');
  for (const r of results) {
     const issues = [];
     if (r.status !== 200) issues.push(`ERROR: Status ${r.status}`);
     if (r.size > avgSize * 1.5) issues.push(`High Space: ${Math.round(r.size/1024)} KB (>1.5x)`);
     if (r.time > avgTime * 1.5) issues.push(`High Time: ${r.time} ms (>1.5x)`);
     
     if (issues.length > 0) {
        console.log(`- ${r.route}: ${issues.join(' | ')}`);
     }
  }
}
run();
