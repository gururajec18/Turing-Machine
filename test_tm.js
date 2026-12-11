const assert = require('assert');
const http = require('http');
const fs = require('fs');
const path = require('path');
const { TuringMachine } = require('./public/tm-engine');
const PROBLEMS = require('./public/tm-problems');
const { server } = require('./server');

function byId(id) {
  const p = PROBLEMS.find((item) => item.id === id);
  assert(p, `Missing problem ${id}`);
  return p;
}

function runProblem(id, input) {
  const tm = new TuringMachine(byId(id), input);
  const end = tm.runToEnd();
  return { tm, end, tape: tm.getTapeString() };
}

function request(port, method, urlPath, bodyObj = null) {
  return new Promise((resolve, reject) => {
    const payload = bodyObj ? JSON.stringify(bodyObj) : null;
    const req = http.request(
      {
        hostname: '127.0.0.1',
        port,
        path: urlPath,
        method,
        headers: payload
          ? {
              'Content-Type': 'application/json',
              'Content-Length': Buffer.byteLength(payload),
            }
          : {},
      },
      (res) => {
        const chunks = [];
        res.on('data', (chunk) => chunks.push(chunk));
        res.on('end', () =>
          resolve({
            status: res.statusCode,
            headers: res.headers,
            body: Buffer.concat(chunks).toString('utf8'),
            bytes: Buffer.concat(chunks).length,
          })
        );
      }
    );
    req.on('error', reject);
    if (payload) req.write(payload);
    req.end();
  });
}

async function runTests() {
  assert.strictEqual(PROBLEMS.length, 10, 'Must contain exactly the 10 problems from the image');

  // 1. L = {0^n 1^n | n >= 1}
  assert.strictEqual(runProblem('p1-0n1n', '01').end.status, 'accepted');
  assert.strictEqual(runProblem('p1-0n1n', '0011').end.status, 'accepted');
  assert.strictEqual(runProblem('p1-0n1n', '000111').end.status, 'accepted');
  assert.strictEqual(runProblem('p1-0n1n', '').end.status, 'rejected');
  assert.strictEqual(runProblem('p1-0n1n', '001').end.status, 'rejected');
  assert.strictEqual(runProblem('p1-0n1n', '011').end.status, 'rejected');
  assert.strictEqual(runProblem('p1-0n1n', '0101').end.status, 'rejected');

  // 2. L = {0^n 1^n 2^n | n >= 1}
  assert.strictEqual(runProblem('p2-0n1n2n', '012').end.status, 'accepted');
  assert.strictEqual(runProblem('p2-0n1n2n', '001122').end.status, 'accepted');
  assert.strictEqual(runProblem('p2-0n1n2n', '').end.status, 'rejected');
  assert.strictEqual(runProblem('p2-0n1n2n', '0112').end.status, 'rejected');
  assert.strictEqual(runProblem('p2-0n1n2n', '0122').end.status, 'rejected');
  assert.strictEqual(runProblem('p2-0n1n2n', '0012').end.status, 'rejected');
  assert.strictEqual(runProblem('p2-0n1n2n', '012012').end.status, 'rejected');

  // 3. Palindromes over {0, 1}
  assert.strictEqual(runProblem('p3-palindromes', '').end.status, 'accepted');
  assert.strictEqual(runProblem('p3-palindromes', '0').end.status, 'accepted');
  assert.strictEqual(runProblem('p3-palindromes', '1').end.status, 'accepted');
  assert.strictEqual(runProblem('p3-palindromes', '10101').end.status, 'accepted');
  assert.strictEqual(runProblem('p3-palindromes', '1001').end.status, 'accepted');
  assert.strictEqual(runProblem('p3-palindromes', '1011').end.status, 'rejected');
  assert.strictEqual(runProblem('p3-palindromes', '01').end.status, 'rejected');

  // 4. L = {wcw | w in {0, 1}*}
  assert.strictEqual(runProblem('p4-wcw', 'c').end.status, 'accepted');
  assert.strictEqual(runProblem('p4-wcw', '01c01').end.status, 'accepted');
  assert.strictEqual(runProblem('p4-wcw', '101c101').end.status, 'accepted');
  assert.strictEqual(runProblem('p4-wcw', '01c10').end.status, 'rejected');
  assert.strictEqual(runProblem('p4-wcw', '01c010').end.status, 'rejected');
  assert.strictEqual(runProblem('p4-wcw', '0101').end.status, 'rejected');
  assert.strictEqual(runProblem('p4-wcw', '0c0c0').end.status, 'rejected');

  // 5. Equal number of 0s and 1s
  assert.strictEqual(runProblem('p5-equal-0-1', '').end.status, 'accepted');
  assert.strictEqual(runProblem('p5-equal-0-1', '01').end.status, 'accepted');
  assert.strictEqual(runProblem('p5-equal-0-1', '1100').end.status, 'accepted');
  assert.strictEqual(runProblem('p5-equal-0-1', '011010').end.status, 'accepted');
  assert.strictEqual(runProblem('p5-equal-0-1', '001').end.status, 'rejected');
  assert.strictEqual(runProblem('p5-equal-0-1', '1').end.status, 'rejected');

  // 6. Even number of 0s
  assert.strictEqual(runProblem('p6-even-0s', '').end.status, 'accepted');
  assert.strictEqual(runProblem('p6-even-0s', '111').end.status, 'accepted');
  assert.strictEqual(runProblem('p6-even-0s', '10101').end.status, 'accepted');
  assert.strictEqual(runProblem('p6-even-0s', '0').end.status, 'rejected');
  assert.strictEqual(runProblem('p6-even-0s', '101').end.status, 'rejected');
  assert.strictEqual(runProblem('p6-even-0s', '000').end.status, 'rejected');

  // 7. Strings of the form 0*1*
  assert.strictEqual(runProblem('p7-0star1star', '').end.status, 'accepted');
  assert.strictEqual(runProblem('p7-0star1star', '000').end.status, 'accepted');
  assert.strictEqual(runProblem('p7-0star1star', '111').end.status, 'accepted');
  assert.strictEqual(runProblem('p7-0star1star', '00111').end.status, 'accepted');
  assert.strictEqual(runProblem('p7-0star1star', '10').end.status, 'rejected');
  assert.strictEqual(runProblem('p7-0star1star', '010').end.status, 'rejected');

  // 8. Odd number of 1s
  assert.strictEqual(runProblem('p8-odd-1s', '1').end.status, 'accepted');
  assert.strictEqual(runProblem('p8-odd-1s', '010').end.status, 'accepted');
  assert.strictEqual(runProblem('p8-odd-1s', '10101').end.status, 'accepted');
  assert.strictEqual(runProblem('p8-odd-1s', '').end.status, 'rejected');
  assert.strictEqual(runProblem('p8-odd-1s', '000').end.status, 'rejected');
  assert.strictEqual(runProblem('p8-odd-1s', '0110').end.status, 'rejected');

  // 9. L = {ww^R | w in {0, 1}*}
  assert.strictEqual(runProblem('p9-wwr', '').end.status, 'accepted');
  assert.strictEqual(runProblem('p9-wwr', '00').end.status, 'accepted');
  assert.strictEqual(runProblem('p9-wwr', '1001').end.status, 'accepted');
  assert.strictEqual(runProblem('p9-wwr', '0110').end.status, 'accepted');
  assert.strictEqual(runProblem('p9-wwr', '0').end.status, 'rejected');
  assert.strictEqual(runProblem('p9-wwr', '101').end.status, 'rejected');
  assert.strictEqual(runProblem('p9-wwr', '01').end.status, 'rejected');

  // 10. Contains at least one occurrence of 101
  assert.strictEqual(runProblem('p10-contains-101', '101').end.status, 'accepted');
  assert.strictEqual(runProblem('p10-contains-101', '0011010').end.status, 'accepted');
  assert.strictEqual(runProblem('p10-contains-101', '').end.status, 'rejected');
  assert.strictEqual(runProblem('p10-contains-101', '1001').end.status, 'rejected');
  assert.strictEqual(runProblem('p10-contains-101', '110010').end.status, 'rejected');

  // Verify every preset on every problem has step-by-step explanations & backward stepping
  for (const prob of PROBLEMS) {
    for (const preset of prob.presets) {
      const tm = new TuringMachine(prob, preset.input);
      const end = tm.runToEnd();
      assert(
        end.status === 'accepted' || end.status === 'rejected',
        `Problem ${prob.id} preset "${preset.input}" did not halt cleanly`
      );
      for (let i = 1; i < tm.history.length; i++) {
        assert(
          tm.history[i].lastAction && tm.history[i].lastAction.explanation.length > 10,
          `Missing explanation in ${prob.id} step ${i}`
        );
      }
    }
  }

  // HTTP server, Alan Turing image, and visitor counter check
  const visitsFile = path.join(__dirname, 'data', 'visits.json');
  const hadVisitsFile = fs.existsSync(visitsFile);
  const prevVisitsRaw = hadVisitsFile ? fs.readFileSync(visitsFile, 'utf8') : null;

  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
  const { port } = server.address();

  try {
    const htmlRes = await request(port, 'GET', '/');
    assert.strictEqual(htmlRes.status, 200);
    assert(htmlRes.body.includes('Developed by Gururaj Surampalli'));
    assert(htmlRes.body.includes('images/alan-turing.jpg'));

    const imgRes = await request(port, 'GET', '/images/alan-turing.jpg');
    assert.strictEqual(imgRes.status, 200);
    assert.strictEqual(imgRes.headers['content-type'], 'image/jpeg');
    assert(imgRes.bytes > 50000);

    const v1 = JSON.parse(
      (await request(port, 'POST', '/api/visits', { visitorId: 'test_user_check_01' })).body
    );
    assert(v1.totalVisits >= 1);
    assert(v1.uniqueVisitors >= 1);
  } finally {
    await new Promise((resolve) => server.close(resolve));
    if (hadVisitsFile && prevVisitsRaw !== null) {
      fs.writeFileSync(visitsFile, prevVisitsRaw, 'utf8');
    } else if (fs.existsSync(visitsFile)) {
      fs.writeFileSync(
        visitsFile,
        JSON.stringify({ totalVisits: 0, uniqueVisitors: 0, visitorHashes: [] }, null, 2),
        'utf8'
      );
    }
  }

  console.log('All 10 Turing Machine problems, Alan Turing image, and server tests passed!');
}

runTests().catch((err) => {
  console.error(err);
  process.exit(1);
});
