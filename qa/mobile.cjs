// Chromium touch emulation. Run with --gpu on Linux/X11 or pass a URL to check a deployment.
const { chromium, devices } = require(process.env.PLAYWRIGHT_PATH || 'playwright');
const { pathToFileURL } = require('node:url');
const { resolve } = require('node:path');
const assert = require('node:assert/strict');
const url = process.argv.find(arg => /^https?:/.test(arg)) || pathToFileURL(resolve(__dirname, '../index.html')).href;
const gpu = process.argv.includes('--gpu');

async function check(browser, profile, sizes) {
  const page = await browser.newPage({ ...devices[profile], isMobile: true, hasTouch: true });
  const errors = [];
  page.on('pageerror', e => errors.push(e.message));
  page.on('console', m => { if (m.type() === 'error') errors.push(m.text()); });
  const cdp = await page.context().newCDPSession(page);
  const touch = (type, ...touchPoints) => cdp.send('Input.dispatchTouchEvent', {type, touchPoints});
  const button = name => page.getByRole('button', {name});
  const tap = name => button(name).tap({timeout:6000});
  const center = async (locator, id, offset = 0) => {
    const b = await locator.boundingBox();
    return {id, x:b.x + b.width * (.5 + offset), y:b.y + b.height * .5};
  };
  const expect = async fn => assert.ok(await page.evaluate(fn), String(fn));
  const resize = async ([width, height]) => {
    await page.setViewportSize({width,height});
    await page.waitForFunction(([w,h]) => W === w && H === h, [width,height], {timeout:5000});
  };
  async function layout(selector) {
    const problems = await page.evaluate(selector => {
      const boxes = [], problems = [];
      for (const el of document.querySelectorAll(selector)) {
        const b = el.getBoundingClientRect(), name = el.id || el.textContent;
        if (!b.width || !b.height) continue;
        if (el.matches('button') && (b.width < 44 || b.height < 44)) problems.push(name+' too small');
        if (b.left < touchBounds.left - .1 || b.right > touchBounds.right + .1 ||
            b.top < touchBounds.top - .1 || b.bottom > touchBounds.bottom + .1) problems.push(name+' outside');
        for (const [other,a] of boxes) {
          if (a.left < b.right && b.left < a.right && a.top < b.bottom && b.top < a.bottom) problems.push(name+' covers '+other);
        }
        boxes.push([name,b]);
        if (el.matches('button,#pad') && !el.contains(document.elementFromPoint(b.x+b.width/2,b.y+b.height/2))) problems.push(name+' blocked');
      }
      if (gl.getError() || gl.isContextLost()) problems.push('WebGL error');
      if (!mobile || document.scrollingElement.scrollWidth > W) problems.push('viewport');
      return problems;
    }, selector);
    assert.deepEqual(problems, [], profile+' '+JSON.stringify(page.viewportSize())+' '+problems);
  }
  await page.goto(url);
  await page.locator('#skip').tap();
  for (const size of sizes) {
    await resize(size);
    await layout('#home button');
  }
  await tap('Begin Journey');
  for (const size of sizes) {
    await resize(size);
    await layout('#touch button,#pad,#tip:not(:empty),#notice:not(:empty)');
  }
  const pad = page.locator('#pad');
  const steer = await center(pad,1,.38), ink = await center(button(/^Ink$/),2);
  await tap('Pause');
  await tap('Restart');
  await touch('touchStart', steer);
  await touch('touchStart', steer, ink);
  await expect(() => stickX > .95 && keys.draw);
  await page.waitForFunction(() => G.loops > 0, null, {timeout:11000});
  await touch('touchEnd', ink);
  await expect(() => !keys.draw && stickX > .95);
  const skill = await center(button('Skill'),3);
  await touch('touchStart', steer, skill);
  await touch('touchEnd', skill);
  await expect(() => G.cd[6] > 0 && stickX > .95);
  await touch('touchCancel');
  await expect(() => !stickX && !stickY && !keys.draw);
  console.log(profile, 'two-thumb loop and independent releases passed');
  await touch('touchStart', await center(button('Heal'),1));
  await expect(() => keys.KeyE && stage === 'play');
  await touch('touchEnd');
  await expect(() => !keys.KeyE);
  await touch('touchStart', steer);
  await touch('touchStart', steer, ink);
  await resize(sizes[0]);
  await touch('touchCancel');
  await expect(() => !stickX && !stickY && !keys.draw);
  await tap('More');
  await layout('#touch button,#pad');
  await touch('touchStart', await center(button('Speed'),1));
  await expect(() => keys.KeyW);
  await touch('touchEnd');
  await tap('Back');
  await tap('Pause');
  await expect(() => stage === 'paused');
  await resize(sizes.find(([w,h]) => w > h));
  await page.locator('.panel').waitFor();
  const {width,height} = page.viewportSize();
  const swipe = y => ({x:width/2,y,id:1});
  await touch('touchStart', swipe(height*.78));
  for (let i=1; i<=8; i++) await touch('touchMove', swipe(height*(.78-i*.07)));
  await touch('touchEnd');
  await page.waitForFunction(() => document.querySelector('.panel').scrollTop > 10, null, {timeout:3000});
  await tap('Settings');
  await expect(() => document.querySelector('.panel').scrollWidth <= document.querySelector('.panel').clientWidth);
  await page.locator('[data-k="sensitivity"]').tap();
  await expect(() => opt.sensitivity !== 1);
  await tap('Back');
  await tap('Change camera');
  await expect(() => cameraMode === 1 && stage === 'play');
  await tap('Pause');
  await tap('Replay');
  await expect(() => stage === 'replay');
  await page.touchscreen.tap(width/2,height/2);
  await expect(() => stage === 'paused');
  await tap('Resume');
  await tap('Pause');
  await page.reload();
  await page.locator('#skip').tap();
  await tap('Continue');
  await expect(() => stage === 'play' && mode === 0);
  await page.evaluate(() => start(5,0));
  await tap('Lock');
  await expect(() => G.target === boss && !!boss);
  await touch('touchStart', await center(button('Fire'),1));
  await page.waitForFunction(() => G.cd[0] > 0, null, {timeout:3000});
  await touch('touchEnd');
  await tap('More');
  await tap('Shield');
  await expect(() => G.cd[3] > 0);
  await tap('Back');
  for (const size of sizes) {
    await resize(size);
    await layout('#touch button,#pad,#tip:not(:empty),#notice:not(:empty)');
  }
  // Model a landscape cutout and bottom gesture area without device hardware.
  await resize([844,390]);
  await page.addStyleTag({content:':root{--left:47px;--right:47px;--bottom:21px}'});
  await page.evaluate(() => resize());
  await layout('#touch button,#pad,#tip:not(:empty),#notice:not(:empty)');
  await expect(() => touchBounds.left === 47 && touchBounds.bottom === H - 21);
  assert.deepEqual(errors, []);
  console.log(profile, sizes, 'layout, rotation, menus, replay, continue, combat and WebGL passed');
  await page.close();
}
(async () => {
  const browser = await chromium.launch({executablePath:process.env.BROWSER_PATH,chromiumSandbox:true,
    args:gpu ? ['--enable-gpu','--use-gl=angle','--use-angle=gl','--ozone-platform=x11'] : ['--enable-unsafe-swiftshader']});
  try {
    await check(browser, 'Pixel 5', [[320,568],[393,851],[851,393],[568,260],[568,320]]);
    await check(browser, 'iPhone 13', [[844,390],[667,375],[375,667],[390,844]]);
  } finally {
    await browser.close();
  }
})().catch(e => { console.error(e); process.exitCode = 1; });
