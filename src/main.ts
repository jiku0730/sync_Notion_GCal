import { App } from "./App.js";

interface Global {
    App: typeof App;
}
declare const global: Global;
// entry points
global.App = App;
