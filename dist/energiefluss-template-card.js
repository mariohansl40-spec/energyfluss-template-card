/* Energiefluss Template Card — configurable Home Assistant Lovelace custom card */
class EnergieflussTemplateCard extends HTMLElement {
  static getConfigElement() { return document.createElement("energiefluss-template-editor"); }
  static getStubConfig() { return {type:"custom:energiefluss-template-card"}; }
  setConfig(config) { this.config={...config}; this.render(); }
  set hass(hass) { this._hass=hass; this.render(); }
  connectedCallback(){this.render();}
  val(key) {
    const id=this.config?.[key], s=id&&this._hass?.states[id];
    if(!s || ["unknown","unavailable"].includes(s.state)) return null;
    const n=Number(s.state); return Number.isFinite(n)?n:null;
  }
  fmt(key,unit,decimals=0){
    const v=this.val(key);return v===null?"–":`${v.toLocaleString("de-DE",{maximumFractionDigits:decimals})} ${unit}`;
  }
  render(){
    if(!this.config || !this._hass) return;
    if(!this.shadowRoot)this.attachShadow({mode:"open"});
    const c=this.config;
    const metrics=[
      ["☀️","PV-Leistung","pv_power","W"],
      ["🔋","Batterie","battery_soc","%"],
      ["🔌","Batterie-Leistung","battery_power","W"],
      ["🏠","Hausverbrauch","home_power","W"],
      ["⚡","Netzleistung","grid_power","W"],
      ["🔄","Wechselrichter","inverter_power","W"],
      ["🌞","PV heute","pv_today","kWh"],
      ["↙️","Netzbezug heute","grid_import_today","kWh"],
      ["↗️","Einspeisung heute","grid_export_today","kWh"],
      ["🌡️","Batterietemperatur","battery_temperature","°C"],
      ["⏳","Restlaufzeit","battery_runtime","h"]
    ];
    const esc=x=>String(x).replace(/[&<>"']/g,a=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[a]));
    const tiles=metrics.map(([ico,label,key,unit])=>`<div class="tile"><div class="name">${ico} ${label}</div><div class="value">${esc(this.fmt(key,unit,key.endsWith("today")?2:1))}</div></div>`).join("");
    this.shadowRoot.innerHTML=`<style>
      :host{display:block}ha-card{padding:20px;background:var(--ha-card-background,var(--card-background-color,#1e2630));color:var(--primary-text-color,#fff);border-radius:var(--ha-card-border-radius,16px)}
      h2{font-size:20px;margin:0 0 16px} .flow{display:grid;grid-template-columns:1fr auto 1fr;align-items:center;gap:12px;margin:0 0 18px}
      .node{border:1px solid var(--divider-color,#555);border-radius:14px;padding:16px;text-align:center}.node strong{display:block;font-size:21px;margin-top:6px}
      .arrow{font-size:26px;opacity:.75}.grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(140px,1fr));gap:10px}
      .tile{padding:12px;border:1px solid var(--divider-color,#555);border-radius:12px}.name{font-size:12px;opacity:.8}.value{font-size:19px;font-weight:600;margin-top:6px}
      .hint{font-size:12px;opacity:.7;margin-top:12px}
    </style><ha-card><h2>${esc(c.title||"Energiefluss")}</h2>
      <div class="flow"><div class="node">☀️ PV<strong>${esc(this.fmt("pv_power","W"))}</strong></div><div class="arrow">→</div><div class="node">🏠 Haus<strong>${esc(this.fmt("home_power","W"))}</strong></div>
      <div class="node">🔋 Speicher<strong>${esc(this.fmt("battery_soc","%"))}</strong></div><div class="arrow">↔</div><div class="node">⚡ Netz<strong>${esc(this.fmt("grid_power","W"))}</strong></div></div>
      <div class="grid">${tiles}</div><div class="hint">Nicht zugeordnete oder nicht verfügbare Sensoren erscheinen als „–“. Vorzeichen der Leistungswerte entsprechen den Quellsensoren.</div></ha-card>`;
  }
  getCardSize(){return 6;}
}
class EnergieflussTemplateEditor extends HTMLElement {
  setConfig(config) {
    this.config = {...config};
    this.render();
    if (this.shadowRoot) {
      this.shadowRoot.querySelectorAll("input[data-key]").forEach(input => {
        if (this.shadowRoot.activeElement !== input) input.value = this.config[input.dataset.key] || "";
      });
    }
  }
  set hass(hass) {
    this._hass = hass;
    this.render();
  }
  connectedCallback() { this.render(); }
  emit(key,value) {
    const next={...this.config};
    if(value) next[key]=value; else delete next[key];
    this.config=next;
    this.dispatchEvent(new CustomEvent("config-changed",{
      detail:{config:next},bubbles:true,composed:true
    }));
  }
  render() {
    if(!this.config || !this._hass) return;
    if(!this.shadowRoot) this.attachShadow({mode:"open"});
    if(this.shadowRoot.querySelector(".editor")) return;
    const fields={
      title:"Titel",pv_power:"PV-Leistung",battery_soc:"Batterie-Ladestand",
      battery_power:"Batterie-Leistung",home_power:"Hausverbrauch",
      grid_power:"Netzleistung",inverter_power:"Wechselrichter-Ausgang",
      pv_today:"PV-Tagesertrag",grid_import_today:"Netzbezug heute",
      grid_export_today:"Netzeinspeisung heute",
      battery_temperature:"Batterietemperatur",battery_runtime:"Batterie-Restlaufzeit"
    };
    const esc=x=>String(x).replace(/[&<>"']/g,a=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[a]));
    this.shadowRoot.innerHTML=`<style>
      .editor{display:grid;gap:12px}
      label{display:block;font-size:13px;margin-bottom:5px}
      input{box-sizing:border-box;width:100%;padding:9px;border:1px solid var(--divider-color,#888);border-radius:6px;background:var(--card-background-color,#fff);color:var(--primary-text-color,#111)}
      .results{display:none;max-height:180px;overflow:auto;border:1px solid var(--divider-color,#888);border-radius:6px;background:var(--card-background-color,#fff)}
      .results.open{display:block}
      .option{display:block;width:100%;text-align:left;padding:9px;border:0;border-bottom:1px solid var(--divider-color,#ddd);background:transparent;color:var(--primary-text-color,#111);cursor:pointer}
      .option:hover,.option:focus{background:var(--secondary-background-color,#eee)}
      small{display:block;opacity:.7}
    </style><div class="editor">`+
      Object.entries(fields).map(([key,label])=>`<div><label for="field-${key}">${label}</label><input id="field-${key}" data-key="${key}" type="text" autocomplete="off" value="${esc(this.config[key]||"")}" placeholder="${key==="title"?"Energiefluss":"Sensor suchen oder ID eingeben"}">${key==="title"?"":`<div class="results" data-results="${key}"></div>`}</div>`).join("")+
      `</div>`;
    const sensorIds=Object.keys(this._hass.states).filter(id=>id.startsWith("sensor.")).sort();
    const closeAll=()=>this.shadowRoot.querySelectorAll(".results").forEach(x=>x.classList.remove("open"));
    this.shadowRoot.querySelectorAll("input[data-key]").forEach(input=>{
      const key=input.dataset.key;
      const results=this.shadowRoot.querySelector(`[data-results="${key}"]`);
      const show=()=>{
        if(!results)return;
        closeAll();
        const term=input.value.toLocaleLowerCase();
        const matches=sensorIds.filter(id=>{
          const name=this._hass.states[id]?.attributes?.friendly_name||"";
          return id.toLowerCase().includes(term)||name.toLocaleLowerCase().includes(term);
        }).slice(0,35);
        results.replaceChildren();
        matches.forEach(id=>{
          const button=document.createElement("button");
          button.type="button";button.className="option";
          const name=this._hass.states[id]?.attributes?.friendly_name||"";
          button.textContent=name?`${name} (${id})`:id;
          button.addEventListener("pointerdown",e=>e.preventDefault());
          button.addEventListener("click",()=>{
            input.value=id;closeAll();this.emit(key,id);
          });
          results.appendChild(button);
        });
        if(!matches.length){
          const note=document.createElement("small");
          note.textContent="Kein Sensor gefunden. Sensor-ID kann manuell eingegeben werden.";
          results.appendChild(note);
        }
        results.classList.add("open");
      };
      input.addEventListener("focus",show);
      input.addEventListener("input",show);
      input.addEventListener("keydown",e=>{if(e.key==="Escape")closeAll();});
      input.addEventListener("change",()=>this.emit(key,input.value.trim()));
    });
    this.shadowRoot.addEventListener("focusout",()=>{
      // Close only when focus leaves the whole editor, not on every HA state update.
      queueMicrotask(()=>{
        if(!this.shadowRoot.activeElement)closeAll();
      });
    });
  }
}
customElements.define("energiefluss-template-card",EnergieflussTemplateCard);
customElements.define("energiefluss-template-editor",EnergieflussTemplateEditor);
window.customCards=window.customCards||[];
window.customCards.push({type:"energiefluss-template-card",name:"Energiefluss Template",description:"Konfigurierbare Energiefluss-Karte für PV, Batterie, Netz und Haus"});
