import { App } from "./App.js";
import { createNotionClient } from "./notion/NotionClient.js";

interface Global {
    App: typeof App;
    InitDatabase: () => void;
}
declare const global: Global;

// entry points
global.App = App;
global.InitDatabase = () => {
    createNotionClient().initDatabase();
};
