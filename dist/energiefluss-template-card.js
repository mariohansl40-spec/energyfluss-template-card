/* Energiefluss Template Card — configurable Home Assistant Lovelace custom card */
class EnergieflussTemplateCard extends HTMLElement {
  static getConfigElement(){return document.createElement("energiefluss-template-editor");}
  static getStubConfig(){return {type:"custom:energiefluss-template-card"};}
  setConfig(config){this.config={...config};this.render();}
  set hass(hass){this._hass=hass;this.render();}
  connectedCallback(){this.render();}
  renderSvg(){
    const states=this._hass.states;
const read = id => {
    const raw = id ? states[id]?.state : undefined;
    if (raw === undefined || raw === '' ||
        raw === 'unknown' || raw === 'unavailable') return null;
    const n = Number(raw);
    return Number.isFinite(n) ? n : null;
  };

  const pv = read(this.config.pv_power);
  const soc = read(this.config.battery_soc);
  const bat = read(this.config.battery_power);
  const out = read(this.config.inverter_power);
  const net = read(this.config.grid_power);
  const home = read(this.config.home_power);

  const temperature = read(
    this.config.battery_temperature
  );
  const temperatureText = temperature === null
    ? '— °C'
    : temperature.toLocaleString('de-DE', {
        minimumFractionDigits: 1,
        maximumFractionDigits: 1
      }) + ' °C';

  const restState = states[this.config.battery_runtime]?.state;
  const restText = !restState ||
    ['unknown', 'unavailable'].includes(restState)
    ? 'Lade-/Restlaufzeit nicht verfügbar'
    : /^(Reicht bis|Voll um)/.test(restState)
      ? '≈ ' + restState
      : restState;

  const escapeXml = value => String(value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');

  const todayEntity = states[
    this.config.pv_today
  ];
  const todayRaw = todayEntity?.state;
  const todayNumber = todayRaw === undefined ||
    ['unknown', 'unavailable', ''].includes(todayRaw)
    ? null : Number(todayRaw);
  const todayUnit = String(
    todayEntity?.attributes?.unit_of_measurement || ''
  ).trim().toLowerCase();
  const energyFactor = {
    wh: 0.001, kwh: 1, mwh: 1000
  }[todayUnit];
  const today = todayNumber !== null &&
    Number.isFinite(todayNumber) &&
    energyFactor !== undefined
    ? todayNumber * energyFactor : null;
  const todayText = today === null
    ? '— kWh'
    : today.toLocaleString('de-DE', {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2
      }) + ' kWh';

  const validSoc = soc !== null && soc >= 0 && soc <= 100;
  const batteryFill = validSoc ? soc / 100 : 0;
  const batteryColor = !validSoc ? '#718494' :
    soc <= 8 ? '#ff7979' :
    soc <= 20 ? '#ffca58' : '#65ffc0';

  const timeAvailable = !!restState &&
    !['unknown', 'unavailable', 'Keine Daten'].includes(restState);
  const pvAvailable = pv !== null && today !== null;
  const batteryAvailable = validSoc && bat !== null &&
    out !== null && temperature !== null && timeAvailable;
  const allAvailable = pvAvailable && batteryAvailable &&
    net !== null && home !== null;
  const availabilityColor = allAvailable
    ? '#65ffc0' : '#93a8b8';
  const availabilityText = allAvailable
    ? 'Sensoren verfügbar' : 'Einige Werte fehlen';

  let supplyText = 'Status nicht verfügbar';
  let supplyColor = '#93a8b8';

  if (out !== null && net !== null && home !== null) {
    const tolerance = Math.max(15, Math.abs(home) * 0.05);

    if (home < 0 || out < 0) {
      supplyText = 'Werte prüfen';
    } else if (Math.abs(out + net - home) > tolerance) {
      supplyText = 'Werte werden aktualisiert';
    } else if (net < -10) {
      supplyText = 'Überschuss ins Netz';
      supplyColor = '#71cfff';
    } else if (home <= 5) {
      supplyText = 'Geringer Hausverbrauch';
    } else if (net <= 0 && out >= home * 0.95) {
      supplyText = 'Selbst versorgt';
      supplyColor = '#65ffc0';
    } else if (net <= 10 && out >= home * 0.95) {
      supplyText = 'Fast vollständig selbst versorgt';
      supplyColor = '#65ffc0';
    } else {
      supplyText = 'Netzbezug';
      supplyColor = '#ffca58';
    }
  }

  const watts = n => n === null ? '— W' :
    `${Math.round(n).toLocaleString('de-DE')} W`;

  const line = (d, color, value, reverse = false) => {
    const active = value !== null &&
      Number.isFinite(value) && Math.abs(value) > 2;

    const duration = 3;
    const phase = (Date.now() / 1000) % duration;
    const direction = reverse ? '1;0' : '0;1';

    const track = `
      <path d="${d}" fill="none" stroke="${color}"
        stroke-width="2" stroke-linecap="round"
        opacity="${active ? .45 : .15}"/>
    `;

    if (!active) return track;

    const dots = [0, 1].map(i => {
      const start = (
        phase + i * duration / 2
      ) % duration;

      return `
        <circle r="3" fill="${color}">
          <animateMotion
            path="${d}"
            dur="${duration}s"
            begin="-${start.toFixed(3)}s"
            repeatCount="indefinite"
            keyPoints="${direction}"
            keyTimes="0;1"
            calcMode="linear"/>
        </circle>
      `;
    }).join('');

    return `<g>${track}${dots}</g>`;
  };

  const charge = bat === null ? '0 W' :
    bat > 2 ? `Lädt · ${watts(bat)}` :
    bat < -2 ? `Entlädt · ${watts(-bat)}` :
    'Ladebilanz · 0 W';

  return `
    <svg xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 900 560"
      preserveAspectRatio="xMidYMid meet"
      style="display:block;width:100%;height:100%;font-family:Arial,sans-serif">

      <text x="25" y="38" fill="white"
        font-size="28" font-weight="bold">${escapeXml(this.config.title || "Energie zuhause")}</text>

      <image
        href="${escapeXml(this.config.house_image || new URL('./haus.png', import.meta.url).href)}"
        x="350" y="72" width="530" height="374"
        preserveAspectRatio="xMidYMid meet"/>

      <rect x="26" y="70" width="285" height="130"
        rx="18" fill="#102f40" stroke="#406275"/>

      <image
        href="${escapeXml(this.config.solar_image || new URL('./solar.png', import.meta.url).href)}"
        x="32" y="90" width="95" height="65"
        preserveAspectRatio="xMidYMid meet"/>

      <circle cx="121" cy="97" r="4"
        fill="${pvAvailable ? '#65ffc0' : '#93a8b8'}"/>

      <text x="135" y="103" fill="#ff9f1c"
        font-size="18">PV-Leistung</text>
      <text x="135" y="141" fill="white"
        font-size="${pv === null ? 20 : 30}"
        font-weight="bold">${watts(pv)}</text>
      <text x="135" y="179" fill="#b7cfdd"
        font-size="15">Ertrag heute: ${todayText}</text>

      ${line('M100 207 L100 265', '#ff9f1c', pv)}

      <image
        href="${escapeXml(this.config.battery_image || new URL('./speicher.png', import.meta.url).href)}"
        x="28" y="246" width="145" height="235"
        preserveAspectRatio="xMidYMid meet"/>

      <circle cx="176" cy="251" r="4"
        fill="${batteryAvailable ? '#65ffc0' : '#93a8b8'}"/>

      <text x="188" y="257" fill="white"
        font-size="20" font-weight="bold">${escapeXml(this.config.battery_brand || "Batteriespeicher")}</text>
      <text x="188" y="283" fill="#b7cfdd"
        font-size="18">${escapeXml(this.config.battery_model || "")}</text>

      <text x="188" y="330" fill="${batteryColor}"
        font-size="${validSoc ? 40 : 21}"
        font-weight="bold">
        ${validSoc ? Math.round(soc) + ' %' : '0 %'}
      </text>

      <rect x="188" y="342" width="150" height="10"
        rx="5" fill="#173d4f" stroke="#64889d"/>
      <rect x="188" y="342"
        width="${(150 * batteryFill).toFixed(1)}"
        height="10" rx="5" fill="${batteryColor}"/>
      <path d="M200 340 L200 355"
        stroke="#0b2030" stroke-width="2"/>

      <text x="188" y="369" fill="#93adbf"
        font-size="11">Reserve ${Number.isFinite(Number(this.config.reserve_percent)) ? Number(this.config.reserve_percent) : 8} %</text>
      <text x="188" y="392" fill="#b7cfdd"
        font-size="16">${charge}</text>

      ${line(
        'M165 407 L390 407 Q410 407 410 385 L410 370 L500 370',
        '#65ffc0', out
      )}

      <text x="300" y="433" text-anchor="middle"
        fill="#b7cfdd" font-size="17">Ausgangsleistung</text>
      <text x="300" y="463" text-anchor="middle"
        fill="#65ffc0" font-size="28"
        font-weight="bold">${watts(out)}</text>

      <rect x="548" y="235" width="279" height="126"
        rx="19" fill="#082a25" fill-opacity=".95"
        stroke="#65ffc0" stroke-width="2"/>

      <text x="687" y="266" text-anchor="middle"
        fill="white" font-size="21">Hausverbrauch</text>
      <text x="687" y="310" text-anchor="middle"
        fill="#65ffc0"
        font-size="${home === null ? 26 : 43}"
        font-weight="bold">${watts(home)}</text>

      <rect x="559" y="323" width="257" height="26"
        rx="13" fill="${supplyColor}" fill-opacity=".16"/>
      <text x="687" y="341" text-anchor="middle"
        fill="${supplyColor}" font-size="13">
        ${supplyText}
      </text>

      ${line(
        'M686 455 L686 361',
        '#71cfff',
        net, net !== null && net < 0
      )}

      <rect x="588" y="386" width="198" height="32"
        rx="16" fill="#102f40" stroke="#45697b"/>
      <text x="687" y="408" text-anchor="middle"
        fill="#b7cfdd" font-size="17">${escapeXml(this.config.grid_label || "Netzzähler")}</text>

      <text x="720" y="457" fill="#b7cfdd" font-size="18">
        ${net === null ? 'Netz' : net < 0 ? 'Einspeisung' : 'Netzbezug'}
      </text>
      <text x="720" y="492"
        fill="${net !== null && net < 0 ? '#71cfff' : '#ffca58'}"
        font-size="28" font-weight="bold">
        ${watts(net === null ? null : Math.abs(net))}
      </text>

      <image
        href="${escapeXml(this.config.grid_image || new URL('./strom.png', import.meta.url).href)}"
        x="650" y="455" width="72" height="82"
        preserveAspectRatio="xMidYMid meet"/>

      <rect x="20" y="480" width="560" height="70"
        rx="12" fill="#0b2030" stroke="#35576d"/>

      <text x="32" y="505" fill="#b7cfdd"
        font-size="19">Temperatur</text>
      <text x="568" y="505" text-anchor="end"
        fill="#ffffff" font-size="19">
        ${temperatureText}
      </text>

      <path d="M32 516 L568 516"
        stroke="#35576d" stroke-width="1"/>

      <text x="32" y="541" fill="#ffffff" font-size="18">
        ${escapeXml(restText)}
      </text>

      <circle cx="711" cy="546" r="4"
        fill="${availabilityColor}"/>
      <text x="722" y="550"
        fill="${availabilityColor}" font-size="12">
        ${availabilityText}
      </text>
    </svg>`;
  }
  render(){
    if(!this.config||!this._hass)return;
    if(!this.shadowRoot)this.attachShadow({mode:"open"});
    this.shadowRoot.innerHTML=`<style>:host{display:block}ha-card{box-sizing:border-box;overflow:hidden;padding:6px;border-radius:22px;border:1px solid #35576d;background:radial-gradient(ellipse at 70% 35%,#183b50,#091d2c 75%);height:auto;min-height:320px}svg{display:block;width:100%;height:auto;max-height:650px}</style><ha-card>${this.renderSvg()}</ha-card>`;
  }
  getCardSize(){return 7;}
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
      title:"Titel",battery_brand:"Batterie-Marke",battery_model:"Batterie-Modell",grid_label:"Netzzähler-Bezeichnung",house_image:"Bild Haus (URL)",solar_image:"Bild Solar (URL)",battery_image:"Bild Speicher (URL)",grid_image:"Bild Strom (URL)",reserve_percent:"Batteriereserve (%)",pv_power:"PV-Leistung",battery_soc:"Batterie-Ladestand",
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
      Object.entries(fields).map(([key,label])=>`<div><label for="field-${key}">${label}</label><input id="field-${key}" data-key="${key}" type="text" autocomplete="off" value="${esc(this.config[key]||"")}" placeholder="${key==="title"?"Energiefluss":"Sensor suchen oder ID eingeben"}">${(["title","battery_brand","battery_model","grid_label","house_image","solar_image","battery_image","grid_image","reserve_percent"].includes(key))?"":`<div class="results" data-results="${key}"></div>`}</div>`).join("")+
      `</div>`;
    const sensorIds=Object.keys(this._hass.states).filter(id=>id.startsWith("sensor.")).sort();
    const closeAll=()=>this.shadowRoot.querySelectorAll(".results").forEach(x=>x.classList.remove("open"));
    this.shadowRoot.querySelectorAll("input[data-key]").forEach(input=>{
      const key=input.dataset.key;
      const results=this.shadowRoot.querySelector(`[data-results="${key}"]`);
      const isSensor=key!=="title" && !["battery_brand","battery_model","grid_label","house_image","solar_image","battery_image","grid_image","reserve_percent"].includes(key);
      const show=()=>{
        if(!results || !isSensor)return;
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
