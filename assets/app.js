// ══ WELCOME ══
document.addEventListener('DOMContentLoaded',function(){
  var o=document.getElementById('welcome');
  if(o&&localStorage.getItem('dt_w'))o.remove();
  // Tour
  if(!localStorage.getItem('dt_tour')&&document.getElementById('tour-overlay'))setTimeout(startTour,1500);
});
function enterSite(){var o=document.getElementById('welcome');if(o){o.classList.add('hide');setTimeout(function(){o.remove()},900)}localStorage.setItem('dt_w','1')}

// ══ TOUR GUIDE ══
var tourSteps=[
  {i:"🏠",t:"Accueil",d:"Votre hub central avec toutes les ressources, téléchargements et liens rapides."},
  {i:"📋",t:"Règles",d:"Les informations pratiques : planning, technique et communauté."},
  {i:"📊",t:"Données",d:"Le contexte métier bancaire et la description complète des 15 variables du dataset."},
  {i:"🔧",t:"Guide Pratique",d:"30 étapes organisées par session (L-M-V). Cochez vos progrès. Tabs Prepare/Python/SQL."},
  {i:"📖",t:"Glossaire & Slides",d:"Toutes les notions Dataiku + les 35 slides de la formation intégrées."},
  {i:"💬",t:"Assistant Datatop",d:"Le chatbot en bas à droite répond à vos questions sur la formation 24h/24."}
];
var tourIdx=0;
function startTour(){
  var ov=document.getElementById('tour-overlay');if(!ov)return;
  tourIdx=0;renderTour();ov.classList.add('show');
}
function renderTour(){
  var s=tourSteps[tourIdx];
  document.getElementById('tour-icon').textContent=s.i;
  document.getElementById('tour-title').textContent=s.t;
  document.getElementById('tour-desc').textContent=s.d;
  var dots=document.getElementById('tour-dots');dots.innerHTML='';
  for(var i=0;i<tourSteps.length;i++){var d=document.createElement('div');d.className='tour-dot'+(i===tourIdx?' active':'');dots.appendChild(d)}
  document.getElementById('tour-next').textContent=tourIdx===tourSteps.length-1?'Terminer':'Suivant';
}
function nextTour(){tourIdx++;if(tourIdx>=tourSteps.length){skipTour();return}renderTour()}
function skipTour(){document.getElementById('tour-overlay').classList.remove('show');localStorage.setItem('dt_tour','1')}

// ══ PROGRESS ══
document.addEventListener('DOMContentLoaded',function(){
  var sv={};try{sv=JSON.parse(localStorage.getItem('dt_p')||'{}')}catch(e){}
  document.querySelectorAll('.stp').forEach(function(s){
    var id=s.dataset.id,cb=s.querySelector('input[type=checkbox]'),hd=s.querySelector('.shd');
    if(!cb||!id)return;
    if(sv[id]){cb.checked=true;s.classList.add('dn')}
    cb.addEventListener('change',function(e){e.stopPropagation();
      if(cb.checked){s.classList.add('dn');sv[id]=true}else{s.classList.remove('dn');delete sv[id]}
      localStorage.setItem('dt_p',JSON.stringify(sv));updP()});
    hd.addEventListener('click',function(e){if(e.target.type==='checkbox')return;s.classList.toggle('op')});
  });
  // Method tabs
  document.querySelectorAll('.mt').forEach(function(t){t.addEventListener('click',function(){
    var p=t.closest('.mg');p.querySelectorAll('.mt').forEach(function(x){x.classList.remove('ac')});
    p.querySelectorAll('.mc').forEach(function(x){x.classList.remove('ac')});
    t.classList.add('ac');p.querySelector('.mc[data-m="'+t.dataset.m+'"]').classList.add('ac')})});
  updP();
});
function updP(){var t=document.querySelectorAll('.stp').length;if(!t)return;var d=document.querySelectorAll('.stp.dn').length,p=Math.round(d/t*100);var b=document.getElementById('progress-fill'),x=document.getElementById('progress-text');if(b)b.style.width=p+'%';if(x)x.textContent=d+'/'+t+' ('+p+'%)'}
function resetP(){if(confirm('Remettre à zéro ?')){localStorage.removeItem('dt_p');location.reload()}}

// ══ CHATBOT ══
var co=false;
var KB=[
  {k:["bonjour","salut","hello","hey"],r:"Bonjour ! 👋 Je suis l'assistant Datatop. Posez-moi une question sur la formation, les données, le processing ou Dataiku !"},
  {k:["merci","super","genial"],r:"Avec plaisir ! Bonne formation ! 🚀"},
  {k:["planning","horaire","quand","session","jour"],r:"📅 Planning :\n• Lundi 18h-21h : Découverte (Intro + Ingestion + EDA)\n• Mercredi 18h-21h : Construction (Nettoyage + Features + ML)\n• Vendredi 18h-21h : Production (Éval + Deploy + API)\n\nTotal : 9h en 3 sessions."},
  {k:["gratuit","prix"],r:"✅ Formation 100% gratuite par Datatop !"},
  {k:["dataset","donnees","csv"],r:"📊 credit_risk_raw_10000.csv : 10 000 clients, 15 variables (7 quanti, 5 catég, 2 dates), TARGET binaire (0/1). Téléchargeable sur la page Données."},
  {k:["target","cible","defaut"],r:"🎯 TARGET : 0 = Pas de défaut (78.2%), 1 = Défaut (21.8%). Classification binaire déséquilibrée."},
  {k:["age"],r:"AGE : 18-80 ans. ⚠️ 325 manquants + outliers (-3, 150, 200). → Supprimer outliers, imputer médiane."},
  {k:["revenu","salaire"],r:"REVENU_ANNUEL : 12k-200k€. ⚠️ 6 formats ('45 200E', '45200 euros'...). → clean_money() puis médiane."},
  {k:["taux","endettement"],r:"TAUX_ENDETTEMENT : 0.05-0.80. ⚠️ 3 formats ('0.32', '0,40', '34%'). → clean_taux() avec condition >1. Seuil BdF : 33%."},
  {k:["sexe"],r:"SEXE : 7 variantes (M,F,m,f,H,Homme,Femme) → Normaliser en M/F."},
  {k:["education","diplome"],r:"NIVEAU_EDUCATION : 17 variantes → 5 niveaux (Lycee, Bac, Licence, Master, Doctorat)."},
  {k:["date"],r:"📅 4 formats mélangés : ISO, EU (DD-MM), US (MM/DD), Texte. → pd.to_datetime(dayfirst=True)."},
  {k:["nettoyage","clean","processing"],r:"🔧 8 phases : Outliers → Formats → Catégorielles → Dates → FE L1 → FE Dates → FE Avancé → Finalisation. Détails dans le Guide."},
  {k:["feature","engineering","ratio"],r:"⭐ Top features : RATIO_CREDIT_REVENU (#1), FLAG_SURENDETTEMENT, SCORE_RISQUE, EST_PROPRIETAIRE, AGE_GROUP, MOIS_DEMANDE, REVENU_PAR_CREDIT."},
  {k:["modele","xgboost","ml","machine learning"],r:"🧠 4 modèles testés :\n• LogReg: AUC 0.78\n• Random Forest: 0.85\n• XGBoost: 0.89 ⭐\n• LightGBM: 0.88"},
  {k:["auc","metrique","performance"],r:"📊 XGBoost : AUC=0.89, Accuracy=84%, Precision=0.81, Recall=0.76, F1=0.78."},
  {k:["deploiement","api","production"],r:"🚀 Deploy → Bundle → Automation Node → API Endpoint REST. Prédiction en <100ms."},
  {k:["dataiku","dss"],r:"Dataiku DSS : plateforme end-to-end Data Science. Low-code + code (Python/R/SQL). 700+ entreprises."},
  {k:["flow","pipeline"],r:"Le Flow = pipeline visuel. Boîtes = datasets, flèches = recipes. Vue d'ensemble du projet."},
  {k:["recipe","recette","prepare"],r:"Recipes = transformations. Prepare (visuel), Visual (Join/GroupBy), Code (Python/SQL), Plugin."},
  {k:["scenario","automatisation"],r:"Scenarios = automatisation : Trigger (horaire) → Steps (rebuild, train, check) → Reporter (email/Slack)."},
];
function toggleChat(){co=!co;document.getElementById('cp').classList.toggle('op',co)}
function sendM(){var i=document.getElementById('ci'),q=i.value.trim();if(!q)return;addM(q,'us');i.value='';setTimeout(function(){addM(getA(q),'bt')},400)}
function askS(t){document.getElementById('ci').value=t;sendM()}
function addM(t,c){var m=document.getElementById('cms'),d=document.createElement('div');d.className='cmsg '+c;d.textContent=t;m.appendChild(d);m.scrollTop=m.scrollHeight}
function getA(q){var ql=q.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,''),best=null,bs=0;
  for(var i=0;i<KB.length;i++){var sc=0;for(var j=0;j<KB[i].k.length;j++){if(ql.indexOf(KB[i].k[j])!==-1)sc+=KB[i].k[j].length}if(sc>bs){bs=sc;best=KB[i]}}
  return best&&bs>=3?best.r:"Je n'ai pas trouvé de réponse. Essayez : dataset, target, nettoyage, feature, modèle, déploiement, planning, ou un nom de variable."}
document.addEventListener('keydown',function(e){if(e.key==='Enter'&&document.activeElement.id==='ci')sendM()});

// ══ LIGHTBOX ══
function openLB(src){var lb=document.getElementById('lightbox');if(lb){document.getElementById('lb-img').src=src;lb.classList.add('show')}}
function closeLB(){var lb=document.getElementById('lightbox');if(lb)lb.classList.remove('show')}
