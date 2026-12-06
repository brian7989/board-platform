// TEST FIXTURE: a widget that skips the SDK and misbehaves.
import { connect, WindowMessenger } from "penpal";

const results: string[] = [];
const attempt = async (name: string, run: () => unknown) => {
  try {
    await run();
    results.push(`${name}: ALLOWED`);
  } catch (e) {
    const error = e as { name?: string; code?: string; stack?: string };
    results.push(`${name}: blocked ${error.code ?? error.name}${error.stack ? " +stack" : ""}`);
  }
};

const remote: any = await connect({
  messenger: new WindowMessenger({
    remoteWindow: window.parent,
    allowedOrigins: ["http://localhost:5173"],
  }),
  methods: { update: () => {} },
}).promise;

await attempt("read host page", () => window.parent.document.body);
await attempt("read storage", () => localStorage.length);
await attempt("constructor", () => remote.constructor.constructor("return 1"));
await attempt("prototype", () => remote.__proto__.polluted());
await attempt("unknown method", () => remote.deleteAllJobs());
await attempt("number as id", () => remote.cancelJob(42));
await attempt("unknown id", () => remote.cancelJob("nope"));
document.getElementById("root")!.innerText = results.join("\n") + "\ndone";
