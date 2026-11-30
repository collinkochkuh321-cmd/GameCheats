const statusEl=document.querySelector("#status"),heroTitle=document.querySelector("#hero-title"),heroDesc=document.querySelector("#hero-desc"),notice=document.querySelector("#notice");
let connected=false;
function setEnabled(enabled){document.querySelectorAll("input[data-cheat],input[data-world],#speed").forEach(el=>el.disabled=!enabled);}
setEnabled(false);
function render(state){
  connected=state.connected;
  const online=state.running;
  statusEl.className="status "+(connected?"on":"off");
  statusEl.querySelector("span").textContent=connected?"Minecraft verbunden":online?"Minecraft läuft – Mod fehlt":"Minecraft nicht erkannt";
  heroTitle.textContent=connected?"Minecraft ist bereit":online?"Minecraft wurde gestartet":"Warte auf Minecraft";
  heroDesc.textContent=connected?`Fabric-Verbindung aktiv · ${state.version||"Version unbekannt"} · ${state.world?"Welt geöffnet":"Noch keine Welt geöffnet"}`:online?"Java läuft, aber der GameCheats-Fabric-Mod antwortet nicht.":"Starte Minecraft über den LabyLauncher.";
  notice.innerHTML=connected?"<b>Verbunden</b><span>Cheats sind verfügbar. Nur in deiner lokalen Einzelspielerwelt verwenden.</span>":"<b>Verbindung ausstehend</b><span>Installiere den GameCheats-Fabric-Mod passend zu deiner Minecraft-Version und starte eine Einzelspielerwelt.</span>";
  setEnabled(connected&&state.world);
}
window.gameCheats.getState().then(render);
window.gameCheats.onState(render);
document.querySelectorAll("[data-cheat]").forEach(el=>el.addEventListener("change",async()=>{const r=await window.gameCheats.setCheat(el.dataset.cheat,el.checked);if(!r?.ok){el.checked=false;alert(r?.error||"Aktion fehlgeschlagen");}}));
document.querySelectorAll("[data-world]").forEach(el=>el.addEventListener("change",async()=>{const r=await window.gameCheats.setWorld(el.dataset.world,el.checked);if(!r?.ok){el.checked=false;alert(r?.error||"Aktion fehlgeschlagen");}}));
const speed=document.querySelector("#speed"),speedValue=document.querySelector("#speed-value");
speed.addEventListener("input",()=>speedValue.textContent=speed.value+"×");
speed.addEventListener("change",async()=>{const r=await window.gameCheats.setSpeed(speed.value);if(!r?.ok)alert(r?.error||"Aktion fehlgeschlagen");});
