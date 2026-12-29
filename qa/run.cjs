// Optional offline QA. Supply Playwright and a WebGL2-capable Chromium executable.
const {chromium} = require(process.env.PLAYWRIGHT_PATH || 'playwright')
const {pathToFileURL} = require('node:url')
const {resolve} = require('node:path')
const check = require('./checks.cjs')
async function run() {
  const browser = await chromium.launch({executablePath:process.env.BROWSER_PATH, args:['--enable-unsafe-swiftshader']})
  try {
    const page=await browser.newPage({viewport:{width:960,height:540}})
    const errors=[]
    page.on('pageerror',e=>errors.push(e.message))
    page.on('console',m=>{if(m.type()==='error')errors.push(m.text())})
    page.on('request',req=>{if(/^https?:/.test(req.url()))errors.push(req.url())})
    await page.goto(pathToFileURL(resolve(__dirname,'../index.html')).href)
    await check(page)
    await page.screenshot()
    if(errors.length)throw Error(errors.join('\n'))
    console.log('Checks passed.')
  } finally {await browser.close()}
}
run().catch(e=>{console.error(e);process.exitCode=1})
