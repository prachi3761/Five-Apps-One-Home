const pages = ["home","client-call","projects","clients","finance","hiring","sales","design"];
const pagesEls = Object.fromEntries(pages.map(id => [id, document.getElementById(`page-${id}`)]));
const sidebar = document.getElementById("sidebar");
const roleSelect = document.getElementById("role-select");
const toast = document.getElementById("toast");
let toastTimer;
let studioData = null;
let currentRole = "manager";
let currentClient = "Acme Studio";

function notify(message){
  toast.textContent = message;
  toast.classList.add("show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(()=>toast.classList.remove("show"),2600);
}
function roleConfig(){ return studioData?.roles?.[currentRole] || {name:"Alex Kim",title:"Studio manager",modules:["projects","clients","finance","hiring","sales"]}; }
function allowedView(view){
  if(view==="home" || view==="design") return true;
  if(view==="client-call") return roleConfig().modules.includes("clients");
  return roleConfig().modules.includes(view);
}
function setActiveNavigation(view){
  document.querySelectorAll(".nav-item[data-view]").forEach(btn=>{
    let active=btn.dataset.view===view;
    if(view==="client-call") active=btn.dataset.view==="clients";
    btn.classList.toggle("active",active);
    btn.setAttribute("aria-current",active?"page":"false");
  });
}
function showView(view,opts={}){
  if(!pagesEls[view]) view="home";
  if(!allowedView(view)){
    notify("This workspace is not included in the current role.");
    view="home";
  }
  pages.forEach(id=>pagesEls[id].classList.toggle("hidden",id!==view));
  const labels={"client-call":"Before the client call","design":"Design system"};
  document.getElementById("crumb").textContent=labels[view] || view[0].toUpperCase()+view.slice(1);
  setActiveNavigation(view);
  if(opts.push!==false && location.hash!==`#${view}`) history.pushState({client:currentClient},"",`#${view}`);
  else history.replaceState({client:currentClient},"",`#${view}`);
  sidebar.classList.remove("open");
  window.scrollTo({top:0});
}
window.addEventListener("popstate",e=>{
  const view=location.hash.replace("#","")||"home";
  if(e.state?.client) renderClient(e.state.client);
  showView(pagesEls[view]?view:"home",{push:false});
});
function renderAttention(){
  if(!studioData) return;
  const list=document.getElementById("attention-list");
  const permitted=studioData.attention.filter(item=>{
    const module=item.area.toLowerCase();
    return roleConfig().modules.includes(module);
  });
  list.innerHTML=permitted.map(item=>{
    const icon={Projects:"▦",Finance:"₹",Hiring:"↗",Sales:"◎",Clients:"◎"}[item.area]||"•";
    const mark=item.waiting==="client"?"mark-amber":item.area==="Finance"?"mark-amber":"mark-blue";
    const status=item.waiting==="client"?"Waiting on client":"Waiting on us";
    return `<article class="attention-item"><span class="priority-mark ${mark}">${icon}</span><div class="attention-copy"><div class="attention-title">${item.title} <span class="status ${item.waiting==="client"?"status-wait-client":"status-wait-us"}">${status}</span></div><p>${item.area} · ${item.client} · ${item.detail}</p></div><span class="owner-mini">${item.owner}</span></article>`;
  }).join("") || '<div class="empty-demo"><span>◇</span><b>No open priorities</b><small>New work will appear here.</small></div>';
  const waitingClient=permitted.filter(x=>x.waiting==="client").length;
  const waitingUs=permitted.filter(x=>x.waiting==="us").length;
  const totalWaiting=Math.max(waitingClient+waitingUs,1);
  document.getElementById("bar-wait-client").style.width=`${Math.round(waitingClient/totalWaiting*100)}%`;
  document.getElementById("bar-wait-us").style.width=`${Math.round(waitingUs/totalWaiting*100)}%`;
  document.getElementById("metric-wait-client").textContent=String(waitingClient).padStart(2,"0");
  document.getElementById("metric-wait-us").textContent=String(waitingUs).padStart(2,"0");
  document.getElementById("split-wait-client").textContent=String(waitingClient).padStart(2,"0");
  document.getElementById("split-wait-us").textContent=String(waitingUs).padStart(2,"0");
  const activeProjects=studioData.projects.length;
  document.getElementById("metric-active-projects").textContent=String(activeProjects).padStart(2,"0");
  const invoiceTotal=studioData.invoices.reduce((sum,invoice)=>sum+invoice.amount,0);
  document.getElementById("metric-finance").textContent=`₹${(invoiceTotal/100000).toFixed(1)}L`;
  const projectRows=document.getElementById("projects-rows");
  if(projectRows) projectRows.innerHTML=studioData.projects.map(project=>`<tr><td><b>${project.name}</b><small>${project.description}</small></td><td>${project.client}</td><td>${project.owner}</td><td><span class="status ${project.status==="Client review"?"status-wait-client":"status-wait-us"}">${project.status}</span></td><td>${project.milestone}</td></tr>`).join("");
  const money=value=>`₹${Number(value).toLocaleString("en-IN")}`;
  const financeRows=document.getElementById("finance-rows");
  if(financeRows) financeRows.innerHTML=studioData.invoices.map(invoice=>`<tr><td><b>${invoice.id}</b><small>${invoice.description||"Studio services"}</small></td><td>${invoice.client}</td><td>${money(invoice.amount)}</td><td>${invoice.due||"—"}</td><td>${tag(invoice.status==="overdue"?"client":invoice.status==="draft"?"us":null,invoice.status[0].toUpperCase()+invoice.status.slice(1))}</td></tr>`).join("");
  const hiringRows=document.getElementById("hiring-rows");
  if(hiringRows) hiringRows.innerHTML=studioData.candidates.map(candidate=>`<tr><td><b>${candidate.name}</b><small>${candidate.email||"Candidate profile"}</small></td><td>${candidate.role}</td><td>${tag(candidate.waiting||null,candidate.stage)}</td><td>${candidate.owner||"Hiring team"}</td><td>${candidate.nextStep||candidate.stage}</td></tr>`).join("");
  const salesRows=document.getElementById("sales-rows");
  if(salesRows) salesRows.innerHTML=studioData.opportunities.map(opportunity=>`<tr><td><b>${opportunity.name}</b><small>${opportunity.description}</small></td><td>${opportunity.client}</td><td>${money(opportunity.value)}</td><td>${tag(opportunity.waiting,opportunity.stage)}</td><td>${opportunity.nextAction}</td></tr>`).join("");
  const salesTotal=studioData.opportunities.reduce((sum,item)=>sum+item.value,0);
  const salesMetric=document.querySelector("#page-sales .metric-grid .metric-card strong");
  if(salesMetric) salesMetric.textContent=`₹${(salesTotal/100000).toFixed(1)}L`;
  const hiringMetric=document.querySelector("#page-hiring .metric-grid .metric-card:nth-child(2) strong");
  if(hiringMetric) hiringMetric.textContent=String(studioData.candidates.length).padStart(2,"0");
  const financeMetric=document.getElementById("metric-finance").closest(".metric-card");
  financeMetric.hidden=!roleConfig().modules.includes("finance");
  // Reflow metric cards to the modules available to the selected role.
  document.querySelectorAll("#page-home .metric-grid .metric-card").forEach(card=>{
    const label=card.querySelector(".metric-top span:first-child")?.textContent || card.querySelector(":scope > span")?.textContent || "";
    if(label==="Waiting on client" || label==="Waiting on us") card.hidden=false;
  });
  applyBriefVisibility();
  document.querySelectorAll(".module-card").forEach(card=>{
    const name=card.querySelector("b")?.textContent.toLowerCase();
    card.hidden=!!name && !roleConfig().modules.includes(name);
  });
  const greeting=document.getElementById("home-greeting");
  greeting.innerHTML=`Good morning, ${roleConfig().name.split(" ")[0]} <span class="wave">✳</span>`;
  const sub=document.querySelector(".priority-panel .panel-heading p"); if(sub) sub.textContent=`Prioritised across ${roleConfig().modules.length===5?"all five":"your "+roleConfig().modules.length} areas`;
  document.getElementById("profile-name").textContent=roleConfig().name;
  document.getElementById("profile-role").textContent=roleConfig().title;
  document.getElementById("profile-avatar").textContent=roleConfig().name.split(" ").map(part=>part[0]).join("").slice(0,2).toUpperCase();
  document.getElementById("top-avatar").textContent=roleConfig().name.split(" ").map(part=>part[0]).join("").slice(0,2).toUpperCase();
  document.querySelector(".priority-panel .count-pill").textContent=`${permitted.length} items`;
}
function setRole(role){
  currentRole=role;
  const allowed=roleConfig().modules;
  document.querySelectorAll("#main-nav .nav-item[data-view]").forEach(btn=>{
    btn.hidden=btn.dataset.view!=="home" && !allowed.includes(btn.dataset.view);
  });
  renderAttention();
  const active=location.hash.slice(1);
  if(active && !allowedView(active)) showView("home");
  else setActiveNavigation(active||"home");
  notify(role==="editor"?"Editor view: Projects and Clients are available.":"Studio manager view: all five workspaces are available.");
}
const TAG={us:["Waiting on us","status-wait-us"],client:["Waiting on client","status-wait-client"]};
function tag(waiting,neutralLabel){
  const t=TAG[waiting];
  return t?`<span class="status ${t[1]}">${t[0]}</span>`:`<span class="status status-neutral">${neutralLabel||"On track"}</span>`;
}
function applyBriefVisibility(){
  const modules=roleConfig().modules;
  document.querySelectorAll("#brief-grid [data-area], #brief-agenda [data-area]").forEach(el=>{
    el.hidden=!modules.includes(el.dataset.area);
  });
  const caption=document.getElementById("brief-areas");
  if(caption) caption.textContent=`${modules.length} connected areas`;
  // Counts reflect only what this role can see.
  const waiting=el=>el.dataset.waiting;
  const items=[...document.querySelectorAll("#brief-grid [data-area]:not([hidden])")];
  const us=items.filter(el=>waiting(el)==="us").length+(document.getElementById("brief-message-status").dataset.waiting==="us"?1:0);
  const cl=items.filter(el=>waiting(el)==="client").length+(document.getElementById("brief-message-status").dataset.waiting==="client"?1:0);
  document.getElementById("brief-wait-counts").innerHTML=
    `<span class="muted-caption">Whole account:</span><span class="status status-wait-us"><b>${us}</b> waiting on us</span><span class="status status-wait-client"><b>${cl}</b> waiting on client</span>`;
}
function renderClient(name){
  if(!studioData) return;
  const c=studioData.clients.find(x=>x.name===name) || studioData.clients[0];
  currentClient=c.name;
  const $=id=>document.getElementById(id);
  $("brief-initial").textContent=c.initial;
  $("brief-client-name").textContent=c.name;
  $("brief-client-contact").textContent=c.contact;
  $("brief-client-email").textContent=`✉ ${c.email}`;
  $("brief-since").textContent=`◷ Account since ${c.since}`;
  $("brief-health").textContent=c.health;
  $("brief-health-label").textContent=`↗ ${c.healthLabel}`;
  $("brief-client-message").textContent=`“${c.message}”`;
  $("brief-message-meta").textContent=`${c.messageBy} · ${c.messageWhen} · ${c.messageChannel}`;
  const ms=$("brief-message-status");
  ms.className=`status ${TAG[c.messageWaiting][1]}`;
  ms.textContent=TAG[c.messageWaiting][0];
  ms.dataset.waiting=c.messageWaiting;
  document.querySelector("#page-client-call .eyebrow").textContent=`CLIENTS / ${c.name.toUpperCase()} / MEETING BRIEF`;
  const people=c.hiringPeople.length?`<div class="avatar-stack">${c.hiringPeople.map(p=>`<span>${p}</span>`).join("")}<small>${c.hiringNote}</small></div>`:`<small>${c.hiringNote}</small>`;
  $("brief-grid").innerHTML=`
    <article class="summary-card" data-area="projects" data-waiting="${c.projectWaiting}"><div class="summary-card-head"><span class="module-icon indigo">▦</span><b>Projects</b>${tag(c.projectWaiting)}</div><strong>${c.project}</strong><p>${c.projectDetail}</p><div class="mini-progress"><span style="width:${c.projectProgress}%"></span></div><small>${c.projectProgress}% complete · Owner ${c.projectOwner}</small></article>
    <article class="summary-card" data-area="finance" data-waiting="${c.invoiceWaiting}"><div class="summary-card-head"><span class="module-icon amber">₹</span><b>Finance</b>${tag(c.invoiceWaiting)}</div><strong>${c.invoiceAmount}</strong><p>Invoice ${c.invoice} · ${c.invoiceDetail}</p><div class="invoice-line"><span>${c.invoiceMeta[0]}</span><b>${c.invoiceMeta[1]}</b></div><small>${c.invoiceNote}</small></article>
    <article class="summary-card" data-area="hiring" data-waiting="${c.hiringWaiting}"><div class="summary-card-head"><span class="module-icon purple">♧</span><b>Hiring</b>${tag(c.hiringWaiting,c.hiringStatus)}</div><strong>${c.hiring}</strong><p>${c.hiringDetail}</p>${people}</article>
    <article class="summary-card" data-area="sales" data-waiting="${c.salesWaiting}"><div class="summary-card-head"><span class="module-icon green">⌁</span><b>Sales</b>${tag(c.salesWaiting)}</div><strong>${c.sales}</strong><p>${c.salesDetail}</p><div class="invoice-line"><span>${c.salesMeta[0]}</span><b>${c.salesMeta[1]}</b></div><small>${c.salesNote}</small></article>`;
  const area={projects:"Project",finance:"Finance",hiring:"Hiring",sales:"Sales"};
  $("brief-agenda").innerHTML=c.agenda.map((r,i)=>`<div class="agenda-row" data-area="${r[0]}"><span class="agenda-number">${String(i+1).padStart(2,"0")}</span><div><b>${r[1]}</b><small>${r[2]} · ${area[r[0]]}</small></div>${tag(r[3])}</div>`).join("");
  applyBriefVisibility();
}
document.querySelectorAll("[data-view]").forEach(btn=>btn.addEventListener("click",e=>{
  e.preventDefault();
  const target=btn.dataset.view;
  if(btn.dataset.client) renderClient(btn.dataset.client);
  showView(target);
}));
document.getElementById("mobile-menu").addEventListener("click",()=>sidebar.classList.toggle("open"));
roleSelect.addEventListener("change",()=>setRole(roleSelect.value));
document.getElementById("theme-toggle").addEventListener("click",()=>{
  const next=document.documentElement.dataset.theme==="dark"?"light":"dark";
  document.documentElement.dataset.theme=next;
  localStorage.setItem("northstar-theme",next);
  notify(`${next==="dark"?"Dark":"Light"} theme enabled`);
});
document.querySelectorAll("[data-table-search]").forEach(input=>input.addEventListener("input",()=>{
  const query=input.value.toLowerCase();
  document.querySelectorAll(`#${input.dataset.tableSearch}-rows tr`).forEach(row=>row.hidden=!row.textContent.toLowerCase().includes(query));
}));
document.querySelectorAll(".client-row").forEach(row=>row.addEventListener("click",()=>{
  const name=row.dataset.client;
  if(name) renderClient(name);
  showView("client-call");
}));
document.querySelectorAll(".page-heading .button, .more-btn").forEach(btn=>{
  btn.addEventListener("click",()=>notify("Prototype action: this control is a visual workflow placeholder, not connected to a live service."));
});
async function init(){
  const savedTheme=localStorage.getItem("northstar-theme");
  document.documentElement.dataset.theme=savedTheme || (matchMedia("(prefers-color-scheme: dark)").matches?"dark":"light");
  try{
    const response=await fetch("./data/studio-data.json");
    if(!response.ok) throw new Error(`Data request failed: ${response.status}`);
    studioData=await response.json();
    renderAttention();
    renderClient(currentClient);
  }catch(error){
    console.error(error);
    notify("Sample data could not load. Run the project with a local web server.");
  }
  document.getElementById("year").textContent=new Date().getFullYear();
  const initial=location.hash.replace("#","");
  showView(pagesEls[initial]?initial:"home",{push:false});
}
init();
