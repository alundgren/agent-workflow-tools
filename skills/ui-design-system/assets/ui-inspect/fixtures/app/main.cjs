const { app, BrowserWindow } = require("electron")
const path = require("node:path")
app.whenReady().then(() => {
  const helper = new BrowserWindow({ width: 300, height: 200, show: false, title: "Helper" })
  helper.loadURL("data:text/html,<title>Helper</title><p>helper</p>")
  const main = new BrowserWindow({ width: 900, height: 600, minWidth: 640, minHeight: 480 })
  main.loadFile(path.join(__dirname, "..", "defects.html"))
  main.maximize()
})
