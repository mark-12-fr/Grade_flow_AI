import { Config } from '@remotion/cli/config';
Config.setVideoImageFormat('jpeg');
Config.setJpegQuality(95);
Config.setChromiumOpenGlRenderer('swangle');
// The captured app screens are plain HTML and CSS files, brought in as text.
Config.overrideWebpackConfig((c) => ({ ...c, module: { ...c.module, rules: [{ test: /captured[\\/].*\.(html|css)$/, type: 'asset/source' }, ...(c.module?.rules ?? []).map((r) => (r && typeof r === 'object' && r.test instanceof RegExp && r.test.test('x.css') ? { ...r, exclude: /captured/ } : r))] } }));
