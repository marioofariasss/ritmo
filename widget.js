// Ritmo para Scriptable no iPhone. Cole o código em um novo script.
// Este widget apenas abre links. Não lê dados nem executa requisições.
const base = "https://marioofariasss.github.io/ritmo/"
const links = [
  ["Timer", "", "#c0fa58"],
  ["Cronômetro", "?modo=cronometro", "#67d6ff"],
  ["HIIT", "?treino=hiit", "#ffb369"],
  ["Tabata", "?treino=tabata", "#c0acff"]
]
const widget = new ListWidget()
widget.backgroundColor = new Color("#101113")
widget.setPadding(12, 14, 12, 14)
widget.url = base
function textAt(item, name, size, color) {
  const label = item.addText(name)
  label.textColor = new Color(color)
  label.font = Font.boldSystemFont(size)
  label.lineLimit = 1
  label.minimumScaleFactor = 0.7
}
textAt(widget, "Ritmo", 19, "#c0fa58")
widget.addSpacer()
if (config.widgetFamily === "small") {
  const choice = String(args.widgetParameter || "").trim().toLowerCase()
  const [label, path, color] = links.find(row => row[0].toLowerCase() === choice) || links[0]
  textAt(widget, label, 22, "#ffffff")
  widget.addSpacer(4)
  textAt(widget, "ABRIR", 13, color)
  widget.url = base + path
} else {
  for (let i=0; i<4; i+=2) {
    const row = widget.addStack()
    row.layoutHorizontally()
    for (let j=i; j<i+2; j++) {
      const [label, path, color] = links[j]
      const box = row.addStack()
      box.backgroundColor = new Color("#25282b")
      box.cornerRadius = 12
      box.setPadding(9, 5, 9, 5)
      box.url = base + path
      box.addSpacer()
      textAt(box, label, 14, color)
      box.addSpacer()
      if (j === i) row.addSpacer(7)
    }
    if (i === 0) widget.addSpacer(7)
  }
}
Script.setWidget(widget)
if (!config.runsInWidget) await widget.presentMedium()
Script.complete()
