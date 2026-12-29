// Freeze dynamic resolution for a short, comparable sample in each scene.
module.exports = async function benchmark(page) {
  await page.setViewportSize({
    width: 1280,
    height: 720
  });
  console.log(await page.evaluate(() => gl.getParameter(gl.getExtension('WEBGL_debug_renderer_info').UNMASKED_RENDERER_WEBGL)));
  console.log('tier mode region width height fps p95_ms draws triangles gl_error');
  await page.evaluate(() => {
    title();
    scale = 1;
    opt.attract = false;
    avg = .019;
  });
  for (let [q, m, z] of [[2, 0, 0], [0, 0, 0], [2, 6, 2], [2, 5, 5]]) {
    let r = await page.evaluate(async ([q, m, z]) => {
      scale = 1;
      opt.quality = q;
      resize();
      start(m, z);
      keys.KeyD = keys.draw = true;
      const wait = () => new Promise(requestAnimationFrame);
      let time = await wait(),
        warm = time;
      while (time - warm < 1400) {
        avg = .019;
        frames = 1;
        time = await wait();
      }
      let total = 0,
        ds = [],
        t = time,
        draws = 0,
        tri = 0;
      while (t - time < 3500) {
        avg = .019;
        frames = 1;
        let next = await wait();
        ds.push(next - t);
        t = next;
        total++;
        draws += renderer.info.render.calls;
        tri += renderer.info.render.triangles;
      }
      ds.sort((a, b) => a - b);
      return [q, m, z, view.width, view.height, +(total * 1000 / (t - time)).toFixed(1), Math.round(ds[Math.floor(.95 * total)]), Math.round(draws / total), Math.round(tri / total), gl.getError()];
    }, [q, m, z]);
    console.log(r.join(' '));
    if (r.at(-1)) throw Error('WebGL error during benchmark');
  }
};
