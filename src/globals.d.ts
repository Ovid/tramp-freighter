// Injected by Vite's define (shared-config.js).
declare const __APP_VERSION__: string;

// A JSDoc {Function} can't be passed where React expects a handler type.
// Method syntax is checked bivariantly even under strictFunctionTypes, so
// every handler fits this alias without `any`; its arguments stay unchecked
// until each prop gets a real signature (backlog).
type Callback = {
  bivarianceHack(...args: unknown[]): unknown;
}['bivarianceHack'];
