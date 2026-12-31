// A WebGL2 context that draws nothing and writes down every call, so that a test without a browser can count programs, uploads and questions.
const known = {
  VERSION: 0x1f02,
  SHADING_LANGUAGE_VERSION: 0x8b8c,
  SCISSOR_BOX: 0x0c10,
  VIEWPORT: 0x0ba2,
  UNSIGNALED: 0x9118,
  SIGNALED: 0x9119,
};
export function fakeGL() {
  const state = { log: [], lost: false, waits: 2, sources: new Map(), parts: new Map() };
  const numbers = { ...known };
  let next = 1;
  const answers = {
    getContextAttributes: () => ({}),
    isContextLost: () => state.lost,
    getExtension: (name) => (/multisampled_render/.test(name) ? null : {}),
    getSupportedExtensions: () => [],
    getShaderPrecisionFormat: () => ({ precision: 23, rangeMin: 127, rangeMax: 127 }),
    getParameter: (p) =>
      ({ [known.VERSION]: "WebGL 2.0", [known.SHADING_LANGUAGE_VERSION]: "WebGL GLSL ES 3.00" })[p] ??
      ([known.SCISSOR_BOX, known.VIEWPORT].includes(p) ? [0, 0, 375, 812] : 16),
    shaderSource: (shader, text) => state.sources.set(shader, text),
    attachShader: (program, shader) => state.parts.set(program, [...(state.parts.get(program) ?? []), shader]),
    getProgramParameter: (program, p) => {
      if (p === numbers.ACTIVE_UNIFORMS || p === numbers.ACTIVE_ATTRIBUTES) return 0;
      return p !== numbers.LINK_STATUS || !state.parts.get(program).some((shader) => state.sources.get(shader).includes("not a shader"));
    },
    getProgramInfoLog: () => "",
    getShaderInfoLog: () => "",
    getError: () => 0,
    checkFramebufferStatus: () => 36053,
    fenceSync: () => ({ left: state.waits }),
    getSyncParameter: (f) => (state.lost ? null : f.left-- > 0 ? known.UNSIGNALED : known.SIGNALED),
    getAttribLocation: () => 0,
    getUniformLocation: () => ({}),
    getUniformBlockIndex: () => 0,
  };
  const gl = new Proxy(
    {},
    {
      get(_, key) {
        if (typeof key !== "string") return undefined;
        if (key.startsWith("drawingBuffer")) return 375;
        if (/^[A-Z][A-Z0-9_]*$/.test(key)) {
          numbers[key] ??= 0x100000 + Object.keys(numbers).length;
          return numbers[key];
        }
        return (...args) => {
          state.log.push(key);
          return answers[key] ? answers[key](...args) : key.startsWith("create") ? { id: next++ } : undefined;
        };
      },
      set: () => true,
    },
  );
  const heard = {};
  const canvas = {
    width: 375,
    height: 812,
    style: {},
    getContext: () => gl,
    setAttribute() {},
    addEventListener(name, act) {
      heard[name] = [...(heard[name] ?? []), act];
    },
    removeEventListener() {},
    getBoundingClientRect: () => ({ width: 375, height: 812 }),
    say: (name) => {
      for (const act of heard[name] ?? []) act({ preventDefault() {} });
    },
  };
  return { gl, canvas, state };
}
